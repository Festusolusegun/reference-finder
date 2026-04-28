import re
from typing import List, Dict


# Patterns for common in-text citation styles
CITATION_PATTERNS = [
    r'\[(\d+(?:,\s*\d+)*)\]',                             # [1] or [1,2,3]
    r'\(([A-Z][a-z]+(?:\s+et\s+al\.?)?,\s*\d{4})\)',     # (Smith, 2020) or (Smith et al., 2020)
    r'\(([A-Z][a-z]+ &\s+[A-Z][a-z]+,\s*\d{4})\)',       # (Smith & Jones, 2020)
]


def detect_existing_citations(text: str) -> List[Dict]:
    """
    Find all existing in-text citations in the text and return their
    positions and raw text, so they can be reconciled during renumbering.
    """
    found = []
    for pattern in CITATION_PATTERNS:
        for m in re.finditer(pattern, text):
            found.append({
                "text": m.group(0),
                "raw": m.group(1),
                "start": m.start(),
                "end": m.end(),
                "context": _extract_context(text, m.start()),
            })

    # Sort by position
    found.sort(key=lambda x: x["start"])
    return found


def needs_citation(sentence: str) -> bool:
    """
    Heuristic to decide if a sentence likely needs a citation.
    Used for the AI suggestion layer.
    """
    triggers = [
        "studies show", "research shows", "research suggests", "evidence suggests",
        "according to", "it has been shown", "it is well established",
        "has been demonstrated", "data indicate", "findings suggest",
        "the literature", "previous work", "it is known",
        "%, ", "percent", "statistically", "significantly",
        "in a study", "in studies", "clinical trial", "meta-analysis",
        "systematic review", "survey found",
    ]
    lower = sentence.lower()
    return any(t in lower for t in triggers)


def _extract_context(text: str, pos: int, window: int = 150) -> str:
    return text[max(0, pos - window): pos + window]
