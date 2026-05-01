from typing import Dict, Any, List
from app.services.summary_service import generate_research_summary
from app.services.insight_service import build_insights
from app.utils.logger import get_logger

logger = get_logger(__name__)


async def summarize_research(
    topic: str,
    clusters: List[Dict[str, Any]],
    analysis: Dict[str, Any],
) -> Dict[str, Any]:
    """
    Generate a single Gemini summary and programmatic insights.
    Returns: { summary, insights }
    """
    logger.info(f"[SummarizerAgent] Summarizing {len(clusters)} clusters for: {topic}")

    summary = await generate_research_summary(topic, clusters)
    insights = build_insights(topic, analysis, clusters)

    return {
        "summary": summary,
        "insights": insights,
    }
