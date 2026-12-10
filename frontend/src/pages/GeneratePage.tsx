import { useState, useEffect } from 'react'
import {
  ArrowLeft,
  Download,
  Sparkles,
  Pencil,
  X,
  RefreshCw,
  Plus,
  Trash2,
  Shield,
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  Info,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import LoadingSpinner from '../components/LoadingSpinner'
import ScoreCard from '../components/ScoreCard'
import { getTemplates, generateResume, renderResume, scoreResume } from '../api/client'
import type { Template, GenerateResponse, ScoreResponse } from '../api/types'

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

const emptyData: ResumeData = {
  name: '',
  subtitle: '',
  email: '',
  phone: '',
  location: '',
  linkedin: '',
  website: '',
  summary: '',
  skills: [],
  experience: [],
  education: [],
  certifications: [],
  languages: [],
}

export default function GeneratePage({
  resumeId,
  customData,
}: {
  resumeId: string
  customData?: Record<string, unknown> | null
}) {
  const [templates, setTemplates] = useState<Template[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState<string>('modern')
  const [loading, setLoading] = useState(false)
  const [reRendering, setReRendering] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<GenerateResponse | null>(null)
  const [editing, setEditing] = useState(false)
  const [editData, setEditData] = useState<ResumeData>(emptyData)
  const [htmlContent, setHtmlContent] = useState<string>('')
  const [newSkill, setNewSkill] = useState('')
  const [newCert, setNewCert] = useState('')
  const [newLang, setNewLang] = useState('')
  const [scoreResult, setScoreResult] = useState<ScoreResponse | null>(null)
  const [scoring, setScoring] = useState(false)
  const [exportUnlocked, setExportUnlocked] = useState(false)

  useEffect(() => {
    getTemplates().then(setTemplates).catch(() => {})
  }, [])

  const handleGenerate = async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await generateResume(
        resumeId,
        selectedTemplate,
        customData ?? undefined,
      )
      setResult(data)
      setHtmlContent(data.html_content)
      // Populate edit form from enhanced_data
      const ed = data.enhanced_data as Record<string, unknown>
      const populatedData = {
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
      setEditData(populatedData)
      // Auto-score the generated resume
      try {
        const sr = await scoreResume(populatedData as unknown as Record<string, unknown>)
        setScoreResult(sr)
        const g = sr.grade.toUpperCase()
        setExportUnlocked(g === 'A+' || g === 'A')
      } catch {
        // Scoring failure shouldn't block the user
        setExportUnlocked(true)
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Generation failed. Please try again.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const handleRescore = async () => {
    setScoring(true)
    setError(null)
    try {
      const sr = await scoreResume(editData as unknown as Record<string, unknown>)
      setScoreResult(sr)
      const g = sr.grade.toUpperCase()
      setExportUnlocked(g === 'A+' || g === 'A')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Scoring failed.'
      setError(message)
    } finally {
      setScoring(false)
    }
  }

  const handleReRender = async () => {
    setReRendering(true)
    try {
      const html = await renderResume(selectedTemplate, editData as unknown as Record<string, unknown>)
      setHtmlContent(html)
      setEditing(false)
    } catch {
      setError('Re-render failed.')
    } finally {
      setReRendering(false)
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

  const updateField = (field: keyof ResumeData, value: string) => {
    setEditData({ ...editData, [field]: value })
  }

  const addSkill = () => {
    const s = newSkill.trim()
    if (s && !editData.skills.includes(s)) {
      setEditData({ ...editData, skills: [...editData.skills, s] })
      setNewSkill('')
    }
  }

  const removeSkill = (idx: number) => {
    setEditData({ ...editData, skills: editData.skills.filter((_, i) => i !== idx) })
  }

  const addCert = () => {
    const c = newCert.trim()
    if (c) {
      setEditData({ ...editData, certifications: [...editData.certifications, c] })
      setNewCert('')
    }
  }

  const removeCert = (idx: number) => {
    setEditData({ ...editData, certifications: editData.certifications.filter((_, i) => i !== idx) })
  }

  const addLang = () => {
    const l = newLang.trim()
    if (l) {
      setEditData({ ...editData, languages: [...editData.languages, l] })
      setNewLang('')
    }
  }

  const removeLang = (idx: number) => {
    setEditData({ ...editData, languages: editData.languages.filter((_, i) => i !== idx) })
  }

  const updateExp = (idx: number, field: string, value: string) => {
    const exps = editData.experience.map((e, i) =>
      i === idx ? { ...e, [field]: value } : e,
    )
    setEditData({ ...editData, experience: exps })
  }

  const addExp = () => {
    setEditData({
      ...editData,
      experience: [
        { title: '', company: '', start_year: '', end_year: '', description: '' },
        ...editData.experience,
      ],
    })
  }

  const removeExp = (idx: number) => {
    setEditData({ ...editData, experience: editData.experience.filter((_, i) => i !== idx) })
  }

  const updateEdu = (idx: number, field: string, value: string) => {
    const edus = editData.education.map((e, i) =>
      i === idx ? { ...e, [field]: value } : e,
    )
    setEditData({ ...editData, education: edus })
  }

  const addEdu = () => {
    setEditData({
      ...editData,
      education: [
        { degree: '', field: '', institution: '', year: '' },
        ...editData.education,
      ],
    })
  }

  const removeEdu = (idx: number) => {
    setEditData({ ...editData, education: editData.education.filter((_, i) => i !== idx) })
  }

  if (loading) {
    return <LoadingSpinner message="Generating improved resume with AI..." />
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/analysis" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Generate Resume</h1>
      </div>

      {/* Template selector - before generation */}
      {!result && (
        <div className="space-y-6">
          <div>
            <h2 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wider">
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
                  <div
                    className="w-full h-2 rounded-full mb-3"
                    style={{ backgroundColor: tmpl.color }}
                  />
                  <h3 className="font-semibold text-gray-900 text-sm">{tmpl.name}</h3>
                  <p className="text-xs text-gray-500 mt-1">{tmpl.description}</p>
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleGenerate}
            className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-6 rounded-xl transition-colors"
          >
            <Sparkles className="w-5 h-5" />
            Generate with AI
          </button>
        </div>
      )}

      {/* Result with edit capability */}
      {result && (
        <div className="space-y-4">
          {/* Score Card */}
          {scoreResult && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <div className="flex items-start gap-5">
                <ScoreCard score={scoreResult.overall_score} grade={scoreResult.grade} />
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 mb-1">Resume Quality Check</h3>
                  <p className="text-sm text-gray-600 mb-2">{scoreResult.summary}</p>
                  {exportUnlocked ? (
                    <div className="inline-flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 text-xs font-medium px-2.5 py-1 rounded-lg">
                      <Shield className="w-3.5 h-3.5" />
                      Export Ready — Grade {scoreResult.grade}
                    </div>
                  ) : (
                    <div className="inline-flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 text-xs font-medium px-2.5 py-1 rounded-lg">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Grade A or A+ required to export — edit & re-score below
                    </div>
                  )}
                </div>
                <button
                  onClick={handleRescore}
                  disabled={scoring}
                  className="flex items-center gap-1.5 bg-primary-100 text-primary-700 px-3 py-1.5 rounded-lg text-xs font-medium hover:bg-primary-200 disabled:opacity-50 flex-shrink-0"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${scoring ? 'animate-spin' : ''}`} />
                  {scoring ? 'Scoring...' : 'Re-Score'}
                </button>
              </div>
              {/* Issues */}
              {scoreResult.issues.length > 0 && !exportUnlocked && (
                <div className="mt-3 space-y-1.5">
                  {scoreResult.issues.slice(0, 5).map((issue, i) => {
                    const colors: Record<string, string> = {
                      critical: 'text-red-600',
                      high: 'text-orange-600',
                      medium: 'text-yellow-600',
                      low: 'text-blue-600',
                    }
                    const icons: Record<string, typeof AlertCircle> = {
                      critical: AlertCircle,
                      high: AlertTriangle,
                      medium: Info,
                      low: Info,
                    }
                    const Icon = icons[issue.priority] || Info
                    return (
                      <div key={i} className="flex items-start gap-2 text-xs text-gray-600">
                        <Icon className={`w-3.5 h-3.5 flex-shrink-0 mt-0.5 ${colors[issue.priority] || 'text-gray-400'}`} />
                        <span><strong>{issue.title}:</strong> {issue.action}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between flex-wrap gap-3">
            <p className="text-sm text-gray-500">Your improved resume is ready!</p>
            <div className="flex gap-3">
              <button
                onClick={() => setEditing(!editing)}
                className={`flex items-center gap-2 border font-medium py-2 px-4 rounded-lg text-sm transition-colors ${
                  editing
                    ? 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
                    : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-700'
                }`}
              >
                {editing ? <X className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
                {editing ? 'Cancel Editing' : 'Edit Content'}
              </button>
              <button
                onClick={() => {
                  setResult(null)
                  setEditing(false)
                  setScoreResult(null)
                }}
                className="text-sm text-gray-600 hover:text-gray-900 font-medium py-2 px-4 border border-gray-200 rounded-lg"
              >
                Try another template
              </button>
              {exportUnlocked ? (
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors"
                >
                  <Download className="w-4 h-4" />
                  Print / Save as PDF
                </button>
              ) : (
                <button
                  disabled
                  className="flex items-center gap-2 bg-gray-300 text-gray-500 font-medium py-2 px-4 rounded-lg text-sm cursor-not-allowed"
                  title="Achieve grade A or A+ to unlock export"
                >
                  <Download className="w-4 h-4" />
                  Export Locked
                </button>
              )}
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
              {error}
            </div>
          )}

          <div className={`grid gap-6 ${editing ? 'grid-cols-1 xl:grid-cols-2' : 'grid-cols-1'}`}>
            {/* Edit panel */}
            {editing && (
              <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-5 max-h-[80vh] overflow-y-auto">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-gray-900">Edit Resume Content</h2>
                  <button
                    onClick={handleReRender}
                    disabled={reRendering}
                    className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors disabled:opacity-50"
                  >
                    <RefreshCw className={`w-4 h-4 ${reRendering ? 'animate-spin' : ''}`} />
                    {reRendering ? 'Updating...' : 'Update Preview'}
                  </button>
                </div>

                {/* Contact */}
                <div className="space-y-3">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Contact</h3>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Full Name</label>
                      <input value={editData.name} onChange={(e) => updateField('name', e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-300 outline-none" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Title / Subtitle</label>
                      <input value={editData.subtitle} onChange={(e) => updateField('subtitle', e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-300 outline-none" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Email</label>
                      <input value={editData.email} onChange={(e) => updateField('email', e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-300 outline-none" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Phone</label>
                      <input value={editData.phone} onChange={(e) => updateField('phone', e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-300 outline-none" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Location</label>
                      <input value={editData.location} onChange={(e) => updateField('location', e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-300 outline-none" />
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">LinkedIn</label>
                      <input value={editData.linkedin} onChange={(e) => updateField('linkedin', e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-300 outline-none" />
                    </div>
                    <div className="col-span-2">
                      <label className="text-xs text-gray-500 mb-1 block">Website</label>
                      <input value={editData.website} onChange={(e) => updateField('website', e.target.value)} className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-300 outline-none" />
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Summary</h3>
                  <textarea value={editData.summary} onChange={(e) => updateField('summary', e.target.value)} rows={3} className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-300 outline-none" />
                </div>

                {/* Skills */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Skills</h3>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {editData.skills.map((s, i) => (
                      <span key={i} className="bg-primary-50 text-primary-700 text-xs px-2.5 py-1 rounded-md font-medium flex items-center gap-1">
                        {s}
                        <button onClick={() => removeSkill(i)} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addSkill()} placeholder="Add skill..." className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm outline-none" />
                    <button onClick={addSkill} className="bg-primary-100 text-primary-700 px-3 rounded-lg hover:bg-primary-200"><Plus className="w-4 h-4" /></button>
                  </div>
                </div>

                {/* Experience */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Experience</h3>
                    <button onClick={addExp} className="flex items-center gap-1 text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded font-medium hover:bg-primary-200">
                      <Plus className="w-3 h-3" /> Add
                    </button>
                  </div>
                  <div className="space-y-3">
                    {editData.experience.map((exp, i) => (
                      <div key={i} className="border border-gray-200 rounded-lg p-3 space-y-2 relative">
                        <button onClick={() => removeExp(i)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                        <div className="grid grid-cols-2 gap-2">
                          <input value={exp.title} onChange={(e) => updateExp(i, 'title', e.target.value)} placeholder="Job Title" className="border border-gray-300 rounded px-2 py-1 text-sm outline-none" />
                          <input value={exp.company} onChange={(e) => updateExp(i, 'company', e.target.value)} placeholder="Company" className="border border-gray-300 rounded px-2 py-1 text-sm outline-none" />
                          <input value={exp.start_year} onChange={(e) => updateExp(i, 'start_year', e.target.value)} placeholder="Start Year" className="border border-gray-300 rounded px-2 py-1 text-sm outline-none" />
                          <input value={exp.end_year} onChange={(e) => updateExp(i, 'end_year', e.target.value)} placeholder="End Year" className="border border-gray-300 rounded px-2 py-1 text-sm outline-none" />
                        </div>
                        <textarea value={exp.description} onChange={(e) => updateExp(i, 'description', e.target.value)} placeholder="Description (use - for bullet points)" rows={3} className="w-full border border-gray-300 rounded px-2 py-1 text-sm outline-none" />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Education */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Education</h3>
                    <button onClick={addEdu} className="flex items-center gap-1 text-xs bg-primary-100 text-primary-700 px-2 py-1 rounded font-medium hover:bg-primary-200">
                      <Plus className="w-3 h-3" /> Add
                    </button>
                  </div>
                  <div className="space-y-3">
                    {editData.education.map((edu, i) => (
                      <div key={i} className="border border-gray-200 rounded-lg p-3 relative">
                        <button onClick={() => removeEdu(i)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500"><Trash2 className="w-3.5 h-3.5" /></button>
                        <div className="grid grid-cols-2 gap-2">
                          <input value={edu.degree} onChange={(e) => updateEdu(i, 'degree', e.target.value)} placeholder="Degree" className="border border-gray-300 rounded px-2 py-1 text-sm outline-none" />
                          <input value={edu.field} onChange={(e) => updateEdu(i, 'field', e.target.value)} placeholder="Field of Study" className="border border-gray-300 rounded px-2 py-1 text-sm outline-none" />
                          <input value={edu.institution} onChange={(e) => updateEdu(i, 'institution', e.target.value)} placeholder="Institution" className="border border-gray-300 rounded px-2 py-1 text-sm outline-none" />
                          <input value={edu.year} onChange={(e) => updateEdu(i, 'year', e.target.value)} placeholder="Year" className="border border-gray-300 rounded px-2 py-1 text-sm outline-none" />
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
                        <button onClick={() => removeCert(i)} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input value={newCert} onChange={(e) => setNewCert(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addCert()} placeholder="Add certification..." className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm outline-none" />
                    <button onClick={addCert} className="bg-amber-100 text-amber-700 px-3 rounded-lg hover:bg-amber-200"><Plus className="w-4 h-4" /></button>
                  </div>
                </div>

                {/* Languages */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Languages</h3>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {editData.languages.map((l, i) => (
                      <span key={i} className="bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-md font-medium flex items-center gap-1">
                        {l}
                        <button onClick={() => removeLang(i)} className="hover:text-red-500"><X className="w-3 h-3" /></button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input value={newLang} onChange={(e) => setNewLang(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addLang()} placeholder="Add language..." className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm outline-none" />
                    <button onClick={addLang} className="bg-blue-100 text-blue-700 px-3 rounded-lg hover:bg-blue-200"><Plus className="w-4 h-4" /></button>
                  </div>
                </div>
              </div>
            )}

            {/* Preview */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
              <iframe
                srcDoc={htmlContent}
                className="w-full border-0"
                style={{ height: '80vh' }}
                title="Resume Preview"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
