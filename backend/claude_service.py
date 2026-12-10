"""
Groq AI service — replaces all NLP/parsing/matching/rating logic.

Uses Llama models via Groq (free, fast, no credit card needed).
- Text PDFs: Llama 3.3 70B for analysis
- Image/scanned PDFs: Llama 4 Scout (vision) to extract text first
"""

from __future__ import annotations

import base64
import json
from pathlib import Path

import fitz  # pymupdf
from groq import AsyncGroq

from config import settings

_client = AsyncGroq(api_key=settings.GROQ_API_KEY)
_MODEL_TEXT = settings.GROQ_MODEL  # llama-3.3-70b-versatile
_MODEL_VISION = "meta-llama/llama-4-scout-17b-16e-instruct"


def _extract_pdf_text(file_path: Path) -> str:
    """Extract text from PDF. Returns empty string for image-based PDFs."""
    doc = fitz.open(str(file_path))
    text = ""
    for page in doc:
        text += page.get_text() or ""
    doc.close()
    return text.strip()


def _pdf_page_to_base64(file_path: Path, dpi: int = 150) -> str:
    """Convert first page of PDF to base64 PNG image."""
    doc = fitz.open(str(file_path))
    pix = doc[0].get_pixmap(dpi=dpi)
    img_bytes = pix.tobytes("png")
    doc.close()
    return base64.b64encode(img_bytes).decode("utf-8")


async def _extract_text_via_vision(file_path: Path) -> str:
    """Use Llama 4 Scout vision to read text from an image-based PDF."""
    img_b64 = _pdf_page_to_base64(file_path)

    response = await _client.chat.completions.create(
        model=_MODEL_VISION,
        messages=[
            {
                "role": "user",
                "content": [
                    {
                        "type": "image_url",
                        "image_url": {"url": f"data:image/png;base64,{img_b64}"},
                    },
                    {
                        "type": "text",
                        "text": "Extract ALL text from this resume image. Return the complete text exactly as it appears, preserving the structure and sections.",
                    },
                ],
            }
        ],
        max_tokens=4096,
    )

    return response.choices[0].message.content or ""


# ── Analyze Resume ────────────────────────────────────────────────────────

ANALYZE_PROMPT = """You are an expert resume analyst and career coach.

Analyze this resume text thoroughly and return a JSON object with EXACTLY this structure:

{{
  "candidate_name": "Full Name",
  "email": "email@example.com or null",
  "phone": "phone number or null",
  "skills": ["skill1", "skill2"],
  "education": [
    {{
      "degree": "Bachelor of Science",
      "field": "Computer Science",
      "institution": "University Name",
      "year": "2020"
    }}
  ],
  "experience": [
    {{
      "title": "Job Title",
      "company": "Company Name",
      "start_year": "2020",
      "end_year": "Present",
      "description": "Key responsibilities and achievements as bullet points"
    }}
  ],
  "certifications": ["cert1", "cert2"],
  "overall_score": 72,
  "grade": "B+",
  "strengths": [
    "Clear and quantified achievements",
    "Strong technical skill set"
  ],
  "issues": [
    {{
      "priority": "critical",
      "title": "Missing professional summary",
      "description": "The resume lacks a professional summary section",
      "action": "Add a 2-3 sentence professional summary highlighting key strengths"
    }}
  ],
  "summary": "A brief narrative assessment of this resume's effectiveness",
  "raw_text": "Copy the full resume text here exactly as provided"
}}

Scoring guidelines (0-100):
- 90-100 (A+/A): Exceptional — strong quantified achievements, clean formatting, targeted skills
- 80-89 (B+/A-): Very good — minor improvements needed
- 70-79 (B/B+): Good — some notable gaps
- 60-69 (C+/B-): Average — needs significant improvement
- Below 60 (C/D/F): Weak — major issues

Issue priorities:
- critical: Deal-breakers (missing contact info, major gaps, lies/inconsistencies)
- high: Significant issues (no quantified achievements, poor formatting)
- medium: Improvements (weak action verbs, missing keywords)
- low: Nice-to-haves (could add a portfolio link, etc.)

Return ONLY valid JSON, no markdown fences, no extra text.

=== RESUME TEXT ===
{resume_text}"""


async def analyze_resume(file_path: Path) -> dict:
    """Extract text from PDF (text or image) and analyze with Groq."""
    # Try text extraction first, fall back to vision for scanned PDFs
    resume_text = _extract_pdf_text(file_path)
    if not resume_text:
        resume_text = await _extract_text_via_vision(file_path)
    if not resume_text:
        raise ValueError("Could not extract text from PDF.")

    prompt = ANALYZE_PROMPT.format(resume_text=resume_text)

    response = await _client.chat.completions.create(
        model=_MODEL_TEXT,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
        max_tokens=4096,
        response_format={"type": "json_object"},
    )

    return _parse_json_response(response.choices[0].message.content)


# ── Match Resume to Job ──────────────────────────────────────────────────

MATCH_PROMPT = """You are an expert recruiter and job-matching specialist.

Compare this resume against the job description below and return a JSON object with EXACTLY this structure:

{{
  "job_title": "Extracted or inferred job title",
  "match_score": 75,
  "matched_skills": ["Python", "React", "AWS"],
  "missing_skills": ["Kubernetes", "GraphQL"],
  "gap_analysis": {{
    "skills": "Detailed analysis of skill gaps...",
    "experience": "Analysis of experience alignment...",
    "education": "Education relevance assessment...",
    "overall": "Overall fit summary..."
  }},
  "recommendations": [
    "Learn Kubernetes through online courses to fill the container orchestration gap",
    "Highlight your REST API experience as it's transferable to GraphQL",
    "Add metrics to your project descriptions to show impact"
  ]
}}

Scoring:
- 90-100: Excellent match, candidate exceeds requirements
- 75-89: Strong match, minor gaps
- 60-74: Moderate match, some skills transferable
- 40-59: Weak match, significant upskilling needed
- Below 40: Poor match, different career path

Return ONLY valid JSON, no markdown fences, no extra text.

=== RESUME ===
{resume_text}

=== JOB DESCRIPTION ===
{job_description}"""


async def match_resume(resume_text: str, job_description: str) -> dict:
    """Compare resume text against a job description."""
    prompt = MATCH_PROMPT.format(
        resume_text=resume_text,
        job_description=job_description,
    )

    response = await _client.chat.completions.create(
        model=_MODEL_TEXT,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
        max_tokens=4096,
        response_format={"type": "json_object"},
    )

    return _parse_json_response(response.choices[0].message.content)


# ── Generate Improved Resume ─────────────────────────────────────────────

GENERATE_PROMPT = """You are a world-class professional resume writer who creates A+ rated resumes.

Given this candidate's resume data, create a SIGNIFICANTLY IMPROVED version that would score 90+ out of 100 on any resume screening system.

You MUST apply ALL of these improvements:

1. PROFESSIONAL SUMMARY: Write a powerful 3-sentence summary with specific value propositions, years of experience, and key differentiators
2. EXPERIENCE BULLETS: Rewrite EVERY bullet point using the STAR format (Situation-Task-Action-Result). Add estimated metrics where reasonable (e.g., "managed team" → "Led cross-functional team of 5+ members"). Use strong action verbs (Spearheaded, Architected, Orchestrated, Optimized, Streamlined)
3. SKILLS: Organize into categories and ensure at least 10-15 relevant skills are listed. Include technical skills, tools, and methodologies mentioned or implied in the experience
4. SUBTITLE: Create a compelling professional headline with specializations separated by |
5. EDUCATION: Add relevant coursework, GPA if above 3.0, honors, or achievements
6. CERTIFICATIONS: Keep existing ones, suggest commonly held ones for this career level only if very likely
7. Fix ALL grammar, spelling, and formatting issues
8. Add a location if not present (use "Available for relocation" if unknown)
9. Ensure every experience entry has 3-5 strong bullet points

The goal is to make this resume STAND OUT. Be aggressive with improvements while staying truthful to the candidate's actual background. You can reasonably estimate metrics and expand on responsibilities, but do NOT invent jobs, companies, or degrees.

Return a JSON object with EXACTLY this structure:

{{
  "name": "Full Name",
  "subtitle": "Professional headline (e.g., 'Full-Stack Developer | React & Python Specialist | Cloud Architecture')",
  "email": "email@example.com",
  "phone": "phone number",
  "location": "City, State",
  "linkedin": "linkedin url if available or empty string",
  "website": "portfolio url if available or empty string",
  "summary": "A powerful 3-sentence professional summary showcasing expertise and value",
  "skills": ["skill1", "skill2"],
  "experience": [
    {{
      "title": "Job Title",
      "company": "Company Name",
      "start_year": "2020",
      "end_year": "Present",
      "description": "• Spearheaded initiative that resulted in X% improvement\\n• Architected solution serving Y+ users\\n• Optimized process reducing time by Z%"
    }}
  ],
  "education": [
    {{
      "degree": "Bachelor of Science",
      "field": "Computer Science",
      "institution": "University Name",
      "year": "2020"
    }}
  ],
  "certifications": ["cert1", "cert2"],
  "languages": ["English (Native)", "Spanish (Intermediate)"]
}}

Return ONLY valid JSON, no markdown fences, no extra text.

=== ORIGINAL RESUME DATA ===
{resume_data}"""


async def generate_improved_resume(analysis_data: dict) -> dict:
    """Generate improved resume content from the original analysis."""
    prompt = GENERATE_PROMPT.format(
        resume_data=json.dumps(analysis_data, indent=2)
    )

    response = await _client.chat.completions.create(
        model=_MODEL_TEXT,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
        max_tokens=4096,
        response_format={"type": "json_object"},
    )

    return _parse_json_response(response.choices[0].message.content)


# ── Build Resume from Scratch ──────────────────────────────────────────────

BUILD_PROMPT = """You are a world-class professional resume writer and career coach.

A user is building their resume from scratch. They have provided raw information about themselves. Your job is to transform this raw input into a polished, professional, A+ rated resume.

You MUST apply ALL of these improvements:

1. PROFESSIONAL SUMMARY: Write a powerful 3-sentence summary highlighting their strongest value propositions, years of experience, and key differentiators. If they're a fresh graduate, focus on academic achievements, projects, and potential.
2. EXPERIENCE BULLETS: Rewrite EVERY description using the STAR format (Situation-Task-Action-Result). Add estimated metrics where reasonable. Use strong action verbs (Spearheaded, Architected, Orchestrated, Optimized, Streamlined, Engineered, Championed).
3. SKILLS: Organize into categories and ensure at least 10-15 relevant skills are listed. Infer additional relevant skills from their experience and education that they likely have but didn't mention.
4. SUBTITLE: Create a compelling professional headline with specializations separated by |
5. EDUCATION: Enhance with relevant coursework, honors, or achievements if applicable
6. CERTIFICATIONS: Keep existing ones. Only suggest commonly held ones if very likely for their background.
7. Fix ALL grammar, spelling, and formatting issues
8. If the user provided a target role, tailor the resume toward that role
9. Ensure every experience entry has 3-5 strong bullet points

Be aggressive with improvements while staying truthful to the candidate's actual background. You can reasonably estimate metrics and expand on responsibilities, but do NOT invent jobs, companies, or degrees.

Return a JSON object with EXACTLY this structure:

{{
  "name": "Full Name",
  "subtitle": "Professional headline",
  "email": "email@example.com",
  "phone": "phone number",
  "location": "City, State or 'Available for relocation'",
  "linkedin": "",
  "website": "",
  "summary": "A powerful 3-sentence professional summary",
  "skills": ["skill1", "skill2"],
  "experience": [
    {{
      "title": "Job Title",
      "company": "Company Name",
      "start_year": "2020",
      "end_year": "Present",
      "description": "• Strong bullet point 1\\n• Strong bullet point 2\\n• Strong bullet point 3"
    }}
  ],
  "education": [
    {{
      "degree": "Bachelor of Science",
      "field": "Computer Science",
      "institution": "University Name",
      "year": "2020"
    }}
  ],
  "certifications": ["cert1", "cert2"],
  "languages": ["English (Native)"]
}}

Return ONLY valid JSON, no markdown fences, no extra text.

=== USER PROVIDED DATA ===
{user_data}

=== TARGET ROLE (if any) ===
{target_role}"""


async def build_resume_from_scratch(user_data: dict, target_role: str = "") -> dict:
    """Build a professional resume from raw user input with AI assistance."""
    prompt = BUILD_PROMPT.format(
        user_data=json.dumps(user_data, indent=2),
        target_role=target_role or "Not specified — create a general-purpose strong resume",
    )

    response = await _client.chat.completions.create(
        model=_MODEL_TEXT,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
        max_tokens=4096,
        response_format={"type": "json_object"},
    )

    return _parse_json_response(response.choices[0].message.content)


# ── Score Resume Content ───────────────────────────────────────────────────

SCORE_PROMPT = """You are an expert resume analyst and ATS (Applicant Tracking System) specialist.

Score this resume data thoroughly and return a JSON object with EXACTLY this structure:

{{
  "overall_score": 85,
  "grade": "A-",
  "strengths": [
    "Clear and quantified achievements",
    "Strong technical skill set"
  ],
  "issues": [
    {{
      "priority": "high",
      "title": "Issue title",
      "description": "What's wrong",
      "action": "How to fix it"
    }}
  ],
  "summary": "A brief narrative assessment of this resume's effectiveness"
}}

Scoring guidelines (0-100):
- 90-100 (A+/A): Exceptional — strong quantified achievements, professional summary, clean structure, targeted skills, 3-5 bullets per role, metrics in most bullets
- 80-89 (B+/A-): Very good — minor improvements needed
- 70-79 (B/B+): Good — some notable gaps
- 60-69 (C+/B-): Average — needs significant improvement
- Below 60 (C/D/F): Weak — major issues

Be a STRICT but fair grader. A resume needs ALL of these to get A/A+:
- Professional summary with specific value propositions
- Quantified achievements with real metrics in most bullet points
- Strong action verbs (not "Responsible for" or "Worked on")
- At least 10+ relevant skills
- Clean, consistent formatting
- 3-5 bullet points per experience entry
- No spelling/grammar issues
- Complete contact information

Issue priorities:
- critical: Deal-breakers (missing contact info, no experience, major gaps)
- high: Significant issues (no quantified achievements, weak bullets, missing summary)
- medium: Improvements (weak action verbs, too few skills, missing keywords)
- low: Nice-to-haves (portfolio link, certifications, languages)

Return ONLY valid JSON, no markdown fences, no extra text.

=== RESUME DATA ===
{resume_data}"""


async def score_resume_content(resume_data: dict) -> dict:
    """Score resume content and return grade, strengths, issues."""
    prompt = SCORE_PROMPT.format(
        resume_data=json.dumps(resume_data, indent=2)
    )

    response = await _client.chat.completions.create(
        model=_MODEL_TEXT,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.2,
        max_tokens=2048,
        response_format={"type": "json_object"},
    )

    return _parse_json_response(response.choices[0].message.content)


# ── Analyze Job Description (JD Advisor) ─────────────────────────────────

JD_ADVISOR_PROMPT = """You are a world-class career coach, resume strategist, and hiring expert.

A user has pasted a job description. They do NOT have a resume yet (or want to tailor one from scratch). Your job is to deeply analyze this JD and provide comprehensive, actionable guidance.

Return a JSON object with EXACTLY this structure:

{{
  "job_title": "Extracted job title",
  "company": "Company name if mentioned, or 'Not specified'",
  "seniority_level": "Entry/Junior/Mid/Senior/Lead/Principal",
  "job_summary": "2-3 sentence plain-English summary of what this role actually does day-to-day",
  "must_have_skills": ["skill1", "skill2"],
  "nice_to_have_skills": ["skill1", "skill2"],
  "ats_keywords": ["keyword1", "keyword2", "keyword3"],
  "experience_required": {{
    "years": "e.g. 3-5 years",
    "type": "What kind of experience they want (e.g. 'backend development in a SaaS environment')"
  }},
  "education_required": {{
    "degree": "e.g. Bachelor's in CS or equivalent",
    "mandatory": true
  }},
  "resume_tips": [
    "Specific, actionable tip for crafting a resume for THIS job",
    "Another tip..."
  ],
  "sections_to_include": [
    {{
      "section": "Professional Summary",
      "guidance": "Write a 3-line summary emphasizing X, Y, Z skills. Mention experience with..."
    }},
    {{
      "section": "Technical Skills",
      "guidance": "Group into: Languages, Frameworks, Tools, Cloud. Make sure to include..."
    }}
  ],
  "project_ideas": [
    {{
      "title": "Project name",
      "description": "What to build and why it demonstrates the required skills",
      "skills_demonstrated": ["skill1", "skill2"],
      "difficulty": "beginner/intermediate/advanced",
      "estimated_time": "e.g. 2-3 weeks"
    }}
  ],
  "red_flags_to_avoid": [
    "Common resume mistakes that would get you rejected for THIS specific role"
  ],
  "salary_range_estimate": "Estimated range based on role/level/industry, or 'Not enough info'",
  "interview_topics": ["Topics you should prepare for based on this JD"]
}}

Provide at least:
- 5+ must-have skills
- 3+ nice-to-have skills
- 8+ ATS keywords (exact phrases from the JD that an ATS would scan for)
- 5+ resume tips specific to this job
- 4+ sections with detailed guidance
- 3-5 project ideas that would impress for this specific role
- 3+ red flags to avoid

Return ONLY valid JSON, no markdown fences, no extra text.

=== JOB DESCRIPTION ===
{job_description}"""


async def analyze_job_description(job_description: str) -> dict:
    """Analyze a job description and return career advice, resume tips, and project ideas."""
    prompt = JD_ADVISOR_PROMPT.format(job_description=job_description)

    response = await _client.chat.completions.create(
        model=_MODEL_TEXT,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
        max_tokens=4096,
        response_format={"type": "json_object"},
    )

    return _parse_json_response(response.choices[0].message.content)


# ── Build Resume Tailored to JD ─────────────────────────────────────────

BUILD_FOR_JD_PROMPT = """You are a world-class professional resume writer who creates ATS-optimized, job-targeted resumes.

Given a job description and the user's background info, create a resume that is SPECIFICALLY TAILORED to get shortlisted for this exact job.

Strategy:
1. Mirror the JD's language and keywords throughout the resume
2. Reorder and emphasize skills/experience that match the JD requirements
3. Write a professional summary that directly addresses what the employer is looking for
4. Use metrics and achievements that align with the role's responsibilities
5. Include ATS-friendly keywords from the JD naturally throughout
6. If the user lacks certain required skills, emphasize transferable skills and learning agility

You MUST:
- Use strong action verbs (Spearheaded, Architected, Optimized, Engineered, Streamlined)
- Add estimated metrics where reasonable (do NOT invent jobs, companies, or degrees)
- Write 3-5 bullet points per experience entry in STAR format
- Include 10-15+ relevant skills organized by category
- Create a compelling professional summary that matches the JD's requirements

Return a JSON object with EXACTLY this structure:

{{
  "name": "Full Name",
  "subtitle": "Professional headline tailored to the target job",
  "email": "email@example.com",
  "phone": "phone number",
  "location": "City, State or 'Available for relocation'",
  "linkedin": "",
  "website": "",
  "summary": "A powerful 3-sentence professional summary tailored to this specific job",
  "skills": ["skill1", "skill2"],
  "experience": [
    {{
      "title": "Job Title",
      "company": "Company Name",
      "start_year": "2020",
      "end_year": "Present",
      "description": "• Bullet point tailored to JD\\n• Another bullet point\\n• Quantified achievement"
    }}
  ],
  "education": [
    {{
      "degree": "Bachelor of Science",
      "field": "Computer Science",
      "institution": "University Name",
      "year": "2020"
    }}
  ],
  "certifications": ["cert1", "cert2"],
  "languages": ["English (Native)"]
}}

Return ONLY valid JSON, no markdown fences, no extra text.

=== JOB DESCRIPTION ===
{job_description}

=== USER'S BACKGROUND ===
{user_data}"""


async def build_resume_for_jd(job_description: str, user_data: dict) -> dict:
    """Build a resume specifically tailored to a job description."""
    prompt = BUILD_FOR_JD_PROMPT.format(
        job_description=job_description,
        user_data=json.dumps(user_data, indent=2),
    )

    response = await _client.chat.completions.create(
        model=_MODEL_TEXT,
        messages=[{"role": "user", "content": prompt}],
        temperature=0.3,
        max_tokens=4096,
        response_format={"type": "json_object"},
    )

    return _parse_json_response(response.choices[0].message.content)


# ── Helpers ───────────────────────────────────────────────────────────────

def _parse_json_response(text: str) -> dict:
    """Parse JSON from the response, handling potential markdown fences."""
    text = text.strip()

    if text.startswith("```"):
        lines = text.split("\n")
        lines = lines[1:]
        if lines and lines[-1].strip() == "```":
            lines = lines[:-1]
        text = "\n".join(lines).strip()

    return json.loads(text)
