import anthropic
import json
import re
from app.core.config import settings
from app.models.schemas import ProcessResponse, ReferenceItem
from app.services.citation_detector import detect_existing_citations
from app.services.reference_resolver import fetch_crossref_references
from app.services.renumbering import renumber_citations
from app.services.formatter import build_system_prompt


async def process_document(
    thesis: str,
    existing_refs: str | None,
    mode: str,
    citation_style: str,
) -> ProcessResponse:
    """
    Orchestrates the full citation pipeline:
    1. Send thesis (+ optional refs) to Claude via Anthropic API
    2. Claude detects citation-worthy claims and fixes/generates references
    3. Parse structured JSON response
    4. Enrich references via CrossRef where possible
    5. Return annotated text + reference list
    """
    client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY)

    system_prompt = build_system_prompt(citation_style, mode, bool(existing_refs))

    user_content = f"THESIS:\n{thesis}"
    if existing_refs and mode == "match":
        user_content += f"\n\nEXISTING REFERENCES:\n{existing_refs}"

    message = client.messages.create(
        model=settings.MODEL_NAME,
        max_tokens=settings.MAX_TOKENS,
        system=system_prompt,
        messages=[{"role": "user", "content": user_content}],
    )

    raw = "".join(block.text for block in message.content if hasattr(block, "text"))
    clean = re.sub(r"```json|```", "", raw).strip()

    try:
        data = json.loads(clean)
    except json.JSONDecodeError:
        # Attempt to extract JSON object from response
        match = re.search(r"\{.*\}", clean, re.DOTALL)
        if match:
            data = json.loads(match.group(0))
        else:
            raise ValueError("Claude did not return valid JSON. Try again or shorten your text.")

    references = [
        ReferenceItem(
            number=r["number"],
            citation=r["citation"],
            doi=r.get("doi"),
            confidence=r.get("confidence"),
        )
        for r in data.get("references", [])
    ]

    # Attempt CrossRef enrichment for DOIs
    references = await fetch_crossref_references(references)

    stats = data.get("stats", {})
    stats.setdefault("unique_refs", len(references))
    stats.setdefault("citations_added", 0)
    stats.setdefault("claims_found", 0)

    return ProcessResponse(
        annotated_text=data.get("annotated_text", thesis),
        references=references,
        stats=stats,
    )
