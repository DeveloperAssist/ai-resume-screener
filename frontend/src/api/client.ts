import axios from 'axios'
import type { AnalysisResponse, MatchResponse, GenerateResponse, Template, BuildRequest, BuildResponse, ScoreResponse, JDAdvisorResponse, BuildForJDRequest, BuildForJDResponse } from './types'

const api = axios.create({
  baseURL: '/api',
})

export async function analyzeResume(file: File): Promise<AnalysisResponse> {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await api.post<AnalysisResponse>('/analyze', formData)
  return data
}

export async function updateAnalysis(
  resumeId: string,
  updates: Record<string, unknown>,
): Promise<AnalysisResponse> {
  const { data } = await api.patch<AnalysisResponse>(`/analyze/${resumeId}`, updates)
  return data
}

export async function matchResume(resumeId: string, jobDescription: string): Promise<MatchResponse> {
  const { data } = await api.post<MatchResponse>('/match', {
    resume_id: resumeId,
    job_description: jobDescription,
  })
  return data
}

export async function generateResume(
  resumeId: string,
  templateId: string,
  customData?: Record<string, unknown>,
): Promise<GenerateResponse> {
  const { data } = await api.post<GenerateResponse>('/generate', {
    resume_id: resumeId,
    template_id: templateId,
    custom_data: customData ?? null,
  })
  return data
}

export async function renderResume(
  templateId: string,
  resumeData: Record<string, unknown>,
): Promise<string> {
  const { data } = await api.post<{ html_content: string }>('/render', {
    template_id: templateId,
    data: resumeData,
  })
  return data.html_content
}

export async function getTemplates(): Promise<Template[]> {
  const { data } = await api.get<Template[]>('/templates')
  return data
}

export async function buildResume(req: BuildRequest): Promise<BuildResponse> {
  const { data } = await api.post<BuildResponse>('/build', req)
  return data
}

export async function scoreResume(resumeData: Record<string, unknown>): Promise<ScoreResponse> {
  const { data } = await api.post<ScoreResponse>('/score', { resume_data: resumeData })
  return data
}

export async function analyzeJD(jobDescription: string): Promise<JDAdvisorResponse> {
  const { data } = await api.post<JDAdvisorResponse>('/jd-advisor', {
    job_description: jobDescription,
  })
  return data
}

export async function buildResumeForJD(req: BuildForJDRequest): Promise<BuildForJDResponse> {
  const { data } = await api.post<BuildForJDResponse>('/build-for-jd', req)
  return data
}
