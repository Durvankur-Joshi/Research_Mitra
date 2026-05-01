from typing import List, Dict, Any
from app.services.analysis_service import generate_insights
from app.utils.logger import get_logger

logger = get_logger(__name__)


def build_insights(
    topic: str,
    analysis: Dict[str, Any],
    clusters: List[Dict[str, Any]],
) -> List[str]:
    """
    Combine programmatic insights with cluster metadata.
    Returns a list of insight strings ready for the frontend.
    """
    insights = generate_insights(analysis, topic)

    # Add cluster-level count insight
    statuses = [c.get("status") for c in clusters]
    gap_count = statuses.count("Gap")
    growing_count = statuses.count("Growing")
    mature_count = statuses.count("Mature")

    insights.append(
        f"Cluster breakdown: {mature_count} mature, {growing_count} growing, {gap_count} gap area(s)."
    )

    return insights
