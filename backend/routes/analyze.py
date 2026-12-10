import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

import claude_service
from config import settings
from database import get_db
from models import ResumeAnalysis
from schemas import AnalysisResponse, UpdateAnalysisRequest

router = APIRouter(prefix="/api", tags=["analyze"])

ALLOWED_TYPES = {"application/pdf"}
UPLOAD_DIR = Path(settings.UPLOAD_DIR)


@router.post("/analyze", response_model=AnalysisResponse)
async def analyze_resume(file: UploadFile, db: AsyncSession = Depends(get_db)):
    """Upload a PDF resume and get AI-powered analysis."""

    # Validate file type
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(400, "Only PDF files are accepted.")

    # Validate file size
    contents = await file.read()
    max_bytes = settings.MAX_FILE_SIZE_MB * 1024 * 1024
    if len(contents) > max_bytes:
        raise HTTPException(400, f"File exceeds {settings.MAX_FILE_SIZE_MB}MB limit.")

    # Save file
    UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    file_id = str(uuid.uuid4())
    file_ext = Path(file.filename or "resume.pdf").suffix
    saved_path = UPLOAD_DIR / f"{file_id}{file_ext}"
    saved_path.write_bytes(contents)

    # Analyze with Claude
    try:
        result = await claude_service.analyze_resume(saved_path)
    except Exception as e:
        raise HTTPException(500, f"Analysis failed: {e}")

    # Save to database
    record = ResumeAnalysis(
        id=file_id,
        filename=file.filename or "resume.pdf",
        file_path=str(saved_path),
        candidate_name=result.get("candidate_name"),
        email=result.get("email"),
        phone=result.get("phone"),
        skills=result.get("skills", []),
        education=result.get("education", []),
        experience=result.get("experience", []),
        certifications=result.get("certifications", []),
        overall_score=result.get("overall_score", 0),
        grade=result.get("grade", "N/A"),
        strengths=result.get("strengths", []),
        issues=result.get("issues", []),
        summary=result.get("summary", ""),
        raw_text=result.get("raw_text", ""),
    )
    db.add(record)
    await db.flush()

    return AnalysisResponse(
        id=record.id,
        filename=record.filename,
        candidate_name=record.candidate_name,
        email=record.email,
        phone=record.phone,
        skills=record.skills or [],
        education=record.education or [],
        experience=record.experience or [],
        certifications=record.certifications or [],
        overall_score=record.overall_score,
        grade=record.grade,
        strengths=record.strengths or [],
        issues=record.issues or [],
        summary=record.summary or "",
        created_at=record.created_at,
    )


@router.patch("/analyze/{resume_id}", response_model=AnalysisResponse)
async def update_analysis(
    resume_id: str,
    req: UpdateAnalysisRequest,
    db: AsyncSession = Depends(get_db),
):
    """Update editable fields of a resume analysis."""
    result = await db.execute(
        select(ResumeAnalysis).where(ResumeAnalysis.id == resume_id)
    )
    record = result.scalar_one_or_none()
    if not record:
        raise HTTPException(404, "Resume not found.")

    if req.candidate_name is not None:
        record.candidate_name = req.candidate_name
    if req.email is not None:
        record.email = req.email
    if req.phone is not None:
        record.phone = req.phone
    if req.skills is not None:
        record.skills = req.skills
    if req.education is not None:
        record.education = [e.model_dump() for e in req.education]
    if req.experience is not None:
        record.experience = [e.model_dump() for e in req.experience]
    if req.certifications is not None:
        record.certifications = req.certifications
    if req.summary is not None:
        record.summary = req.summary

    await db.flush()

    return AnalysisResponse(
        id=record.id,
        filename=record.filename,
        candidate_name=record.candidate_name,
        email=record.email,
        phone=record.phone,
        skills=record.skills or [],
        education=record.education or [],
        experience=record.experience or [],
        certifications=record.certifications or [],
        overall_score=record.overall_score,
        grade=record.grade,
        strengths=record.strengths or [],
        issues=record.issues or [],
        summary=record.summary or "",
        created_at=record.created_at,
    )
