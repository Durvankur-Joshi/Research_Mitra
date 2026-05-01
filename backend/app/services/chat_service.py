from typing import Optional, List, Dict, Any
from app.db.supabase import get_supabase_client
from app.core.constants import TABLE_CHAT_HISTORY
from app.utils.helpers import generate_id
from app.utils.logger import get_logger

logger = get_logger(__name__)


async def save_chat_message(
    user_id: Optional[str],
    session_id: str,
    message: str,
    response: str,
    topic: Optional[str] = None,
) -> None:
    """Persist a chat turn to Supabase."""
    client = get_supabase_client()
    try:
        client.table(TABLE_CHAT_HISTORY).insert({
            "user_id": user_id,
            "session_id": session_id,
            "message": message,
            "response": response,
            "topic": topic,
        }).execute()
    except Exception as e:
        logger.error(f"Failed to save chat message: {e}")


async def get_session_history(session_id: str, limit: int = 10) -> List[Dict[str, Any]]:
    """Fetch recent messages from a session."""
    client = get_supabase_client()
    try:
        response = (
            client.table(TABLE_CHAT_HISTORY)
            .select("message, response, timestamp")
            .eq("session_id", session_id)
            .order("timestamp", desc=True)
            .limit(limit)
            .execute()
        )
        return list(reversed(response.data or []))
    except Exception as e:
        logger.error(f"Failed to fetch chat history: {e}")
        return []


def extract_source_urls(context_chunks: List[dict]) -> List[str]:
    """Extract unique source URLs from retrieved chunks."""
    seen = set()
    sources = []
    for chunk in context_chunks:
        src = chunk.get("source", "")
        if src and src not in seen:
            seen.add(src)
            sources.append(src)
    return sources
