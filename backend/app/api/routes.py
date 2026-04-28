from fastapi import APIRouter, UploadFile, File, HTTPException
from app.models.schemas import ProcessRequest, ProcessResponse, UploadResponse
from app.services.pipeline import process_document
from app.utils.file_parser import parse_uploaded_file

router = APIRouter()


@router.post("/process", response_model=ProcessResponse)
async def process(request: ProcessRequest):
    """
    Main endpoint: takes a thesis + optional existing references,
    returns annotated text with fixed in-text citations and a full reference list.
    """
    if not request.thesis.strip():
        raise HTTPException(status_code=400, detail="Thesis text cannot be empty.")

    try:
        result = await process_document(
            thesis=request.thesis,
            existing_refs=request.references,
            mode=request.mode,
            citation_style=request.citation_style,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/upload", response_model=UploadResponse)
async def upload_file(file: UploadFile = File(...)):
    """
    Accept a .txt, .md, or .pdf file and return extracted text.
    """
    allowed = {"text/plain", "text/markdown", "application/pdf"}
    if file.content_type not in allowed and not file.filename.endswith((".txt", ".md", ".pdf")):
        raise HTTPException(status_code=400, detail="Only .txt, .md, and .pdf files are supported.")

    content = await file.read()
    text = parse_uploaded_file(content, file.filename)
    return UploadResponse(text=text, word_count=len(text.split()))
