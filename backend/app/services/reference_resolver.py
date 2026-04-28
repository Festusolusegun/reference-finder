import httpx
import asyncio
from typing import List
from app.models.schemas import ReferenceItem
from app.core.config import settings


CROSSREF_BASE = "https://api.crossref.org/works"


async def fetch_crossref_references(references: List[ReferenceItem]) -> List[ReferenceItem]:
    """
    Attempt to enrich references with CrossRef data (DOI, verified metadata).
    Falls back gracefully if CrossRef returns nothing or times out.
    """
    async with httpx.AsyncClient(timeout=8.0) as client:
        tasks = [_enrich_single(client, ref) for ref in references]
        enriched = await asyncio.gather(*tasks, return_exceptions=True)

    result = []
    for i, item in enumerate(enriched):
        if isinstance(item, Exception) or item is None:
            result.append(references[i])
        else:
            result.append(item)
    return result


async def _enrich_single(client: httpx.AsyncClient, ref: ReferenceItem) -> ReferenceItem:
    """
    Query CrossRef with the citation string; if a strong match is found,
    attach the DOI to the reference.
    """
    if ref.doi:
        return ref  # Already has a DOI

    try:
        params = {
            "query.bibliographic": ref.citation[:200],
            "mailto": settings.CROSSREF_EMAIL,
            "rows": 1,
            "select": "DOI,title,author,published-print",
        }
        resp = await client.get(CROSSREF_BASE, params=params)
        data = resp.json()

        items = data.get("message", {}).get("items", [])
        if not items:
            return ref

        top = items[0]
        score = top.get("score", 0)
        if score > 50:  # Only trust high-confidence matches
            doi = top.get("DOI")
            if doi:
                return ReferenceItem(
                    number=ref.number,
                    citation=ref.citation,
                    doi=doi,
                    confidence=min(1.0, score / 100),
                )
    except Exception:
        pass

    return ref
