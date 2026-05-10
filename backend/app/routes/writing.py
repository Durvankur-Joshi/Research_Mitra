# backend/app/routes/writing.py
"""
AI Research Paper Writing Assistant endpoints.
All routes prefixed with /api/writing
"""

from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel, Field
from typing import Optional, List
from app.services.summary_service import call_gemini
from app.core.security import get_optional_user
from app.utils.logger import get_logger

router = APIRouter()
logger = get_logger(__name__)


# ─── Request / Response Models ────────────────────────────────────────────────

class WritingAssistRequest(BaseModel):
    action: str = Field(..., description="suggest|expand|rephrase|cite|check_format|legal|abstract|outline")
    section: str = Field(..., description="Which section: abstract|intro|literature|methodology|results|discussion|conclusion")
    content: str = Field(default="", description="Current text in the section")
    context: Optional[str] = Field(default="", description="Paper title and topic context")
    instruction: Optional[str] = Field(default="", description="Custom instruction from user")


class CitationRequest(BaseModel):
    title: str
    authors: Optional[str] = ""
    year: Optional[str] = ""
    journal: Optional[str] = ""
    url: Optional[str] = ""
    format: str = Field(default="ieee", description="ieee|apa|mla|chicago")


# ─── Prompt builders ──────────────────────────────────────────────────────────

SECTION_GUIDANCE = {
    "abstract": "This is the abstract (150–250 words). It must state: purpose, methods, results, and conclusion.",
    "intro": "This is the introduction. It should establish context, problem statement, and objectives.",
    "literature": "This is the literature review. It should critically analyze prior work and identify gaps.",
    "methodology": "This is the methodology. It must be reproducible: describe data, tools, and experimental design.",
    "results": "This is the results section. Report findings objectively without interpretation.",
    "discussion": "This is the discussion. Interpret results, compare with literature, state limitations.",
    "conclusion": "This is the conclusion. Summarize contributions, implications, and future directions.",
}

IEEE_POLICIES = """
IEEE Research Paper Policies & Requirements:
1. Originality: Content must be original. Plagiarism including self-plagiarism is prohibited.
2. Author Responsibilities: All listed authors must have made substantial intellectual contributions.
3. Data Integrity: Falsification or fabrication of data is research misconduct.
4. Conflict of Interest: Any financial or personal conflicts must be disclosed.
5. Copyright: Authors retain copyright but grant IEEE publication rights.
6. Format: IEEE two-column format, 10pt Times New Roman, max 8 pages for conferences.
7. Citations: IEEE numeric style [1], [2], ... in order of appearance.
8. Figures: High resolution (≥300 DPI), properly labeled with captions below.
9. Equations: Numbered in parentheses on the right margin.
10. Ethical Approval: Human/animal studies must state ethics committee approval.
"""


def build_assist_prompt(req: WritingAssistRequest) -> str:
    section_hint = SECTION_GUIDANCE.get(req.section, "")
    context_line = f"Paper context: {req.context}" if req.context else ""
    content_line = f"\nCurrent text:\n---\n{req.content}\n---" if req.content else ""

    if req.action == "suggest":
        return f"""You are an expert academic writing assistant helping write a research paper.
{context_line}
{section_hint}

The researcher needs suggestions for the {req.section} section.
{content_line}

Provide 3–4 specific, actionable writing suggestions to improve this section.
Be concrete, not generic. Format as a numbered list.
If no content is provided, give a structured template with guiding questions."""

    elif req.action == "expand":
        return f"""You are an expert academic writing assistant.
{context_line}
{section_hint}

Expand and improve the following text for the {req.section} section of a research paper.
Maintain academic tone, add necessary detail, improve clarity and coherence.
{content_line}

Return only the improved text, no commentary."""

    elif req.action == "rephrase":
        return f"""You are an expert academic writing assistant.
Rephrase the following text to be clearer, more academic, and more precise.
Avoid passive voice where possible. Keep the same meaning.
{content_line}

Return only the rephrased text."""

    elif req.action == "check_format":
        return f"""You are an IEEE research paper formatting expert.

{IEEE_POLICIES}

Review this {req.section} section for IEEE compliance:
{content_line}

List:
1. Formatting issues (if any)
2. Content issues (if any)
3. Specific improvements needed
Be specific and actionable."""

    elif req.action == "legal":
        return f"""You are a research ethics and academic integrity advisor.

Review this text for:
1. Potential plagiarism indicators (overly generic phrases, missing citations)
2. Ethical concerns (data fabrication language, unsupported claims)
3. Copyright issues (unreferenced direct quotes or figures)
4. Conflict of interest signals
5. IEEE/ACM policy compliance

{content_line}

Provide specific findings and recommendations. If the text looks clean, say so."""

    elif req.action == "abstract":
        return f"""You are an expert academic writing assistant.
{context_line}

Write a complete IEEE-format abstract (150–250 words) for a research paper.
It must include: Background/Problem, Objective, Methods, Key Results, Conclusion/Impact.
Base it on this content from the paper:
{content_line}

Return only the abstract text."""

    elif req.action == "outline":
        instruction = req.instruction or "general research paper"
        return f"""You are an expert academic writing assistant.
Generate a detailed IEEE research paper outline for: {instruction}
{context_line}

Include for each section:
- Section name
- 3–5 bullet points of what to cover
- Estimated word count

Follow IEEE structure: Abstract, Introduction, Related Work, Methodology, Results, Discussion, Conclusion, References."""

    elif req.action == "cite":
        return f"""You are a citation formatting expert.
{req.instruction}
Return ONLY the formatted citation, no commentary."""

    else:
        instruction = req.instruction or f"Help with the {req.section} section."
        return f"""You are an expert academic writing assistant.
{context_line}
{section_hint}
{content_line}

Task: {instruction}

Respond with helpful, specific academic writing assistance."""


# ─── Routes ──────────────────────────────────────────────────────────────────

@router.post("/writing/assist")
async def writing_assist(
    body: WritingAssistRequest,
    user=Depends(get_optional_user),
):
    """Main AI writing assistance endpoint."""
    logger.info(f"Writing assist: action={body.action} section={body.section}")
    try:
        prompt = build_assist_prompt(body)
        result = await call_gemini(prompt)
        return {"result": result, "action": body.action, "section": body.section}
    except Exception as e:
        logger.error(f"Writing assist error: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/writing/citation")
async def generate_citation(body: CitationRequest):
    """Generate a formatted citation in the requested style."""
    fmt = body.format.lower()
    if fmt == "ieee":
        instruction = (
            f"Format this as an IEEE citation:\n"
            f"Authors: {body.authors}\nTitle: {body.title}\n"
            f"Journal/Conference: {body.journal}\nYear: {body.year}\nURL: {body.url}\n"
            f"IEEE format example: [1] A. Author, \"Paper Title,\" Journal Name, vol. X, no. Y, pp. Z-Z, Year."
        )
    elif fmt == "apa":
        instruction = (
            f"Format this as an APA citation:\n"
            f"Authors: {body.authors}, Title: {body.title}, "
            f"Journal: {body.journal}, Year: {body.year}, URL: {body.url}"
        )
    else:
        instruction = (
            f"Format this as a {fmt.upper()} citation:\n"
            f"Authors: {body.authors}, Title: {body.title}, "
            f"Journal: {body.journal}, Year: {body.year}"
        )

    try:
        result = await call_gemini(
            f"You are a citation expert. {instruction}\nReturn ONLY the formatted citation."
        )
        return {"citation": result, "format": fmt}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/writing/policies")
async def get_policies():
    """Return IEEE writing policies."""
    return {
        "ieee": IEEE_POLICIES,
        "sections": SECTION_GUIDANCE,
    }