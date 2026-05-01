def build_chat_prompt(question: str, context_chunks: list) -> str:
    context_text = "\n\n---\n\n".join(
        f"Source: {c.get('source', 'Unknown')}\n{c.get('content', '')}"
        for c in context_chunks
    )

    return f"""You are a knowledgeable AI research assistant. Answer the following question using ONLY the provided research context.

If the context does not contain enough information, say so clearly rather than making things up.

Research Context:
{context_text}

Question: {question}

Provide a clear, well-structured answer with references to the sources where appropriate."""
