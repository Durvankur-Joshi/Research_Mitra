from typing import TypedDict, Optional, List, Dict, Any
from langgraph.graph import StateGraph, END

from app.services.rag_service import retrieve_context
from app.services.clustering_service import cluster_papers
from app.services.analysis_service import analyze_clusters, generate_insights
from app.services.summary_service import generate_research_summary, call_gemini
from app.prompts.gap_prompt import build_gap_prompt
from app.utils.logger import get_logger

logger = get_logger(__name__)


# ── State ───────────────────────────────────────────────────────

class ResearchState(TypedDict):
    topic: str
    papers: List[Dict[str, Any]]
    clusters: List[Dict[str, Any]]
    analysis: Dict[str, Any]
    summary: str
    insights: List[str]
    gap_analysis: str
    error: Optional[str]


# ── Node Functions ───────────────────────────────────────────────

async def retriever_node(state: ResearchState) -> ResearchState:
    """Retrieve stored papers for the topic."""
    try:
        from app.services.vector_service import get_papers_for_topic
        papers = await get_papers_for_topic(state["topic"])
        logger.info(f"[LangGraph] Retrieved {len(papers)} papers")
        return {**state, "papers": papers}
    except Exception as e:
        return {**state, "error": str(e)}


async def analyzer_node(state: ResearchState) -> ResearchState:
    """Cluster papers semantically."""
    if state.get("error") or not state.get("papers"):
        return state
    try:
        clusters = cluster_papers(state["papers"])
        return {**state, "clusters": clusters}
    except Exception as e:
        return {**state, "error": str(e)}


async def gap_detector_node(state: ResearchState) -> ResearchState:
    """Identify research gaps and produce gap analysis text."""
    if state.get("error") or not state.get("clusters"):
        return state
    try:
        analysis = analyze_clusters(state["clusters"])
        prompt = build_gap_prompt(
            state["topic"],
            analysis.get("gaps", []),
            analysis.get("growing_areas", []),
        )
        gap_text = await call_gemini(prompt)
        return {**state, "analysis": analysis, "gap_analysis": gap_text}
    except Exception as e:
        return {**state, "error": str(e)}


async def summarizer_node(state: ResearchState) -> ResearchState:
    """Generate ONE summary for all clusters."""
    if state.get("error") or not state.get("clusters"):
        return state
    try:
        summary = await generate_research_summary(state["topic"], state["clusters"])
        insights = generate_insights(state.get("analysis", {}), state["topic"])
        return {**state, "summary": summary, "insights": insights}
    except Exception as e:
        return {**state, "error": str(e)}


async def final_response_node(state: ResearchState) -> ResearchState:
    """Final cleanup / validation node."""
    logger.info(f"[LangGraph] Workflow complete for topic: {state['topic']}")
    return state


# ── Graph ────────────────────────────────────────────────────────

def build_research_graph() -> StateGraph:
    graph = StateGraph(ResearchState)

    graph.add_node("retriever", retriever_node)
    graph.add_node("analyzer", analyzer_node)
    graph.add_node("gap_detector", gap_detector_node)
    graph.add_node("summarizer", summarizer_node)
    graph.add_node("final_response", final_response_node)

    graph.set_entry_point("retriever")
    graph.add_edge("retriever", "analyzer")
    graph.add_edge("analyzer", "gap_detector")
    graph.add_edge("gap_detector", "summarizer")
    graph.add_edge("summarizer", "final_response")
    graph.add_edge("final_response", END)

    return graph.compile()


_compiled_graph = None


def get_research_graph():
    global _compiled_graph
    if _compiled_graph is None:
        _compiled_graph = build_research_graph()
    return _compiled_graph


async def run_research_workflow(topic: str, papers: List[dict]) -> ResearchState:
    """Entry point for running the full LangGraph research pipeline."""
    graph = get_research_graph()
    initial_state: ResearchState = {
        "topic": topic,
        "papers": papers,
        "clusters": [],
        "analysis": {},
        "summary": "",
        "insights": [],
        "gap_analysis": "",
        "error": None,
    }
    result = await graph.ainvoke(initial_state)
    return result
