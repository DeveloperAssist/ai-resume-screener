from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

import claude_service
from database import get_db
from models import GeneratedResume, ResumeAnalysis
from schemas import GenerateRequest, GenerateResponse, RenderRequest
from templates import get_available_templates, render_template

router = APIRouter(prefix="/api", tags=["generate"])


@router.post("/generate", response_model=GenerateResponse)
async def generate_resume(req: GenerateRequest, db: AsyncSession = Depends(get_db)):
    """Generate an improved resume using a selected template."""

    # Look up the resume analysis
    result = await db.execute(
        select(ResumeAnalysis).where(ResumeAnalysis.id == req.resume_id)
    )
    resume = result.scalar_one_or_none()
    if not resume:
        raise HTTPException(404, "Resume not found. Analyze a resume first.")

    # Validate template
    valid_ids = {t["id"] for t in get_available_templates()}
    if req.template_id not in valid_ids:
        raise HTTPException(400, f"Unknown template: {req.template_id}")

    # Use custom_data if provided, otherwise pull from DB
    if req.custom_data:
        analysis_data = req.custom_data
    else:
        analysis_data = {
            "candidate_name": resume.candidate_name,
            "email": resume.email,
            "phone": resume.phone,
            "skills": resume.skills or [],
            "education": resume.education or [],
            "experience": resume.experience or [],
            "certifications": resume.certifications or [],
            "summary": resume.summary or "",
        }

    # Generate improved resume with AI
    try:
        enhanced = await claude_service.generate_improved_resume(analysis_data)
    except Exception as e:
        raise HTTPException(500, f"Generation failed: {e}")

    # Render HTML with selected template
    html = render_template(req.template_id, enhanced)

    # Save to database
    record = GeneratedResume(
        resume_id=req.resume_id,
        template_id=req.template_id,
        html_content=html,
        enhanced_data=enhanced,
    )
    db.add(record)
    await db.flush()

    return GenerateResponse(
        id=record.id,
        resume_id=record.resume_id,
        template_id=record.template_id,
        html_content=record.html_content,
        enhanced_data=record.enhanced_data or {},
        created_at=record.created_at,
    )


@router.post("/render")
async def render_resume(req: RenderRequest):
    """Re-render HTML from edited data without calling AI."""
    valid_ids = {t["id"] for t in get_available_templates()}
    if req.template_id not in valid_ids:
        raise HTTPException(400, f"Unknown template: {req.template_id}")

    html = render_template(req.template_id, req.data)
    return {"html_content": html}
