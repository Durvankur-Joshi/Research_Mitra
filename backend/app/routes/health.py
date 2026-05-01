from fastapi import APIRouter
from app.models.schema import HealthResponse
from app.db.supabase import get_supabase_client
from app.utils.logger import get_logger

router = APIRouter()
logger = get_logger(__name__)


@router.get("/health", response_model=HealthResponse)
async def health_check():
    services = {}

    # Check Supabase
    try:
        client = get_supabase_client()
        client.table("papers").select("id").limit(1).execute()
        services["supabase"] = "ok"
    except Exception as e:
        services["supabase"] = f"error: {str(e)[:50]}"

    # Check embedding model
    try:
        from app.services.embedding_service import get_embedding_model
        get_embedding_model()
        services["embeddings"] = "ok"
    except Exception as e:
        services["embeddings"] = f"error: {str(e)[:50]}"

    overall = "healthy" if all(v == "ok" for v in services.values()) else "degraded"

    return HealthResponse(status=overall, version="1.0.0", services=services)
