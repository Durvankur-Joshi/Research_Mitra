from typing import Dict, Any, List
from app.services.tavily_service import fetch_research_papers
from app.services.vector_service import store_chunks
from app.services.clustering_service import cluster_papers
from app.services.analysis_service import analyze_clusters
from app.utils.chunking import chunk_text
from app.utils.text_cleaner import clean_text
from app.utils.logger import get_logger

logger = get_logger(__name__)


async def run_topic_analysis(topic: str, max_results: int = 3) -> Dict[str, Any]:
    """
    Full topic research pipeline:
    Fetch → Clean → Chunk → Embed → Store → Cluster → Analyze
    Returns: { papers, clusters, analysis }
    """
    logger.info(f"[ResearchAgent] Analyzing topic: {topic}")

    # Step 1: Fetch papers from Tavily
    raw_papers = await fetch_research_papers(topic, max_results=max_results)
    if not raw_papers:
        raise ValueError(f"No research papers found for topic: {topic}")

    # Step 2: Clean + chunk + store
    all_chunks_meta = []
    for paper in raw_papers:
        cleaned = clean_text(paper["content"])
        chunks = chunk_text(cleaned)
        if not chunks:
            continue
        await store_chunks(
            chunks=chunks,
            title=paper["title"],
            source=paper["source"],
            topic=topic,
        )
        all_chunks_meta.append(paper)

    logger.info(f"[ResearchAgent] Stored chunks for {len(all_chunks_meta)} papers")

    # Step 3: Cluster
    clusters = cluster_papers(all_chunks_meta)

    # Step 4: Analyze
    analysis = analyze_clusters(clusters)

    return {
        "papers": all_chunks_meta,
        "clusters": clusters,
        "analysis": analysis,
    }
