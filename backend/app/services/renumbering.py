import re
from typing import List, Dict


def renumber_citations(text: str, citation_map: Dict[str, int]) -> str:
    """
    Replace old citation markers in text with new sequential numbers.
    citation_map: {"Smith, 2020": 1, "Jones et al., 2019": 2, ...}
    """
    # Replace numbered citations [1], [2] etc
    def replace_numeric(m):
        old = m.group(1)
        return f"[{citation_map.get(old, old)}]"

    text = re.sub(r'\[(\d+)\]', replace_numeric, text)

    # Replace author-year citations (Smith, 2020) etc
    def replace_author_year(m):
        raw = m.group(1)
        num = citation_map.get(raw)
        if num:
            return f"[{num}]"
        return m.group(0)

    text = re.sub(
        r'\(([A-Z][a-z]+(?:\s+et\s+al\.?)?,\s*\d{4})\)',
        replace_author_year,
        text
    )

    return text


def assign_numbers(citations: List[Dict]) -> Dict[str, int]:
    """
    Assign sequential numbers to citations in order of appearance.
    Returns a mapping of citation key -> number.
    """
    seen = {}
    num = 1

    for c in citations:
        key = c.get("id") or c.get("raw") or c.get("text", "")
        if key and key not in seen:
            seen[key] = num
            num += 1
        c["number"] = seen.get(key, 0)

    return seen
