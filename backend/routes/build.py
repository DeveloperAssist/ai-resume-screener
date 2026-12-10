from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

import claude_service
from database import get_db
from models import ResumeAnalysis
from schemas import BuildRequest, BuildResponse, ScoreRequest, ScoreResponse

router = APIRouter(prefix="/api", tags=["build"])


@router.post("/build", response_model=BuildResponse)
async def build_resume(req: BuildRequest, db: AsyncSession = Depends(get_db)):
    """Build a resume from scratch with AI assistance."""

    user_data = {
        "name": req.name,
        "email": req.email,
        "phone": req.phone,
        "location": req.location,
        "skills": req.skills,
        "education": [e.model_dump() for e in req.education],
        "experience": [e.model_dump() for e in req.experience],
        "certifications": req.certifications,
        "languages": req.languages,
        "extra_info": req.extra_info,
    }

    # Generate enhanced resume with AI
    try:
        enhanced = await claude_service.build_resume_from_scratch(
            user_data, req.target_role
        )
    except Exception as e:
        raise HTTPException(500, f"Resume building failed: {e}")

    # Score the generated resume
    try:
        score_result = await claude_service.score_resume_content(enhanced)
    except Exception as e:
        raise HTTPException(500, f"Scoring failed: {e}")

    # Save as a ResumeAnalysis record so it can be used with generate/match
    record = ResumeAnalysis(
        filename="built-from-scratch",
        file_path="",
        candidate_name=enhanced.get("name", req.name),
        email=enhanced.get("email", req.email),
        phone=enhanced.get("phone", req.phone),
        skills=enhanced.get("skills", req.skills),
        education=enhanced.get("education", []),
        experience=enhanced.get("experience", []),
        certifications=enhanced.get("certifications", []),
        overall_score=score_result.get("overall_score", 0),
        grade=score_result.get("grade", "N/A"),
        strengths=score_result.get("strengths", []),
        issues=score_result.get("issues", []),
        summary=score_result.get("summary", ""),
        raw_text="",
    )
    db.add(record)
    await db.flush()

    return BuildResponse(
        id=record.id,
        enhanced_data=enhanced,
        score=record.overall_score,
        grade=record.grade,
        strengths=record.strengths or [],
        issues=record.issues or [],
        score_summary=record.summary or "",
        created_at=record.created_at,
    )


@router.post("/score", response_model=ScoreResponse)
async def score_resume(req: ScoreRequest):
    """Score resume data and return grade, strengths, and issues."""
    try:
        result = await claude_service.score_resume_content(req.resume_data)
    except Exception as e:
        raise HTTPException(500, f"Scoring failed: {e}")

    return ScoreResponse(
        overall_score=result.get("overall_score", 0),
        grade=result.get("grade", "N/A"),
        strengths=result.get("strengths", []),
        issues=result.get("issues", []),
        summary=result.get("summary", ""),
    )
