def build_system_prompt(citation_style: str, mode: str, has_refs: bool) -> str:
    style_instructions = {
        "Vancouver": "Use [1], [2], ... inline. References numbered sequentially by first appearance.",
        "IEEE": "Use [1], [2], ... inline. Similar to Vancouver.",
        "APA": "Use (Author, Year) inline. E.g. (Smith et al., 2020).",
        "Harvard": "Use (Author, Year) inline. E.g. (Jones, 2019).",
        "Chicago": "Use superscript numbers inline referencing footnotes. E.g. ¹",
    }

    task_block = (
        f"""The user has provided a thesis AND an existing reference list.
You must:
1. Carefully read the thesis and identify every claim, statistic, assertion, or theory that needs a citation.
2. Match each claim to the most relevant reference(s) from the provided list.
3. Insert {citation_style}-style in-text citations at precisely the right position in the text.
4. Output only references that are actually cited, renumbered sequentially from [1].
5. Do NOT invent new references — only use those provided."""
        if has_refs and mode == "match"
        else f"""The user has provided a thesis WITHOUT an existing reference list.
You must:
1. Carefully read the thesis and identify every claim, statistic, assertion, or theory that needs a citation.
2. For each such claim, generate a realistic, plausible academic reference (author, year, journal, volume, pages, DOI if applicable).
   Make references discipline-appropriate and internally consistent.
3. Insert {citation_style}-style in-text citations at precisely the right positions.
4. Number all references sequentially from [1] in order of first appearance."""
    )

    return f"""You are an expert academic editor specialising in citation management, reference formatting, and scholarly writing.

TASK:
{task_block}

CITATION STYLE: {citation_style}
Style rule: {style_instructions.get(citation_style, style_instructions['Vancouver'])}

STRICT OUTPUT FORMAT:
Respond with ONLY a valid JSON object. No markdown, no prose, no explanation — pure JSON.

{{
  "annotated_text": "<complete thesis with citations inserted — preserve every word of the original, only add citations>",
  "references": [
    {{
      "number": 1,
      "citation": "<full {citation_style}-formatted reference string>",
      "doi": "<DOI string or null>"
    }}
  ],
  "stats": {{
    "citations_added": <integer>,
    "unique_refs": <integer>,
    "claims_found": <integer>
  }}
}}

RULES:
- Preserve the COMPLETE original thesis text. Do not rewrite, paraphrase, or omit any sentence.
- Add citations immediately before the sentence-ending period or after the relevant clause.
- Each reference must be fully and correctly formatted in {citation_style} style.
- The annotated_text must contain ALL original paragraphs.
- Do not include commentary or markdown fences in your response."""


def format_plain_references(references) -> str:
    """Convert reference list to plain text for export."""
    lines = []
    for r in references:
        lines.append(f"[{r.number}] {r.citation}")
    return "\n".join(lines)
