from typing import List
from app.core.config import settings


def chunk_text(text: str, chunk_size: int = None, overlap: int = None) -> List[str]:
    """
    Split text into overlapping word-based chunks.
    Returns list of string chunks.
    """
    chunk_size = chunk_size or settings.CHUNK_SIZE
    overlap = overlap or settings.CHUNK_OVERLAP

    if not text or not text.strip():
        return []

    words = text.split()
    if not words:
        return []

    chunks = []
    start = 0
    while start < len(words):
        end = start + chunk_size
        chunk = " ".join(words[start:end])
        chunks.append(chunk)
        if end >= len(words):
            break
        start += chunk_size - overlap  # slide with overlap

    return chunks


def chunk_documents(documents: List[dict], text_key: str = "content") -> List[dict]:
    """
    Chunk a list of document dicts. Each document must have `text_key`.
    Returns expanded list of chunk dicts with added `chunk_index`.
    """
    chunked = []
    for doc in documents:
        text = doc.get(text_key, "")
        chunks = chunk_text(text)
        for i, chunk in enumerate(chunks):
            chunk_doc = {**doc, text_key: chunk, "chunk_index": i}
            chunked.append(chunk_doc)
    return chunked
