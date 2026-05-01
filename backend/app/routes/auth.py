from fastapi import APIRouter, HTTPException, status
from app.models.schema import AuthLoginRequest, AuthSignupRequest
from app.db.supabase import get_supabase_client
from app.utils.logger import get_logger

router = APIRouter()
logger = get_logger(__name__)


@router.post("/signup")
async def signup(body: AuthSignupRequest):
    client = get_supabase_client()
    try:
        response = client.auth.sign_up({
            "email": body.email,
            "password": body.password,
        })
        if response.user:
            return {"message": "Signup successful. Check your email for verification.", "user_id": str(response.user.id)}
        raise HTTPException(status_code=400, detail="Signup failed")
    except Exception as e:
        logger.error(f"Signup error: {e}")
        raise HTTPException(status_code=400, detail=str(e))


@router.post("/login")
async def login(body: AuthLoginRequest):
    client = get_supabase_client()
    try:
        response = client.auth.sign_in_with_password({
            "email": body.email,
            "password": body.password,
        })
        if response.session:
            return {
                "access_token": response.session.access_token,
                "token_type": "bearer",
                "user_id": str(response.user.id),
            }
        raise HTTPException(status_code=401, detail="Invalid credentials")
    except Exception as e:
        logger.error(f"Login error: {e}")
        raise HTTPException(status_code=401, detail="Invalid email or password")


@router.post("/logout")
async def logout():
    client = get_supabase_client()
    try:
        client.auth.sign_out()
        return {"message": "Logged out successfully"}
    except Exception as e:
        logger.error(f"Logout error: {e}")
        return {"message": "Logged out"}
