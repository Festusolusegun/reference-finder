"""
Semantic matching service.
Uses sentence-transformers for embeddings and cosine similarity
to find the most relevant reference for a given sentence.

Requires: pip install sentence-transformers faiss-cpu
If not installed, the service degrades gracefully to keyword matching.
"""
from typing import List, Dict, Optional
import numpy as np

try:
    from sentence_transformers import SentenceTransformer, CrossEncoder
    _TRANSFORMERS_AVAILABLE = True
except ImportError:
    _TRANSFORMERS_AVAILABLE = False

_bi_encoder: Optional[object] = None
_cross_encoder: Optional[object] = None


def _load_models():
    global _bi_encoder, _cross_encoder
    if not _TRANSFORMERS_AVAILABLE:
        return
    if _bi_encoder is None:
        _bi_encoder = SentenceTransformer("all-MiniLM-L6-v2")
    if _cross_encoder is None:
        try:
            _cross_encoder = CrossEncoder("cross-encoder/ms-marco-MiniLM-L-6-v2")
        except Exception:
            _cross_encoder = None


def embed_text(text: str) -> Optional[List[float]]:
    """Return embedding vector for a piece of text."""
    _load_models()
    if _bi_encoder is None:
        return None
    return _bi_encoder.encode(text).tolist()


def cosine_similarity(a: List[float], b: List[float]) -> float:
    """Compute cosine similarity between two vectors."""
    a_np = np.array(a)
    b_np = np.array(b)
    denom = np.linalg.norm(a_np) * np.linalg.norm(b_np)
    if denom == 0:
        return 0.0
    return float(np.dot(a_np, b_np) / denom)


def rank_references(
    query: str,
    references: List[Dict],
    top_k: int = 3,
) -> List[Dict]:
    """
    Given a sentence and a list of reference dicts (with 'citation' key),
    return the top_k most semantically relevant references with scores.
    """
    _load_models()

    if not _TRANSFORMERS_AVAILABLE or _bi_encoder is None:
        # Fallback: keyword overlap scoring
        return _keyword_rank(query, references, top_k)

    query_vec = embed_text(query)
    scored = []

    for ref in references:
        ref_text = ref.get("citation", "")
        ref_vec = embed_text(ref_text)
        if ref_vec and query_vec:
            score = cosine_similarity(query_vec, ref_vec)
        else:
            score = 0.0
        scored.append({**ref, "_score": score})

    # Cross-encoder re-ranking if available
    if _cross_encoder:
        try:
            pairs = [[query, r.get("citation", "")] for r in scored]
            ce_scores = _cross_encoder.predict(pairs)
            for i, s in enumerate(ce_scores):
                scored[i]["_score"] = float(s)
        except Exception:
            pass

    scored.sort(key=lambda x: x["_score"], reverse=True)
    return scored[:top_k]


def _keyword_rank(query: str, references: List[Dict], top_k: int) -> List[Dict]:
    """Simple keyword overlap fallback when transformers aren't installed."""
    query_words = set(query.lower().split())
    scored = []
    for ref in references:
        ref_words = set(ref.get("citation", "").lower().split())
        overlap = len(query_words & ref_words) / max(len(query_words), 1)
        scored.append({**ref, "_score": overlap})
    scored.sort(key=lambda x: x["_score"], reverse=True)
    return scored[:top_k]
