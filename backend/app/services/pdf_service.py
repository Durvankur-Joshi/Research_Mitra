import os
from typing import Optional
import fitz  # PyMuPDF
from app.utils.text_cleaner import clean_text, remove_references_section
from app.utils.logger import get_logger

logger = get_logger(__name__)


async def extract_text_from_pdf(file_path: str) -> str:
    """
    Extract and clean full text from a PDF file.
    Returns cleaned string.
    """
    if not os.path.exists(file_path):
        raise FileNotFoundError(f"PDF not found: {file_path}")

    try:
        doc = fitz.open(file_path)
        pages_text = []
        for page in doc:
            text = page.get_text("text")
            if text.strip():
                pages_text.append(text)
        doc.close()

        raw_text = "\n".join(pages_text)
        cleaned = clean_text(remove_references_section(raw_text))
        logger.info(f"Extracted {len(cleaned)} chars from {file_path}")
        return cleaned

    except Exception as e:
        logger.error(f"PDF extraction failed: {e}")
        raise


async def get_pdf_metadata(file_path: str) -> dict:
    """Return basic PDF metadata."""
    try:
        doc = fitz.open(file_path)
        meta = doc.metadata
        page_count = doc.page_count
        doc.close()
        return {
            "title": meta.get("title", ""),
            "author": meta.get("author", ""),
            "page_count": page_count,
        }
    except Exception as e:
        logger.error(f"PDF metadata extraction failed: {e}")
        return {}


async def save_upload(file_bytes: bytes, filename: str, upload_dir: str) -> str:
    """Save uploaded bytes to disk and return the file path."""
    os.makedirs(upload_dir, exist_ok=True)
    safe_name = os.path.basename(filename)
    file_path = os.path.join(upload_dir, safe_name)
    with open(file_path, "wb") as f:
        f.write(file_bytes)
    return file_path
