def build_summary_prompt(topic: str, clusters: list) -> str:
    cluster_texts = []
    for c in clusters:
        papers_list = "\n  - ".join(c.get("papers", [])[:5])
        cluster_texts.append(
            f"Cluster {c['cluster_id']} ({c['status']}, {c['paper_count']} papers):\n  - {papers_list}"
        )

    clusters_block = "\n\n".join(cluster_texts)

    return f"""You are a senior research analyst. Given the following research clusters on the topic "{topic}", provide:

1. A concise 3-4 paragraph executive summary of the research landscape
2. Key themes and trends
3. Notable research gaps worth investigating
4. Recommendations for future research directions

Research Clusters:
{clusters_block}

Respond in clear, academic yet accessible prose. Focus on synthesis, not repetition."""
