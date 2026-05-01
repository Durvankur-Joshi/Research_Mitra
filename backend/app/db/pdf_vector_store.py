from app.db.supabase import get_supabase_client
from app.core.constants import TABLE_PDF_CHUNKS
from app.utils.logger import get_logger

logger = get_logger(__name__)


async def insert_pdf_chunks(records):
    client = get_supabase_client()

    try:
        response = client.table(TABLE_PDF_CHUNKS).insert(records).execute()

        count = len(response.data) if response.data else 0

        logger.info(f"Inserted {count} PDF chunks")

        return count

    except Exception as e:
        logger.error(f"PDF chunk insert failed: {e}")
        raise