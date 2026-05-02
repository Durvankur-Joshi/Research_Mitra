from typing import Optional, Dict, Any

from app.services.vector_service import search_similar
from app.services.vector_service import search_pdf_chunks
from app.services.summary_service import call_gemini
from app.services.chat_service import (
    save_chat_message,
    extract_source_urls,
)
from app.prompts.chat_prompt import build_chat_prompt
from app.utils.helpers import generate_id
from app.utils.logger import get_logger

logger = get_logger(__name__)


async def answer_question(
    message: str,
    session_id: Optional[str] = None,
    topic: Optional[str] = None,
    user_id: Optional[str] = None,
) -> Dict[str, Any]:
    """
    Hybrid RAG pipeline:
    1. Search research papers
    2. Search uploaded PDF chunks
    3. Merge context
    4. Generate AI response
    5. Save chat history
    """

    session_id = session_id or generate_id()

    logger.info(f"[ChatAgent] Question: {message[:80]}")

    # -----------------------------
    # SEARCH RESEARCH PAPER CHUNKS
    # -----------------------------
    paper_chunks = await search_similar(
        query=message,
        top_k=5,
        topic=topic,
    )

    # -----------------------------
    # SEARCH PDF CHUNKS
    # -----------------------------
    pdf_chunks = await search_pdf_chunks(
        query=message,
        top_k=5,
    )

    # -----------------------------
    # MERGE CONTEXT
    # -----------------------------
    context_chunks = paper_chunks + pdf_chunks

    # -----------------------------
    # NO CONTEXT FOUND
    # -----------------------------
    if not context_chunks:
        answer = (
            "I couldn't find relevant information in the research papers "
            "or uploaded PDFs. Try uploading a PDF or analyzing a topic first."
        )

        sources = []

    else:
        # -----------------------------
        # BUILD PROMPT
        # -----------------------------
        prompt = build_chat_prompt(
            question=message,
            context_chunks=context_chunks,
        )

        # -----------------------------
        # GENERATE RESPONSE
        # -----------------------------
        answer = await call_gemini(prompt)

        # -----------------------------
        # EXTRACT SOURCES
        # -----------------------------
        sources = extract_source_urls(context_chunks)

    # -----------------------------
    # SAVE CHAT HISTORY
    # -----------------------------
    await save_chat_message(
        user_id=user_id,
        session_id=session_id,
        message=message,
        response=answer,
        topic=topic,
    )

    # -----------------------------
    # RESPONSE
    # -----------------------------
    return {
        "message": message,
        "response": answer,
        "session_id": session_id,
        "sources": sources,
    }