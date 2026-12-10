from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

import claude_service
from database import get_db
from models import ResumeAnalysis
from schemas import (
    BuildForJDRequest,
    BuildForJDResponse,
    JDAdvisorRequest,
    JDAdvisorResponse,
)

router = APIRouter(prefix="/api", tags=["jd-advisor"])


@router.post("/jd-advisor", response_model=JDAdvisorResponse)
async def analyze_jd(req: JDAdvisorRequest):
    """Analyze a job description and return career advice, resume tips, and project ideas."""

    if not req.job_description.strip():
        raise HTTPException(400, "Job description cannot be empty.")

    try:
        result = await claude_service.analyze_job_description(req.job_description)
    except Exception as e:
        raise HTTPException(500, f"JD analysis failed: {e}")

    return JDAdvisorResponse(**result)


@router.post("/build-for-jd", response_model=BuildForJDResponse)
async def build_resume_for_jd(
    req: BuildForJDRequest, db: AsyncSession = Depends(get_db)
):
    """Build a resume specifically tailored to a job description."""

    if not req.job_description.strip():
        raise HTTPException(400, "Job description cannot be empty.")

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

    # Generate tailored resume
    try:
        enhanced = await claude_service.build_resume_for_jd(
            req.job_description, user_data
        )
    except Exception as e:
        raise HTTPException(500, f"Resume generation failed: {e}")

    # Score the generated resume
    try:
        score_result = await claude_service.score_resume_content(enhanced)
    except Exception as e:
        raise HTTPException(500, f"Scoring failed: {e}")

    # Save as ResumeAnalysis so it integrates with generate/match flows
    record = ResumeAnalysis(
        filename="built-for-jd",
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

    return BuildForJDResponse(
        id=record.id,
        enhanced_data=enhanced,
        score=record.overall_score,
        grade=record.grade,
        strengths=record.strengths or [],
        issues=record.issues or [],
        score_summary=record.summary or "",
        created_at=record.created_at,
    )
