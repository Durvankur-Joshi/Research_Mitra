from app.db.supabase import get_supabase_client

TABLE = "analysis_jobs"


async def create_job(topic: str):
    client = get_supabase_client()

    response = client.table(TABLE).insert({
        "topic": topic,
        "status": "processing"
    }).execute()

    return response.data[0]


async def update_job(job_id: str, result: dict):
    client = get_supabase_client()

    client.table(TABLE).update({
        "status": "completed",
        "result": result
    }).eq("id", job_id).execute()


async def get_job(job_id: str):
    client = get_supabase_client()
    try:
        response = (
            client.table(TABLE)
            .select("*")
            .eq("id", job_id)
            .single()
            .execute()
        )
        return response.data
    except Exception:
        return {"status": "not_found", "result": None}