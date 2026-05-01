from pydantic import BaseModel, Field
from typing import List, Optional, Any, Dict
from datetime import datetime


# ── Request Models ──────────────────────────────────────────────

class TopicRequest(BaseModel):
    topic: str = Field(..., min_length=3, max_length=500, description="Research topic to analyze")
    max_results: int = Field(default=10, ge=1, le=20)


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    session_id: Optional[str] = None
    topic: Optional[str] = None


class AuthLoginRequest(BaseModel):
    email: str
    password: str


class AuthSignupRequest(BaseModel):
    email: str
    password: str


# ── Response Models ─────────────────────────────────────────────

class PaperSchema(BaseModel):
    id: Optional[str] = None
    title: str
    content: str
    source: Optional[str] = None
    topic: Optional[str] = None
    created_at: Optional[datetime] = None


class ClusterSchema(BaseModel):
    cluster_id: int
    label: str
    papers: List[str]
    paper_count: int
    status: str  # Gap / Growing / Mature


class ResearchAnalysisResponse(BaseModel):
    topic: str
    total_papers: int
    clusters: List[ClusterSchema]
    summary: str
    gaps: List[str]
    insights: List[str]
    status: str = "success"


class ChatResponse(BaseModel):
    message: str
    response: str
    session_id: Optional[str] = None
    sources: List[str] = []
    status: str = "success"


class UploadResponse(BaseModel):
    filename: str
    chunks_stored: int
    topic: Optional[str] = None
    status: str = "success"


class HealthResponse(BaseModel):
    status: str
    version: str
    services: Dict[str, str]
