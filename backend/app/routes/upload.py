import os
from fastapi import APIRouter, UploadFile, File, Form, HTTPException, Depends

from app.models.schema import UploadResponse
from app.services.pdf_service import extract_text_from_pdf, save_upload
from app.services.pdf_vector_service import store_pdf_chunks

from app.utils.chunking import chunk_text
from app.utils.text_cleaner import clean_text

from app.core.config import settings
from app.core.security import get_optional_user
from app.core.constants import ALLOWED_PDF_MIME

from app.db.supabase import get_supabase_client
from app.utils.logger import get_logger


router = APIRouter()
logger = get_logger(__name__)


@router.post("/upload-pdf", response_model=UploadResponse)
async def upload_pdf(
    file: UploadFile = File(...),
    topic: str = Form(default="general"),
    user=Depends(get_optional_user),
):
    """
    Upload PDF → extract text → chunk → embed → store in pdf_chunks table
    """

    # ─────────────────────────────────────────────
    # Validate PDF
    # ─────────────────────────────────────────────
    if file.content_type not in [ALLOWED_PDF_MIME, "application/octet-stream"]:
        if not file.filename.lower().endswith(".pdf"):
            raise HTTPException(
                status_code=400,
                detail="Only PDF files are accepted"
            )

    # ─────────────────────────────────────────────
    # File size check
    # ─────────────────────────────────────────────
    content = await file.read()

    max_bytes = settings.MAX_FILE_SIZE_MB * 1024 * 1024

    if len(content) > max_bytes:
        raise HTTPException(
            status_code=413,
            detail=f"File too large. Max size: {settings.MAX_FILE_SIZE_MB}MB"
        )

    logger.info(f"Uploading PDF: {file.filename} ({len(content)} bytes)")

    try:

        # ─────────────────────────────────────────
        # Save PDF locally
        # ─────────────────────────────────────────
        file_path = await save_upload(
            content,
            file.filename,
            settings.UPLOAD_DIR
        )

        # ─────────────────────────────────────────
        # Extract text
        # ─────────────────────────────────────────
        raw_text = await extract_text_from_pdf(file_path)

        if not raw_text.strip():
            raise HTTPException(
                status_code=422,
                detail="Could not extract text from PDF"
            )

        # ─────────────────────────────────────────
        # Clean text
        # ─────────────────────────────────────────
        cleaned_text = clean_text(raw_text)

        # ─────────────────────────────────────────
        # Chunk text
        # ─────────────────────────────────────────
        chunks = chunk_text(cleaned_text)

        if not chunks:
            raise HTTPException(
                status_code=422,
                detail="PDF text too short to process"
            )

        # ─────────────────────────────────────────
        # Store PDF metadata
        # ─────────────────────────────────────────
        client = get_supabase_client()

        pdf_response = client.table("uploaded_pdfs").insert({
            "user_id": getattr(user, "id", None),
            "file_name": file.filename,
            "file_path": file_path,
        }).execute()

        if not pdf_response.data:
            raise HTTPException(
                status_code=500,
                detail="Failed to save PDF metadata"
            )

        pdf_id = pdf_response.data[0]["id"]

        # ─────────────────────────────────────────
        # Store vector chunks
        # ─────────────────────────────────────────
        count = await store_pdf_chunks(
            chunks=chunks,
            pdf_id=pdf_id
        )

        # ─────────────────────────────────────────
        # Remove temp local file
        # ─────────────────────────────────────────
        try:
            os.remove(file_path)
        except Exception:
            pass

        logger.info(f"Stored {count} PDF chunks for: {file.filename}")

        return UploadResponse(
            filename=file.filename,
            chunks_stored=count,
            topic=topic,
            status="success"
        )

    except HTTPException:
        raise

    except Exception as e:
        logger.error(f"PDF upload error: {e}", exc_info=True)

        raise HTTPException(
            status_code=500,
            detail=f"Upload failed: {str(e)}"
        )