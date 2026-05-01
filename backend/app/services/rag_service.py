from typing import List, Optional, Dict, Any
from app.services.vector_service import search_similar
from app.core.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)


async def retrieve_context(
    query: str,
    topic: Optional[str] = None,
    top_k: int = None,
) -> List[Dict[str, Any]]:
    """
    Retrieve the most relevant document chunks for a query via vector similarity.
    Returns list of { content, source, title, similarity }.
    """
    top_k = top_k or settings.TOP_K_RESULTS
    results = await search_similar(query, top_k=top_k, topic=topic)

    # Normalize keys for prompt building
    context = []
    for r in results:
        context.append({
            "content": r.get("content", ""),
            "source": r.get("source", ""),
            "title": r.get("title", ""),
            "similarity": r.get("similarity", 0.0),
        })

    logger.info(f"Retrieved {len(context)} context chunks for query: {query[:60]}")
    return context


def format_context_for_prompt(chunks: List[Dict[str, Any]]) -> str:
    """Format retrieved chunks into a single context block."""
    parts = []
    for chunk in chunks:
        source = chunk.get("source") or chunk.get("title", "Unknown")
        parts.append(f"[Source: {source}]\n{chunk['content']}")
    return "\n\n---\n\n".join(parts)
