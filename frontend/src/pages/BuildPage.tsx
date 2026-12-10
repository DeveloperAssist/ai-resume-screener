import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Plus,
  Trash2,
  X,
  Sparkles,
  CheckCircle,
  AlertTriangle,
  AlertCircle,
  Info,
  Download,
  RefreshCw,
  Shield,
  ChevronRight,
} from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import ScoreCard from '../components/ScoreCard'
import { buildResume, scoreResume, getTemplates, renderResume } from '../api/client'
import type { BuildResponse, ScoreResponse, Template } from '../api/types'

interface UserData {
  name: string
  email: string
  phone: string
  location: string
  target_role: string
  skills: string[]
  education: Array<{
    degree: string
    field: string
    institution: string
    year: string
  }>
  experience: Array<{
    title: string
    company: string
    start_year: string
    end_year: string
    description: string
  }>
  certifications: string[]
  languages: string[]
  extra_info: string
}

interface ResumeData {
  name: string
  subtitle: string
  email: string
  phone: string
  location: string
  linkedin: string
  website: string
  summary: string
  skills: string[]
  experience: Array<{
    title: string
    company: string
    start_year: string
    end_year: string
    description: string
  }>
  education: Array<{
    degree: string
    field: string
    institution: string
    year: string
  }>
  certifications: string[]
  languages: string[]
}

const emptyUserData: UserData = {
  name: '',
  email: '',
  phone: '',
  location: '',
  target_role: '',
  skills: [],
  education: [],
  experience: [],
  certifications: [],
  languages: [],
  extra_info: '',
}

const STEPS = [
  { id: 'basics', label: 'Basic Info' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills & More' },
  { id: 'review', label: 'AI Build & Score' },
  { id: 'export', label: 'Export' },
]

const priorityConfig = {
  critical: { icon: AlertCircle, color: 'text-red-600', bg: 'bg-red-50 border-red-200' },
  high: { icon: AlertTriangle, color: 'text-orange-600', bg: 'bg-orange-50 border-orange-200' },
  medium: { icon: Info, color: 'text-yellow-600', bg: 'bg-yellow-50 border-yellow-200' },
  low: { icon: Info, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200' },
}

interface Props {
  onBuiltResume?: (resumeId: string) => void
}

export default function BuildPage({ onBuiltResume }: Props) {
  const [step, setStep] = useState(0)
  const [userData, setUserData] = useState<UserData>(emptyUserData)
  const [loading, setLoading] = useState(false)
  const [loadingMessage, setLoadingMessage] = useState('')
  const [error, setError] = useState<string | null>(null)

  // Build result
  const [buildResult, setBuildResult] = useState<BuildResponse | null>(null)
  const [editData, setEditData] = useState<ResumeData | null>(null)

  // Score state
  const [scoreResult, setScoreResult] = useState<ScoreResponse | null>(null)
  const [scoring, setScoring] = useState(false)

  // Export state
  const [templates, setTemplates] = useState<Template[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState('modern')
  const [htmlContent, setHtmlContent] = useState('')
  const [rendering, setRendering] = useState(false)
  const [exportUnlocked, setExportUnlocked] = useState(false)

  // Temp inputs
  const [newSkill, setNewSkill] = useState('')
  const [newCert, setNewCert] = useState('')
  const [newLang, setNewLang] = useState('')

  useEffect(() => {
    getTemplates().then(setTemplates).catch(() => {})
  }, [])

  // Check if export is unlocked (A or A+)
  useEffect(() => {
    if (scoreResult) {
      const g = scoreResult.grade.toUpperCase()
      setExportUnlocked(g === 'A+' || g === 'A')
    }
  }, [scoreResult])

  const canProceed = (): boolean => {
    if (step === 0) return userData.name.trim() !== '' && userData.email.trim() !== ''
    return true
  }

  const handleBuild = async () => {
    setLoading(true)
    setLoadingMessage('AI is crafting your professional resume...')
    setError(null)
    try {
      const result = await buildResume(userData)
      setBuildResult(result)
      // Populate edit data from enhanced_data
      const ed = result.enhanced_data as Record<string, unknown>
      const resumeData: ResumeData = {
        name: (ed.name as string) || '',
        subtitle: (ed.subtitle as string) || '',
        email: (ed.email as string) || '',
        phone: (ed.phone as string) || '',
        location: (ed.location as string) || '',
        linkedin: (ed.linkedin as string) || '',
        website: (ed.website as string) || '',
        summary: (ed.summary as string) || '',
        skills: (ed.skills as string[]) || [],
        experience: (ed.experience as ResumeData['experience']) || [],
        education: (ed.education as ResumeData['education']) || [],
        certifications: (ed.certifications as string[]) || [],
        languages: (ed.languages as string[]) || [],
      }
      setEditData(resumeData)
      // Set initial score from build
      setScoreResult({
        overall_score: result.score,
        grade: result.grade,
        strengths: result.strengths,
        issues: result.issues,
        summary: result.score_summary,
      })
      if (onBuiltResume) onBuiltResume(result.id)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Build failed. Please try again.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const handleRescore = async () => {
    if (!editData) return
    setScoring(true)
    setError(null)
    try {
      const result = await scoreResume(editData as unknown as Record<string, unknown>)
      setScoreResult(result)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Scoring failed.'
      setError(message)
    } finally {
      setScoring(false)
    }
  }

  const handleRender = async () => {
    if (!editData) return
    setRendering(true)
    try {
      const html = await renderResume(selectedTemplate, editData as unknown as Record<string, unknown>)
      setHtmlContent(html)
    } catch {
      setError('Rendering failed.')
    } finally {
      setRendering(false)
    }
  }

  const handleDownload = () => {
    if (!htmlContent) return
    const win = window.open('', '_blank')
    if (win) {
      win.document.write(htmlContent)
      win.document.close()
      setTimeout(() => win.print(), 1000)
    }
  }

  // Field updaters
  const updateUser = (field: keyof UserData, value: string) => {
    setUserData({ ...userData, [field]: value })
  }

  const addSkillUser = () => {
    const s = newSkill.trim()
    if (s && !userData.skills.includes(s)) {
      setUserData({ ...userData, skills: [...userData.skills, s] })
      setNewSkill('')
    }
  }
  const removeSkillUser = (idx: number) => {
    setUserData({ ...userData, skills: userData.skills.filter((_, i) => i !== idx) })
  }

  const addCertUser = () => {
    const c = newCert.trim()
    if (c) {
      setUserData({ ...userData, certifications: [...userData.certifications, c] })
      setNewCert('')
    }
  }
  const removeCertUser = (idx: number) => {
    setUserData({ ...userData, certifications: userData.certifications.filter((_, i) => i !== idx) })
  }

  const addLangUser = () => {
    const l = newLang.trim()
    if (l) {
      setUserData({ ...userData, languages: [...userData.languages, l] })
      setNewLang('')
    }
  }
  const removeLangUser = (idx: number) => {
    setUserData({ ...userData, languages: userData.languages.filter((_, i) => i !== idx) })
  }

  const addExpUser = () => {
    setUserData({
      ...userData,
      experience: [
        ...userData.experience,
        { title: '', company: '', start_year: '', end_year: '', description: '' },
      ],
    })
  }
  const updateExpUser = (idx: number, field: string, value: string) => {
    const exps = userData.experience.map((e, i) => (i === idx ? { ...e, [field]: value } : e))
    setUserData({ ...userData, experience: exps })
  }
  const removeExpUser = (idx: number) => {
    setUserData({ ...userData, experience: userData.experience.filter((_, i) => i !== idx) })
  }

  const addEduUser = () => {
    setUserData({
      ...userData,
      education: [
        ...userData.education,
        { degree: '', field: '', institution: '', year: '' },
      ],
    })
  }
  const updateEduUser = (idx: number, field: string, value: string) => {
    const edus = userData.education.map((e, i) => (i === idx ? { ...e, [field]: value } : e))
    setUserData({ ...userData, education: edus })
  }
  const removeEduUser = (idx: number) => {
    setUserData({ ...userData, education: userData.education.filter((_, i) => i !== idx) })
  }

  // Edit data updaters (for post-build editing)
  const updateEdit = (field: keyof ResumeData, value: string) => {
    if (!editData) return
    setEditData({ ...editData, [field]: value })
  }
  const updateEditExp = (idx: number, field: string, value: string) => {
    if (!editData) return
    const exps = editData.experience.map((e, i) => (i === idx ? { ...e, [field]: value } : e))
    setEditData({ ...editData, experience: exps })
  }
  const removeEditExp = (idx: number) => {
    if (!editData) return
    setEditData({ ...editData, experience: editData.experience.filter((_, i) => i !== idx) })
  }
  const addEditExp = () => {
    if (!editData) return
    setEditData({
      ...editData,
      experience: [
        ...editData.experience,
        { title: '', company: '', start_year: '', end_year: '', description: '' },
      ],
    })
  }
  const updateEditEdu = (idx: number, field: string, value: string) => {
    if (!editData) return
    const edus = editData.education.map((e, i) => (i === idx ? { ...e, [field]: value } : e))
    setEditData({ ...editData, education: edus })
  }
  const removeEditEdu = (idx: number) => {
    if (!editData) return
    setEditData({ ...editData, education: editData.education.filter((_, i) => i !== idx) })
  }
  const addEditEdu = () => {
    if (!editData) return
    setEditData({
      ...editData,
      education: [
        ...editData.education,
        { degree: '', field: '', institution: '', year: '' },
      ],
    })
  }
  const removeEditSkill = (idx: number) => {
    if (!editData) return
    setEditData({ ...editData, skills: editData.skills.filter((_, i) => i !== idx) })
  }
  const addEditSkill = () => {
    if (!editData) return
    const s = newSkill.trim()
    if (s && !editData.skills.includes(s)) {
      setEditData({ ...editData, skills: [...editData.skills, s] })
      setNewSkill('')
    }
  }
  const removeEditCert = (idx: number) => {
    if (!editData) return
    setEditData({ ...editData, certifications: editData.certifications.filter((_, i) => i !== idx) })
  }
  const addEditCert = () => {
    if (!editData) return
    const c = newCert.trim()
    if (c) {
      setEditData({ ...editData, certifications: [...editData.certifications, c] })
      setNewCert('')
    }
  }
  const removeEditLang = (idx: number) => {
    if (!editData) return
    setEditData({ ...editData, languages: editData.languages.filter((_, i) => i !== idx) })
  }
  const addEditLang = () => {
    if (!editData) return
    const l = newLang.trim()
    if (l) {
      setEditData({ ...editData, languages: [...editData.languages, l] })
      setNewLang('')
    }
  }

  if (loading) {
    return <LoadingSpinner message={loadingMessage} />
  }

  const inputClass =
    'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-300 outline-none'
  const labelClass = 'text-xs text-gray-500 mb-1 block font-medium'

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Build Resume from Scratch</h1>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-1 overflow-x-auto pb-2">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center">
            <button
              onClick={() => {
                // Only allow navigating to steps we've reached
                if (i <= step || (buildResult && i <= 5)) setStep(i)
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                i === step
                  ? 'bg-primary-600 text-white'
                  : i < step || (buildResult && i <= 5)
                    ? 'bg-primary-100 text-primary-700 hover:bg-primary-200'
                    : 'bg-gray-100 text-gray-400'
              }`}
            >
              {i < step || (buildResult && i < 4) ? (
                <CheckCircle className="w-3.5 h-3.5" />
              ) : (
                <span className="w-4 h-4 rounded-full border border-current flex items-center justify-center text-[10px]">
                  {i + 1}
                </span>
              )}
              {s.label}
            </button>
            {i < STEPS.length - 1 && <ChevronRight className="w-4 h-4 text-gray-300 mx-1 flex-shrink-0" />}
          </div>
        ))}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* ───── Step 0: Basic Info ───── */}
      {step === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-1">Tell us about yourself</h2>
            <p className="text-sm text-gray-500">Start with the basics. AI will help polish everything later.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Full Name *</label>
              <input value={userData.name} onChange={(e) => updateUser('name', e.target.value)} placeholder="John Doe" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Email Address *</label>
              <input value={userData.email} onChange={(e) => updateUser('email', e.target.value)} placeholder="john@example.com" type="email" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Phone Number</label>
              <input value={userData.phone} onChange={(e) => updateUser('phone', e.target.value)} placeholder="+1 (555) 123-4567" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Location</label>
              <input value={userData.location} onChange={(e) => updateUser('location', e.target.value)} placeholder="New York, NY" className={inputClass} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelClass}>Target Role / Job Title</label>
              <input value={userData.target_role} onChange={(e) => updateUser('target_role', e.target.value)} placeholder="e.g., Full-Stack Developer, Marketing Manager, Data Scientist..." className={inputClass} />
              <p className="text-xs text-gray-400 mt-1">AI will tailor your resume toward this role</p>
            </div>
          </div>
        </div>
      )}

      {/* ───── Step 1: Experience ───── */}
      {step === 1 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-1">Work Experience</h2>
              <p className="text-sm text-gray-500">Add your jobs. Don't worry about perfect wording — AI will rewrite them professionally.</p>
            </div>
            <button onClick={addExpUser} className="flex items-center gap-1 text-sm bg-primary-100 text-primary-700 px-3 py-1.5 rounded-lg font-medium hover:bg-primary-200">
              <Plus className="w-4 h-4" /> Add Job
            </button>
          </div>

          {userData.experience.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              <p className="text-sm">No experience added yet. Click "Add Job" to get started.</p>
              <p className="text-xs mt-1">Fresh graduate? That's okay! You can add internships, projects, or volunteer work.</p>
            </div>
          )}

          <div className="space-y-4">
            {userData.experience.map((exp, i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-3 relative">
                <button onClick={() => removeExpUser(i)} className="absolute top-3 right-3 text-gray-400 hover:text-red-500">
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Job Title</label>
                    <input value={exp.title} onChange={(e) => updateExpUser(i, 'title', e.target.value)} placeholder="Software Engineer" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Company</label>
                    <input value={exp.company} onChange={(e) => updateExpUser(i, 'company', e.target.value)} placeholder="Google" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Start Year</label>
                    <input value={exp.start_year} onChange={(e) => updateExpUser(i, 'start_year', e.target.value)} placeholder="2021" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>End Year</label>
                    <input value={exp.end_year} onChange={(e) => updateExpUser(i, 'end_year', e.target.value)} placeholder="Present" className={inputClass} />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>What did you do? (rough notes are fine, AI will polish it)</label>
                  <textarea
                    value={exp.description}
                    onChange={(e) => updateExpUser(i, 'description', e.target.value)}
                    placeholder="Built web apps, managed a team of 3, improved page load speed, worked on the payment system..."
                    rows={3}
                    className={inputClass}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ───── Step 2: Education ───── */}
      {step === 2 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-1">Education</h2>
              <p className="text-sm text-gray-500">Add your degrees, diplomas, or relevant courses.</p>
            </div>
            <button onClick={addEduUser} className="flex items-center gap-1 text-sm bg-primary-100 text-primary-700 px-3 py-1.5 rounded-lg font-medium hover:bg-primary-200">
              <Plus className="w-4 h-4" /> Add Education
            </button>
          </div>

          {userData.education.length === 0 && (
            <div className="text-center py-8 text-gray-400">
              <p className="text-sm">No education added yet.</p>
            </div>
          )}

          <div className="space-y-4">
            {userData.education.map((edu, i) => (
              <div key={i} className="border border-gray-200 rounded-lg p-4 relative">
                <button onClick={() => removeEduUser(i)} className="absolute top-3 right-3 text-gray-400 hover:text-red-500">
                  <Trash2 className="w-4 h-4" />
                </button>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Degree</label>
                    <input value={edu.degree} onChange={(e) => updateEduUser(i, 'degree', e.target.value)} placeholder="Bachelor of Science" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Field of Study</label>
                    <input value={edu.field} onChange={(e) => updateEduUser(i, 'field', e.target.value)} placeholder="Computer Science" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Institution</label>
                    <input value={edu.institution} onChange={(e) => updateEduUser(i, 'institution', e.target.value)} placeholder="MIT" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Year</label>
                    <input value={edu.year} onChange={(e) => updateEduUser(i, 'year', e.target.value)} placeholder="2023" className={inputClass} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ───── Step 3: Skills & More ───── */}
      {step === 3 && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-1">Skills, Certifications & Languages</h2>
            <p className="text-sm text-gray-500">Add what you know. AI will also infer additional skills from your experience.</p>
          </div>

          {/* Skills */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Skills</h3>
            <div className="flex flex-wrap gap-2 mb-2">
              {userData.skills.map((s, i) => (
                <span key={i} className="bg-primary-50 text-primary-700 text-xs px-2.5 py-1 rounded-md font-medium flex items-center gap-1">
                  {s}
                  <button onClick={() => removeSkillUser(i)} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addSkillUser()} placeholder="Type a skill and press Enter..." className={`flex-1 ${inputClass}`} />
              <button onClick={addSkillUser} className="bg-primary-100 text-primary-700 px-3 rounded-lg hover:bg-primary-200"><Plus className="w-4 h-4" /></button>
            </div>
          </div>

          {/* Certifications */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Certifications</h3>
            <div className="flex flex-wrap gap-2 mb-2">
              {userData.certifications.map((c, i) => (
                <span key={i} className="bg-amber-50 text-amber-700 text-xs px-2.5 py-1 rounded-md font-medium flex items-center gap-1">
                  {c}
                  <button onClick={() => removeCertUser(i)} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={newCert} onChange={(e) => setNewCert(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addCertUser()} placeholder="AWS Solutions Architect, PMP, etc..." className={`flex-1 ${inputClass}`} />
              <button onClick={addCertUser} className="bg-amber-100 text-amber-700 px-3 rounded-lg hover:bg-amber-200"><Plus className="w-4 h-4" /></button>
            </div>
          </div>

          {/* Languages */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Languages</h3>
            <div className="flex flex-wrap gap-2 mb-2">
              {userData.languages.map((l, i) => (
                <span key={i} className="bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-md font-medium flex items-center gap-1">
                  {l}
                  <button onClick={() => removeLangUser(i)} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={newLang} onChange={(e) => setNewLang(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addLangUser()} placeholder="English (Native), Spanish (Intermediate)..." className={`flex-1 ${inputClass}`} />
              <button onClick={addLangUser} className="bg-blue-100 text-blue-700 px-3 rounded-lg hover:bg-blue-200"><Plus className="w-4 h-4" /></button>
            </div>
          </div>

          {/* Extra info */}
          <div>
            <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Anything else?</h3>
            <textarea
              value={userData.extra_info}
              onChange={(e) => updateUser('extra_info', e.target.value)}
              placeholder="Volunteer work, projects, achievements, hobbies, awards... anything that makes you stand out."
              rows={3}
              className={inputClass}
            />
          </div>
        </div>
      )}

      {/* ───── Step 4: AI Build & Score ───── */}
      {step === 4 && (
        <div className="space-y-6">
          {!buildResult ? (
            /* Pre-build summary */
            <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-1">Ready to build your resume</h2>
                <p className="text-sm text-gray-500">AI will transform your raw input into a polished, professional resume and score it instantly.</p>
              </div>

              {/* Summary of what user entered */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: 'Experience', value: `${userData.experience.length} job(s)` },
                  { label: 'Education', value: `${userData.education.length} entry(s)` },
                  { label: 'Skills', value: `${userData.skills.length} listed` },
                  { label: 'Target Role', value: userData.target_role || 'General' },
                ].map(({ label, value }) => (
                  <div key={label} className="bg-gray-50 rounded-lg p-3 text-center">
                    <p className="text-xs text-gray-500">{label}</p>
                    <p className="text-sm font-semibold text-gray-900">{value}</p>
                  </div>
                ))}
              </div>

              <button
                onClick={handleBuild}
                className="w-full flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-6 rounded-xl transition-colors"
              >
                <Sparkles className="w-5 h-5" />
                Build with AI
              </button>
            </div>
          ) : (
            /* Post-build: Score + Edit */
            <>
              {/* Score Card */}
              {scoreResult && (
                <div className="bg-white rounded-xl border border-gray-200 p-6">
                  <div className="flex items-start gap-6">
                    <ScoreCard score={scoreResult.overall_score} grade={scoreResult.grade} />
                    <div className="flex-1 min-w-0">
                      <h2 className="text-lg font-semibold text-gray-900 mb-2">Resume Quality Score</h2>
                      <p className="text-sm text-gray-600 mb-3">{scoreResult.summary}</p>

                      {/* Export readiness badge */}
                      {exportUnlocked ? (
                        <div className="inline-flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 text-sm font-medium px-3 py-1.5 rounded-lg">
                          <Shield className="w-4 h-4" />
                          Export Ready — Grade {scoreResult.grade} achieved!
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 text-sm font-medium px-3 py-1.5 rounded-lg">
                          <AlertTriangle className="w-4 h-4" />
                          Needs improvement — Grade A or A+ required to export
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Strengths */}
                  {scoreResult.strengths.length > 0 && (
                    <div className="mt-4">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Strengths</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {scoreResult.strengths.map((s, i) => (
                          <div key={i} className="flex items-start gap-2 text-sm text-gray-700">
                            <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0 mt-0.5" />
                            {s}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Issues */}
                  {scoreResult.issues.length > 0 && (
                    <div className="mt-4">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Issues to Fix</h3>
                      <div className="space-y-2">
                        {scoreResult.issues.map((issue, i) => {
                          const config = priorityConfig[issue.priority as keyof typeof priorityConfig] || priorityConfig.medium
                          const Icon = config.icon
                          return (
                            <div key={i} className={`border rounded-lg p-3 ${config.bg}`}>
                              <div className="flex items-start gap-2">
                                <Icon className={`w-4 h-4 flex-shrink-0 mt-0.5 ${config.color}`} />
                                <div>
                                  <p className="text-sm font-medium text-gray-900">{issue.title}</p>
                                  <p className="text-xs text-gray-600 mt-0.5">{issue.description}</p>
                                  <p className="text-xs text-gray-500 mt-1 italic">Fix: {issue.action}</p>
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Editable Resume Content */}
              {editData && (
                <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="font-semibold text-gray-900">Edit AI-Generated Content</h2>
                    <button
                      onClick={handleRescore}
                      disabled={scoring}
                      className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors disabled:opacity-50"
                    >
                      <RefreshCw className={`w-4 h-4 ${scoring ? 'animate-spin' : ''}`} />
                      {scoring ? 'Scoring...' : 'Re-Score Resume'}
                    </button>
                  </div>

                  {/* Contact */}
                  <div className="space-y-3">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</h3>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={labelClass}>Full Name</label>
                        <input value={editData.name} onChange={(e) => updateEdit('name', e.target.value)} className={inputClass} />
                      </div>
                      <div>
                        <label className={labelClass}>Title / Subtitle</label>
                        <input value={editData.subtitle} onChange={(e) => updateEdit('subtitle', e.target.value)} className={inputClass} />
                      </div>
                      <div>
                        <label className={labelClass}>Email</label>
                        <input value={editData.email} onChange={(e) => updateEdit('email', e.target.value)} className={inputClass} />
                      </div>
                      <div>
                        <label className={labelClass}>Phone</label>
                        <input value={editData.phone} onChange={(e) => updateEdit('phone', e.target.value)} className={inputClass} />
                      </div>
                      <div>
                        <label className={labelClass}>Location</label>
                        <input value={editData.location} onChange={(e) => updateEdit('location', e.target.value)} className={inputClass} />
                      </div>
                      <div>
                        <label className={labelClass}>LinkedIn</label>
                        <input value={editData.linkedin} onChange={(e) => updateEdit('linkedin', e.target.value)} className={inputClass} />
                      </div>
                      <div className="col-span-2">
                        <label className={labelClass}>Website</label>
                        <input value={editData.website} onChange={(e) => updateEdit('website', e.target.value)} className={inputClass} />
                      </div>
                    </div>
                  </div>

                  {/* Summary */}
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Professional Summary</h3>
                    <textarea value={editData.summary} onChange={(e) => updateEdit('summary', e.target.value)} rows={3} className={inputClass} />
                  </div>

                  {/* Skills */}
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Skills</h3>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {editData.skills.map((s, i) => (
                        <span key={i} className="bg-primary-50 text-primary-700 text-xs px-2.5 py-1 rounded-md font-medium flex items-center gap-1">
                          {s}
                          <button onClick={() => removeEditSkill(i)} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addEditSkill()} placeholder="Add skill..." className={`flex-1 ${inputClass}`} />
                      <button onClick={addEditSkill} className="bg-primary-100 text-primary-700 px-3 rounded-lg hover:bg-primary-200"><Plus className="w-4 h-4" /></button>
                    </div>
                  </div>

                  {/* Experience */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Experience</h3>
                      <button onClick={addEditExp} className="flex items-center gap-1 text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded font-medium hover:bg-primary-200">
                        <Plus className="w-3 h-3" /> Add
                      </button>
                    </div>
                    <div className="space-y-3">
                      {editData.experience.map((exp, i) => (
                        <div key={i} className="border border-gray-200 rounded-lg p-3 space-y-2 relative">
                          <button onClick={() => removeEditExp(i)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                          <div className="grid grid-cols-2 gap-2">
                            <input value={exp.title} onChange={(e) => updateEditExp(i, 'title', e.target.value)} placeholder="Job Title" className={inputClass} />
                            <input value={exp.company} onChange={(e) => updateEditExp(i, 'company', e.target.value)} placeholder="Company" className={inputClass} />
                            <input value={exp.start_year} onChange={(e) => updateEditExp(i, 'start_year', e.target.value)} placeholder="Start Year" className={inputClass} />
                            <input value={exp.end_year} onChange={(e) => updateEditExp(i, 'end_year', e.target.value)} placeholder="End Year" className={inputClass} />
                          </div>
                          <textarea value={exp.description} onChange={(e) => updateEditExp(i, 'description', e.target.value)} rows={3} className={inputClass} />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Education */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Education</h3>
                      <button onClick={addEditEdu} className="flex items-center gap-1 text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded font-medium hover:bg-primary-200">
                        <Plus className="w-3 h-3" /> Add
                      </button>
                    </div>
                    <div className="space-y-3">
                      {editData.education.map((edu, i) => (
                        <div key={i} className="border border-gray-200 rounded-lg p-3 relative">
                          <button onClick={() => removeEditEdu(i)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                          <div className="grid grid-cols-2 gap-2">
                            <input value={edu.degree} onChange={(e) => updateEditEdu(i, 'degree', e.target.value)} placeholder="Degree" className={inputClass} />
                            <input value={edu.field} onChange={(e) => updateEditEdu(i, 'field', e.target.value)} placeholder="Field" className={inputClass} />
                            <input value={edu.institution} onChange={(e) => updateEditEdu(i, 'institution', e.target.value)} placeholder="Institution" className={inputClass} />
                            <input value={edu.year} onChange={(e) => updateEditEdu(i, 'year', e.target.value)} placeholder="Year" className={inputClass} />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Certifications */}
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Certifications</h3>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {editData.certifications.map((c, i) => (
                        <span key={i} className="bg-amber-50 text-amber-700 text-xs px-2.5 py-1 rounded-md font-medium flex items-center gap-1">
                          {c}
                          <button onClick={() => removeEditCert(i)} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input value={newCert} onChange={(e) => setNewCert(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addEditCert()} placeholder="Add certification..." className={`flex-1 ${inputClass}`} />
                      <button onClick={addEditCert} className="bg-amber-100 text-amber-700 px-3 rounded-lg hover:bg-amber-200"><Plus className="w-4 h-4" /></button>
                    </div>
                  </div>

                  {/* Languages */}
                  <div>
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Languages</h3>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {editData.languages.map((l, i) => (
                        <span key={i} className="bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-md font-medium flex items-center gap-1">
                          {l}
                          <button onClick={() => removeEditLang(i)} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                        </span>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input value={newLang} onChange={(e) => setNewLang(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addEditLang()} placeholder="Add language..." className={`flex-1 ${inputClass}`} />
                      <button onClick={addEditLang} className="bg-blue-100 text-blue-700 px-3 rounded-lg hover:bg-blue-200"><Plus className="w-4 h-4" /></button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* ───── Step 5: Export ───── */}
      {step === 5 && (
        <div className="space-y-6">
          {!exportUnlocked ? (
            /* Blocked from export */
            <div className="bg-white rounded-xl border-2 border-amber-300 p-8 text-center space-y-4">
              <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
              <h2 className="text-xl font-bold text-gray-900">Resume Not Ready for Export</h2>
              <p className="text-gray-600 max-w-md mx-auto">
                Your resume needs a grade of <strong>A or A+</strong> before it can be exported.
                Go back to the previous step, fix the issues, and re-score.
              </p>
              <p className="text-sm text-gray-500">
                Current grade: <span className="font-bold text-lg text-amber-600">{scoreResult?.grade || 'N/A'}</span>
                {' '}({scoreResult?.overall_score || 0}/100)
              </p>
              <button
                onClick={() => setStep(4)}
                className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-2.5 px-6 rounded-xl transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Go Back & Improve
              </button>
            </div>
          ) : (
            /* Export unlocked */
            <>
              {/* Success banner */}
              <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3">
                <Shield className="w-6 h-6 text-green-600 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-green-800">
                    Grade {scoreResult?.grade} — Your resume is export-ready!
                  </p>
                  <p className="text-xs text-green-600">
                    Score: {scoreResult?.overall_score}/100. Choose a template and download your professional resume.
                  </p>
                </div>
              </div>

              {/* Template selector */}
              {!htmlContent && (
                <div className="space-y-4">
                  <h2 className="text-sm font-semibold text-gray-700 uppercase tracking-wider">
                    Choose a template
                  </h2>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {templates.map((tmpl) => (
                      <button
                        key={tmpl.id}
                        onClick={() => setSelectedTemplate(tmpl.id)}
                        className={`text-left border-2 rounded-xl p-4 transition-all ${
                          selectedTemplate === tmpl.id
                            ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-200'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        }`}
                      >
                        <div className="w-full h-2 rounded-full mb-3" style={{ backgroundColor: tmpl.color }} />
                        <h3 className="font-semibold text-gray-900 text-sm">{tmpl.name}</h3>
                        <p className="text-xs text-gray-500 mt-1">{tmpl.description}</p>
                      </button>
                    ))}
                  </div>

                  <button
                    onClick={handleRender}
                    disabled={rendering}
                    className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-6 rounded-xl transition-colors disabled:opacity-50"
                  >
                    {rendering ? (
                      <RefreshCw className="w-5 h-5 animate-spin" />
                    ) : (
                      <Sparkles className="w-5 h-5" />
                    )}
                    {rendering ? 'Rendering...' : 'Preview Resume'}
                  </button>
                </div>
              )}

              {/* Preview + Download */}
              {htmlContent && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between flex-wrap gap-3">
                    <p className="text-sm text-gray-500">Your resume is ready to download!</p>
                    <div className="flex gap-3">
                      <button
                        onClick={() => setHtmlContent('')}
                        className="text-sm text-gray-600 hover:text-gray-900 font-medium py-2 px-4 border border-gray-200 rounded-lg"
                      >
                        Try another template
                      </button>
                      <button
                        onClick={handleDownload}
                        className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        Print / Save as PDF
                      </button>
                    </div>
                  </div>

                  <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <iframe
                      srcDoc={htmlContent}
                      className="w-full border-0"
                      style={{ height: '80vh' }}
                      title="Resume Preview"
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Navigation buttons */}
      {step < 4 && (
        <div className="flex items-center justify-between">
          <button
            onClick={() => setStep(Math.max(0, step - 1))}
            disabled={step === 0}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium py-2 px-4 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <button
            onClick={() => setStep(step + 1)}
            disabled={!canProceed()}
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-2.5 px-6 rounded-xl transition-colors disabled:opacity-50"
          >
            Next
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Step 4: Navigate to export */}
      {step === 4 && buildResult && exportUnlocked && (
        <div className="flex justify-end">
          <button
            onClick={() => setStep(5)}
            className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 px-6 rounded-xl transition-colors"
          >
            <Download className="w-4 h-4" />
            Proceed to Export
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  )
}
