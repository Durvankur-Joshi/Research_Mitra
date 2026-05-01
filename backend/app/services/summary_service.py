import google.generativeai as genai
from typing import List, Dict, Any

from app.core.config import settings
from app.prompts.summary_prompt import build_summary_prompt
from app.utils.logger import get_logger

logger = get_logger(__name__)

genai.configure(api_key=settings.GEMINI_API_KEY)


def get_gemini_model():
    return genai.GenerativeModel(settings.GEMINI_MODEL)


async def generate_research_summary(topic: str, clusters: List[Dict[str, Any]]) -> str:
    """
    Generate ONE summary for ALL clusters in a single Gemini call.
    Never call Gemini per cluster — this is the correct pattern.
    """
    prompt = build_summary_prompt(topic, clusters)
    try:
        model = get_gemini_model()
        response = model.generate_content(prompt)
        summary = response.text.strip()
        logger.info(f"Summary generated for topic: {topic} ({len(summary)} chars)")
        return summary
    except Exception as e:
        logger.error(f"Gemini summary failed: {e}")
        return f"Summary unavailable due to an error: {str(e)}"


async def call_gemini(prompt: str) -> str:
    """Generic single Gemini call — used by agents."""
    try:
        model = get_gemini_model()
        response = model.generate_content(prompt)
        return response.text.strip()
    except Exception as e:
        logger.error(f"Gemini call failed: {e}")
        raise
