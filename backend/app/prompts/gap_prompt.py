def build_gap_prompt(topic: str, gaps: list, growing: list) -> str:
    gaps_str = "\n- ".join(gaps) if gaps else "None identified"
    growing_str = "\n- ".join(growing) if growing else "None identified"

    return f"""You are a research strategist. For the topic "{topic}":

Identified research gaps:
- {gaps_str}

Growing research areas:
- {growing_str}

Please provide:
1. Why these gaps exist
2. Which gaps represent the highest-value research opportunities
3. Suggested methodologies to address these gaps
4. Potential interdisciplinary connections

Be specific and actionable."""
