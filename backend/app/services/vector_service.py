from typing import List, Optional
from app.db.vector_store import upsert_paper_vectors, similarity_search, fetch_papers_by_topic
from app.services.embedding_service import embed_texts, embed_single
from app.utils.helpers import generate_id, current_timestamp
from app.utils.logger import get_logger
from app.db.vector_store import similarity_search_pdf

logger = get_logger(__name__)

async def store_chunks(
    chunks: List[str],
    title: str,
    source: str,
    topic: str,
    url: str = None,
) -> int:
    if not chunks:
        return 0

    # DELETE the line: chunks = chunks[:5]

    embeddings = embed_texts(chunks)
    records = []
    for i, (chunk, embedding) in enumerate(zip(chunks, embeddings)):
        records.append({
            "title": f"{title} [chunk {i+1}]",
            "content": chunk,
            "source": source,
            "topic": topic,
            "url": url,
            "embedding": embedding,
        })
    return await upsert_paper_vectors(records)


async def search_similar(
    query: str,
    top_k: int = 5,
    topic: Optional[str] = None,
) -> List[dict]:
    """Embed query and run vector similarity search."""
    query_embedding = embed_single(query)
    results = await similarity_search(query_embedding, top_k=top_k, topic_filter=topic)
    return results


async def get_papers_for_topic(topic: str) -> List[dict]:
    """Fetch all stored papers for a given topic."""
    return await fetch_papers_by_topic(topic)


async def search_pdf_chunks(
    query: str,
    top_k: int = 5,
):
    query_embedding = embed_single(query)

    return await similarity_search_pdf(
        query_embedding,
        top_k=top_k,
    )