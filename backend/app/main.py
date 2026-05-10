from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from app.routes import research, chat, upload, auth, health, writing
from app.core.config import settings
from app.utils.logger import get_logger

logger = get_logger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting Research Assistant API...")
    yield
    logger.info("Shutting down Research Assistant API...")


app = FastAPI(
    title="Research Assistant API",
    description="AI-powered research analysis backend",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health.router, prefix="/api", tags=["Health"])
app.include_router(auth.router, prefix="/api/auth", tags=["Auth"])
app.include_router(research.router, prefix="/api", tags=["Research"])
app.include_router(upload.router, prefix="/api", tags=["Upload"])
app.include_router(chat.router, prefix="/api", tags=["Chat"])
app.include_router(writing.router, prefix="/api", tags=["Writing"])


@app.get("/")
async def root():
    return {"message": "Research Assistant API is running", "version": "1.0.0"}
