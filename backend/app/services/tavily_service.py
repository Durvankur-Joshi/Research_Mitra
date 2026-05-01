from typing import List, Dict, Any
from tavily import TavilyClient
from app.core.config import settings
from app.core.constants import MAX_TAVILY_RESULTS
from app.utils.logger import get_logger
import functools

logger = get_logger(__name__)

# Simple in-process cache: topic → results
_cache: Dict[str, List[Dict]] = {}


def get_tavily_client() -> TavilyClient:
    return TavilyClient(api_key=settings.TAVILY_API_KEY)


async def fetch_research_papers(topic: str, max_results: int = MAX_TAVILY_RESULTS) -> List[Dict[str, Any]]:
    """
    Search Tavily for research papers on a topic.
    Returns list of { title, content, url, score }.
    """
    cache_key = f"{topic}:{max_results}"
    if cache_key in _cache:
        logger.info(f"Cache hit for topic: {topic}")
        return _cache[cache_key]

    try:
        client = get_tavily_client()
        response = client.search(
            query=f"{topic} research paper study",
            search_depth="advanced",
            max_results=max_results,
            include_raw_content=True,
        )

        results = []
        for r in response.get("results", []):
            content = r.get("raw_content") or r.get("content") or ""
            if not content.strip():
                continue
            results.append({
                "title": r.get("title", "Untitled"),
                "content": content,
                "source": r.get("url", ""),
                "score": r.get("score", 0.0),
            })

        _cache[cache_key] = results
        logger.info(f"Tavily returned {len(results)} results for: {topic}")
        return results

    except Exception as e:
        logger.error(f"Tavily fetch failed: {e}")
        raise


def clear_cache():
    _cache.clear()
