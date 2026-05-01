from typing import Optional, Dict, Any
from app.services.rag_service import retrieve_context
from app.services.summary_service import call_gemini
from app.services.chat_service import save_chat_message, extract_source_urls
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
    RAG pipeline:
    1. Embed question
    2. Retrieve top-K relevant chunks
    3. Send context + question to Gemini
    4. Persist conversation
    """
    session_id = session_id or generate_id()
    logger.info(f"[ChatAgent] Question: {message[:80]}")

    # Retrieve context
    context_chunks = await retrieve_context(message, topic=topic)

    if not context_chunks:
        answer = (
            "I couldn't find relevant research in my knowledge base. "
            "Try analyzing a topic first or uploading research PDFs."
        )
        sources = []
    else:
        # Build prompt with context
        prompt = build_chat_prompt(message, context_chunks)
        answer = await call_gemini(prompt)
        sources = extract_source_urls(context_chunks)

    # Persist
    await save_chat_message(
        user_id=user_id,
        session_id=session_id,
        message=message,
        response=answer,
        topic=topic,
    )

    return {
        "message": message,
        "response": answer,
        "session_id": session_id,
        "sources": sources,
    }
