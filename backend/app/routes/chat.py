from fastapi import APIRouter, HTTPException, Depends
from app.models.schema import ChatRequest, ChatResponse
from app.agents.chat_agent import answer_question
from app.core.security import get_optional_user
from app.utils.logger import get_logger
from app.services.chat_service import get_session_history

router = APIRouter()
logger = get_logger(__name__)


@router.post("/chat", response_model=ChatResponse)
async def chat(
    body: ChatRequest,
    user=Depends(get_optional_user),
):
    """
    AI research assistant endpoint using RAG + Gemini.
    """
    user_id = str(user.id) if user else None
    logger.info(f"Chat request: {body.message[:80]}")

    try:
        result = await answer_question(
            message=body.message,
            session_id=body.session_id,
            topic=body.topic,
            user_id=user_id,
        )

        return ChatResponse(
            message=result["message"],
            response=result["response"],
            session_id=result["session_id"],
            sources=result.get("sources", []),
        )

    except Exception as e:
        logger.error(f"Chat error: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Chat failed: {str(e)}")


@router.get("/chat/history/{session_id}")
async def get_history(session_id: str, user=Depends(get_optional_user)):
    history = await get_session_history(session_id, limit=50)
    return {"session_id": session_id, "messages": history}