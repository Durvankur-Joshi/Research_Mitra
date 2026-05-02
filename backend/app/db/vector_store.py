from typing import List, Optional
from app.db.supabase import get_supabase_client
from app.core.constants import TABLE_PAPERS
from app.utils.logger import get_logger

logger = get_logger(__name__)


async def upsert_paper_vectors(records: List[dict]) -> int:
    """
    Insert paper chunks with embeddings into the `papers` table.
    Each record: { title, content, source, topic, embedding (list[float]) }
    Returns count of inserted rows.
    """
    client = get_supabase_client()
    try:
        response = client.table(TABLE_PAPERS).insert(records).execute()
        count = len(response.data) if response.data else 0
        logger.info(f"Inserted {count} paper chunks into vector DB")
        return count
    except Exception as e:
        logger.error(f"Vector upsert failed: {e}")
        raise


async def similarity_search(
    query_embedding: List[float],
    top_k: int = 5,
    topic_filter: Optional[str] = None,
) -> List[dict]:
    """
    Run pgvector cosine similarity search via Supabase RPC.
    Requires the `match_papers` function installed in Supabase (see README).
    """
    client = get_supabase_client()
    params = {
        "query_embedding": query_embedding,
        "match_count": top_k,
    }
    if topic_filter:
        params["topic_filter"] = topic_filter

    try:
        fn = "match_papers_filtered" if topic_filter else "match_papers"
        response = client.rpc(fn, params).execute()
        return response.data or []
    except Exception as e:
        logger.error(f"Similarity search failed: {e}")
        return []


async def fetch_papers_by_topic(topic: str) -> List[dict]:
    """Fetch all paper records matching a topic (for clustering)."""
    client = get_supabase_client()
    try:
        response = (
            client.table(TABLE_PAPERS)
            .select("id, title, content, source, embedding")
            .eq("topic", topic)
            .execute()
        )
        return response.data or []
    except Exception as e:
        logger.error(f"Fetch by topic failed: {e}")
        return []


async def delete_papers_by_topic(topic: str) -> None:
    """Remove all stored papers for a topic (useful for re-analysis)."""
    client = get_supabase_client()
    try:
        client.table(TABLE_PAPERS).delete().eq("topic", topic).execute()
        logger.info(f"Deleted papers for topic: {topic}")
    except Exception as e:
        logger.error(f"Delete papers failed: {e}")


async def similarity_search_pdf(
    query_embedding: List[float],
    top_k: int = 5,
) -> List[dict]:

    client = get_supabase_client()

    try:
        response = client.rpc(
            "match_pdf_chunks",
            {
                "query_embedding": query_embedding,
                "match_count": top_k,
            },
        ).execute()

        return response.data or []

    except Exception as e:
        logger.error(f"PDF similarity search failed: {e}")
        return []