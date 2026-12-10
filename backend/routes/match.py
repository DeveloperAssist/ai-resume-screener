from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

import claude_service
from database import get_db
from models import JobMatch, ResumeAnalysis
from schemas import MatchRequest, MatchResponse

router = APIRouter(prefix="/api", tags=["match"])


@router.post("/match", response_model=MatchResponse)
async def match_resume(req: MatchRequest, db: AsyncSession = Depends(get_db)):
    """Match a previously analyzed resume against a job description."""

    # Look up the resume
    result = await db.execute(
        select(ResumeAnalysis).where(ResumeAnalysis.id == req.resume_id)
    )
    resume = result.scalar_one_or_none()
    if not resume:
        raise HTTPException(404, "Resume not found. Analyze a resume first.")

    resume_text = resume.raw_text or ""
    if not resume_text.strip():
        raise HTTPException(400, "Resume has no extracted text to match against.")

    # Match with Claude
    try:
        match_result = await claude_service.match_resume(resume_text, req.job_description)
    except Exception as e:
        raise HTTPException(500, f"Matching failed: {e}")

    # Save to database
    record = JobMatch(
        resume_id=req.resume_id,
        job_title=match_result.get("job_title"),
        job_description=req.job_description,
        match_score=match_result.get("match_score", 0),
        matched_skills=match_result.get("matched_skills", []),
        missing_skills=match_result.get("missing_skills", []),
        gap_analysis=match_result.get("gap_analysis", {}),
        recommendations=match_result.get("recommendations", []),
    )
    db.add(record)
    await db.flush()

    return MatchResponse(
        id=record.id,
        resume_id=record.resume_id,
        job_title=record.job_title,
        match_score=record.match_score,
        matched_skills=record.matched_skills or [],
        missing_skills=record.missing_skills or [],
        gap_analysis=record.gap_analysis or {},
        recommendations=record.recommendations or [],
        created_at=record.created_at,
    )
