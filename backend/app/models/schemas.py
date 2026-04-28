from pydantic import BaseModel
from typing import List, Optional


class ProcessRequest(BaseModel):
    thesis: str
    references: Optional[str] = None
    mode: str = "auto"          # "auto" | "match"
    citation_style: str = "Vancouver"  # Vancouver | APA | IEEE | Harvard | Chicago


class ReferenceItem(BaseModel):
    number: int
    citation: str
    doi: Optional[str] = None
    confidence: Optional[float] = None


class CitationSuggestion(BaseModel):
    sentence: str
    position: int
    citations: List[ReferenceItem]


class ProcessResponse(BaseModel):
    annotated_text: str
    references: List[ReferenceItem]
    suggestions: Optional[List[CitationSuggestion]] = None
    stats: dict


class UploadResponse(BaseModel):
    text: str
    word_count: int
