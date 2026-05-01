from typing import List, Dict, Any
import numpy as np
from sklearn.cluster import KMeans
from sklearn.preprocessing import normalize

from app.core.config import settings
from app.core.constants import GAP_PAPER_THRESHOLD, MATURE_PAPER_THRESHOLD, STATUS_GAP, STATUS_GROWING, STATUS_MATURE
from app.services.embedding_service import embed_texts
from app.utils.logger import get_logger

logger = get_logger(__name__)


def determine_status(paper_count: int) -> str:
    if paper_count <= GAP_PAPER_THRESHOLD:
        return STATUS_GAP
    elif paper_count <= MATURE_PAPER_THRESHOLD:
        return STATUS_GROWING
    return STATUS_MATURE


def cluster_papers(
    papers: List[Dict[str, Any]],
    n_clusters: int = None,
) -> List[Dict[str, Any]]:
    """
    Group papers into semantic clusters using KMeans.
    papers: list of dicts with at least { title, content, source }
    Returns list of cluster dicts.
    """
    if not papers:
        return []

    n_clusters = n_clusters or settings.DEFAULT_N_CLUSTERS
    n_clusters = min(n_clusters, len(papers))

    texts = [p.get("content", p.get("title", "")) for p in papers]

    logger.info(f"Generating embeddings for {len(texts)} papers...")
    embeddings = embed_texts(texts)
    matrix = normalize(np.array(embeddings))

    logger.info(f"Running KMeans with k={n_clusters}...")
    kmeans = KMeans(n_clusters=n_clusters, random_state=42, n_init="auto")
    labels = kmeans.fit_predict(matrix)

    clusters: Dict[int, List[dict]] = {}
    for paper, label in zip(papers, labels):
        clusters.setdefault(int(label), []).append(paper)

    result = []
    for cluster_id, cluster_papers in clusters.items():
        titles = [p.get("title", "Untitled") for p in cluster_papers]
        result.append({
            "cluster_id": cluster_id,
            "label": _generate_cluster_label(titles),
            "papers": titles,
            "paper_count": len(cluster_papers),
            "status": determine_status(len(cluster_papers)),
            "contents": [p.get("content", "") for p in cluster_papers],
            "sources": [p.get("source", "") for p in cluster_papers],
        })

    result.sort(key=lambda x: x["cluster_id"])
    logger.info(f"Created {len(result)} clusters")
    return result


def _generate_cluster_label(titles: List[str]) -> str:
    """Create a short label by extracting common words from titles."""
    if not titles:
        return "Unknown Cluster"
    # Use first title as representative label (Gemini will refine this)
    return titles[0][:80] if titles else "Research Cluster"
