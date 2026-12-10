from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel


# ── Analysis ──────────────────────────────────────────────────────────────

class Education(BaseModel):
    degree: str = ""
    field: str = ""
    institution: str = ""
    year: str = ""


class Experience(BaseModel):
    title: str = ""
    company: str = ""
    start_year: str = ""
    end_year: str = ""
    description: str = ""


class Issue(BaseModel):
    priority: str = "medium"  # critical, high, medium, low
    title: str = ""
    description: str = ""
    action: str = ""


class AnalysisResponse(BaseModel):
    id: str
    filename: str
    candidate_name: str | None = None
    email: str | None = None
    phone: str | None = None
    skills: list[str] = []
    education: list[Education] = []
    experience: list[Experience] = []
    certifications: list[str] = []
    overall_score: int = 0
    grade: str = "N/A"
    strengths: list[str] = []
    issues: list[Issue] = []
    summary: str = ""
    created_at: datetime


# ── Update Analysis ──────────────────────────────────────────────────────

class UpdateAnalysisRequest(BaseModel):
    candidate_name: str | None = None
    email: str | None = None
    phone: str | None = None
    skills: list[str] | None = None
    education: list[Education] | None = None
    experience: list[Experience] | None = None
    certifications: list[str] | None = None
    summary: str | None = None


# ── Job Match ─────────────────────────────────────────────────────────────

class MatchRequest(BaseModel):
    resume_id: str
    job_description: str


class MatchResponse(BaseModel):
    id: str
    resume_id: str
    job_title: str | None = None
    match_score: int = 0
    matched_skills: list[str] = []
    missing_skills: list[str] = []
    gap_analysis: dict = {}
    recommendations: list[str] = []
    created_at: datetime


# ── Resume Generation ────────────────────────────────────────────────────

class GenerateRequest(BaseModel):
    resume_id: str
    template_id: str = "modern"
    custom_data: dict | None = None  # user-edited data overrides DB lookup


class RenderRequest(BaseModel):
    template_id: str = "modern"
    data: dict  # already-enhanced data, just render to HTML


class GenerateResponse(BaseModel):
    id: str
    resume_id: str
    template_id: str
    html_content: str
    enhanced_data: dict = {}
    created_at: datetime


# ── Build from Scratch ───────────────────────────────────────────────────

class BuildRequest(BaseModel):
    name: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    target_role: str = ""
    skills: list[str] = []
    education: list[Education] = []
    experience: list[Experience] = []
    certifications: list[str] = []
    languages: list[str] = []
    extra_info: str = ""  # any additional info the user wants to include


class BuildResponse(BaseModel):
    id: str
    enhanced_data: dict = {}
    score: int = 0
    grade: str = "N/A"
    strengths: list[str] = []
    issues: list[Issue] = []
    score_summary: str = ""
    created_at: datetime


# ── Score Resume ─────────────────────────────────────────────────────────

class ScoreRequest(BaseModel):
    resume_data: dict


class ScoreResponse(BaseModel):
    overall_score: int = 0
    grade: str = "N/A"
    strengths: list[str] = []
    issues: list[Issue] = []
    summary: str = ""


# ── JD Advisor ───────────────────────────────────────────────────────────

class JDAdvisorRequest(BaseModel):
    job_description: str


class ExperienceRequired(BaseModel):
    years: str = ""
    type: str = ""


class EducationRequired(BaseModel):
    degree: str = ""
    mandatory: bool = False


class SectionGuidance(BaseModel):
    section: str = ""
    guidance: str = ""


class ProjectIdea(BaseModel):
    title: str = ""
    description: str = ""
    skills_demonstrated: list[str] = []
    difficulty: str = "intermediate"
    estimated_time: str = ""


class JDAdvisorResponse(BaseModel):
    job_title: str = ""
    company: str = ""
    seniority_level: str = ""
    job_summary: str = ""
    must_have_skills: list[str] = []
    nice_to_have_skills: list[str] = []
    ats_keywords: list[str] = []
    experience_required: ExperienceRequired = ExperienceRequired()
    education_required: EducationRequired = EducationRequired()
    resume_tips: list[str] = []
    sections_to_include: list[SectionGuidance] = []
    project_ideas: list[ProjectIdea] = []
    red_flags_to_avoid: list[str] = []
    salary_range_estimate: str = ""
    interview_topics: list[str] = []


class BuildForJDRequest(BaseModel):
    job_description: str
    name: str = ""
    email: str = ""
    phone: str = ""
    location: str = ""
    skills: list[str] = []
    education: list[Education] = []
    experience: list[Experience] = []
    certifications: list[str] = []
    languages: list[str] = []
    extra_info: str = ""


class BuildForJDResponse(BaseModel):
    id: str
    enhanced_data: dict = {}
    score: int = 0
    grade: str = "N/A"
    strengths: list[str] = []
    issues: list[Issue] = []
    score_summary: str = ""
    created_at: datetime


# ── Templates ────────────────────────────────────────────────────────────

class Template(BaseModel):
    id: str
    name: str
    description: str
    color: str
