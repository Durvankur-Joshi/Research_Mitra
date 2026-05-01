from typing import Dict, Any, List
from app.services.analysis_service import analyze_clusters
from app.services.summary_service import call_gemini
from app.prompts.gap_prompt import build_gap_prompt
from app.utils.logger import get_logger

logger = get_logger(__name__)


async def detect_gaps(topic: str, clusters: List[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Detect research gaps from clusters and generate Gemini gap analysis.
    Returns: { gaps, growing_areas, mature_areas, gap_analysis_text }
    """
    logger.info(f"[GapDetectorAgent] Detecting gaps for: {topic}")

    analysis = analyze_clusters(clusters)
    gaps = analysis.get("gaps", [])
    growing = analysis.get("growing_areas", [])

    # Single Gemini call for detailed gap analysis
    gap_text = ""
    if gaps or growing:
        prompt = build_gap_prompt(topic, gaps, growing)
        gap_text = await call_gemini(prompt)

    return {
        **analysis,
        "gap_analysis_text": gap_text,
    }
