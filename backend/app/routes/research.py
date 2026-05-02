from fastapi import APIRouter, HTTPException, BackgroundTasks
from app.models.schema import TopicRequest
from app.agents.research_agent import run_topic_analysis
from app.services.job_service import create_job, update_job, get_job
from app.utils.logger import get_logger

router = APIRouter()
logger = get_logger(__name__)


async def process_analysis(job_id: str, topic: str):
    try:
        result = await run_topic_analysis(topic, max_results=3)
        await update_job(job_id, result)
    except Exception as e:
        logger.error(f"Background analysis failed: {e}")
        # Mark the job as failed so the frontend stops polling
        client = get_supabase_client()
        client.table("analysis_jobs").update({
            "status": "failed",
            "result": {"error": str(e)}
        }).eq("id", job_id).execute()

@router.post("/analyze-topic")
async def analyze_topic(
    body: TopicRequest,
    background_tasks: BackgroundTasks
):
    try:
        job = await create_job(body.topic)

        background_tasks.add_task(
            process_analysis,
            job["id"],
            body.topic
        )

        return {
            "job_id": job["id"],
            "status": "processing"
        }

    except Exception as e:
        logger.error(f"Analysis error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/job-status/{job_id}")
async def job_status(job_id: str):
    job = await get_job(job_id)
    return job