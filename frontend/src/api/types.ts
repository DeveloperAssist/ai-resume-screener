export interface Education {
  degree: string
  field: string
  institution: string
  year: string
}

export interface Experience {
  title: string
  company: string
  start_year: string
  end_year: string
  description: string
}

export interface Issue {
  priority: 'critical' | 'high' | 'medium' | 'low'
  title: string
  description: string
  action: string
}

export interface AnalysisResponse {
  id: string
  filename: string
  candidate_name: string | null
  email: string | null
  phone: string | null
  skills: string[]
  education: Education[]
  experience: Experience[]
  certifications: string[]
  overall_score: number
  grade: string
  strengths: string[]
  issues: Issue[]
  summary: string
  created_at: string
}

export interface MatchResponse {
  id: string
  resume_id: string
  job_title: string | null
  match_score: number
  matched_skills: string[]
  missing_skills: string[]
  gap_analysis: {
    skills?: string
    experience?: string
    education?: string
    overall?: string
  }
  recommendations: string[]
  created_at: string
}

export interface GenerateResponse {
  id: string
  resume_id: string
  template_id: string
  html_content: string
  enhanced_data: Record<string, unknown>
  created_at: string
}

export interface Template {
  id: string
  name: string
  description: string
  color: string
}

export interface BuildRequest {
  name: string
  email: string
  phone: string
  location: string
  target_role: string
  skills: string[]
  education: Education[]
  experience: Experience[]
  certifications: string[]
  languages: string[]
  extra_info: string
}

export interface BuildResponse {
  id: string
  enhanced_data: Record<string, unknown>
  score: number
  grade: string
  strengths: string[]
  issues: Issue[]
  score_summary: string
  created_at: string
}

export interface ScoreResponse {
  overall_score: number
  grade: string
  strengths: string[]
  issues: Issue[]
  summary: string
}

// ── JD Advisor ──────────────────────────────────────────────────────────

export interface SectionGuidance {
  section: string
  guidance: string
}

export interface ProjectIdea {
  title: string
  description: string
  skills_demonstrated: string[]
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  estimated_time: string
}

export interface JDAdvisorResponse {
  job_title: string
  company: string
  seniority_level: string
  job_summary: string
  must_have_skills: string[]
  nice_to_have_skills: string[]
  ats_keywords: string[]
  experience_required: { years: string; type: string }
  education_required: { degree: string; mandatory: boolean }
  resume_tips: string[]
  sections_to_include: SectionGuidance[]
  project_ideas: ProjectIdea[]
  red_flags_to_avoid: string[]
  salary_range_estimate: string
  interview_topics: string[]
}

export interface BuildForJDRequest {
  job_description: string
  name: string
  email: string
  phone: string
  location: string
  skills: string[]
  education: Education[]
  experience: Experience[]
  certifications: string[]
  languages: string[]
  extra_info: string
}

export interface BuildForJDResponse {
  id: string
  enhanced_data: Record<string, unknown>
  score: number
  grade: string
  strengths: string[]
  issues: Issue[]
  score_summary: string
  created_at: string
}
