"""
Parse uploaded files and extract plain text.
Supports: .txt, .md (plain decode), .pdf (via pypdf if installed).
"""


def parse_uploaded_file(content: bytes, filename: str) -> str:
    name = filename.lower()

    if name.endswith(".pdf"):
        return _parse_pdf(content)

    # .txt and .md — attempt UTF-8, fallback to latin-1
    try:
        return content.decode("utf-8")
    except UnicodeDecodeError:
        return content.decode("latin-1", errors="replace")


def _parse_pdf(content: bytes) -> str:
    try:
        import io
        from pypdf import PdfReader

        reader = PdfReader(io.BytesIO(content))
        pages = []
        for page in reader.pages:
            text = page.extract_text()
            if text:
                pages.append(text.strip())
        return "\n\n".join(pages)
    except ImportError:
        raise ValueError(
            "PDF parsing requires pypdf. Install it with: pip install pypdf"
        )
    except Exception as e:
        raise ValueError(f"Could not parse PDF: {e}")
