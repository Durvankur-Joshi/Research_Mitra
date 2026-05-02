# backend/app/services/rag_service.py
from typing import List, Optional, Dict, Any
from app.services.vector_service import search_similar
from app.db.supabase import get_supabase_client
from app.services.embedding_service import embed_single
from app.core.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)


async def _search_pdf_chunks(query_embedding: List[float], top_k: int) -> List[Dict[str, Any]]:
    """Search uploaded PDF chunks via pgvector RPC."""
    client = get_supabase_client()
    try:
        response = client.rpc("match_pdf_chunks", {
            "query_embedding": query_embedding,
            "match_count": top_k,
        }).execute()
        results = []
        for r in (response.data or []):
            results.append({
                "content": r.get("chunk_text", ""),
                "source": f"PDF:{r.get('pdf_id', 'uploaded')}",
                "title": r.get("pdf_id", "Uploaded PDF"),
                "similarity": r.get("similarity", 0.0),
            })
        return results
    except Exception as e:
        logger.error(f"PDF chunk search failed: {e}")
        return []


async def retrieve_context(
    query: str,
    topic: Optional[str] = None,
    top_k: int = None,
) -> List[Dict[str, Any]]:
    top_k = top_k or settings.TOP_K_RESULTS
    query_embedding = embed_single(query)

    # Search both papers table and pdf_chunks table
    paper_results = await search_similar(query, top_k=top_k, topic=topic)
    pdf_results = await _search_pdf_chunks(query_embedding, top_k)

    paper_context = [
        {
            "content": r.get("content", ""),
            "source": r.get("source", ""),
            "title": r.get("title", ""),
            "similarity": r.get("similarity", 0.0),
        }
        for r in paper_results
    ]

    # Merge, sort by similarity, take top_k
    combined = paper_context + pdf_results
    combined.sort(key=lambda x: x["similarity"], reverse=True)
    context = combined[:top_k]

    logger.info(f"Retrieved {len(context)} context chunks ({len(paper_context)} papers, {len(pdf_results)} pdf) for: {query[:60]}")
    return context


def format_context_for_prompt(chunks: List[Dict[str, Any]]) -> str:
    parts = []
    for chunk in chunks:
        source = chunk.get("source") or chunk.get("title", "Unknown")
        parts.append(f"[Source: {source}]\n{chunk['content']}")
    return "\n\n---\n\n".join(parts)