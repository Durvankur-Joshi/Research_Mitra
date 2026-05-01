from typing import List, Dict, Any
from app.core.constants import STATUS_GAP, STATUS_GROWING, STATUS_MATURE
from app.utils.logger import get_logger

logger = get_logger(__name__)


def analyze_clusters(clusters: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Analyze cluster distribution and extract research gaps.
    Returns gaps list and an overall maturity assessment.
    """
    gaps = []
    growing = []
    mature = []

    for cluster in clusters:
        status = cluster.get("status")
        label = cluster.get("label", "Unknown area")
        if status == STATUS_GAP:
            gaps.append(label)
        elif status == STATUS_GROWING:
            growing.append(label)
        elif status == STATUS_MATURE:
            mature.append(label)

    total = len(clusters)
    gap_ratio = len(gaps) / total if total > 0 else 0

    if gap_ratio > 0.5:
        overall_status = "Emerging Field"
    elif gap_ratio > 0.2:
        overall_status = "Developing Field"
    else:
        overall_status = "Mature Field"

    logger.info(f"Analysis: {len(gaps)} gaps, {len(growing)} growing, {len(mature)} mature")

    return {
        "gaps": gaps,
        "growing_areas": growing,
        "mature_areas": mature,
        "overall_status": overall_status,
        "gap_ratio": round(gap_ratio, 2),
    }


def generate_insights(analysis: Dict[str, Any], topic: str) -> List[str]:
    """Generate textual insights from analysis results."""
    insights = []
    gaps = analysis.get("gaps", [])
    growing = analysis.get("growing_areas", [])
    overall = analysis.get("overall_status", "")

    insights.append(f"This research area appears to be a {overall}.")

    if gaps:
        insights.append(
            f"Research gaps identified in {len(gaps)} area(s): "
            + ", ".join(gaps[:3])
            + ("..." if len(gaps) > 3 else ".")
        )

    if growing:
        insights.append(
            f"Rapidly growing sub-areas include: "
            + ", ".join(growing[:3])
            + ("..." if len(growing) > 3 else ".")
        )

    insights.append(
        f"Consider exploring the gap areas for novel research opportunities in {topic}."
    )

    return insights
