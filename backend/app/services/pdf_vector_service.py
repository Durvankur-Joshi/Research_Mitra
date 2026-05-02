from typing import List
from app.services.embedding_service import embed_texts
from app.db.supabase import get_supabase_client
from app.utils.logger import get_logger

logger = get_logger(__name__)


async def store_pdf_chunks(
    chunks: List[str],
    title: str,
    source: str,
    topic: str,
    user_id: str = None,
):
    client = get_supabase_client()

    embeddings = embed_texts(chunks)

    records = []

    for chunk, embedding in zip(chunks, embeddings):
        records.append({
            "title": title,
            "content": chunk,
            "source": source,
            "topic": topic,
            "user_id": user_id,
            "embedding": embedding,
        })

    response = client.table("pdf_chunks").insert(records).execute()

    logger.info(f"Inserted {len(records)} PDF chunks")

    return len(records)