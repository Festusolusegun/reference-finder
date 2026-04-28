import re
from typing import List


def split_into_sentences(text: str) -> List[str]:
    """Split text into sentences using regex heuristics."""
    sentences = re.split(r'(?<=[.!?])\s+(?=[A-Z])', text)
    return [s.strip() for s in sentences if s.strip()]


def word_count(text: str) -> int:
    return len(text.split())


def truncate(text: str, max_chars: int = 10000) -> str:
    if len(text) <= max_chars:
        return text
    return text[:max_chars] + "\n\n[... text truncated for processing ...]"


def clean_whitespace(text: str) -> str:
    text = re.sub(r'\r\n', '\n', text)
    text = re.sub(r'\n{3,}', '\n\n', text)
    return text.strip()
