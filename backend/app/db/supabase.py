from supabase import create_client, Client
from app.core.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)

_client: Client = None


def get_supabase_client() -> Client:
    global _client
    if _client is None:
        _client = create_client(
            settings.SUPABASE_URL,
            settings.SUPABASE_SERVICE_ROLE_KEY
        )
        logger.info("Supabase client initialized")
    return _client


def get_supabase_admin_client() -> Client:
    """Admin client with service role key — bypasses RLS."""
    return create_client(
        settings.SUPABASE_URL,
        settings.SUPABASE_SERVICE_ROLE_KEY
    )
    print(settings.SUPABASE_SERVICE_ROLE_KEY[:15])