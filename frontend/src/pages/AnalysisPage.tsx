import { useState, useCallback } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  GitCompare,
  Sparkles,
  User,
  Mail,
  Phone,
  CheckCircle2,
  GraduationCap,
  Briefcase,
  Award,
  Pencil,
  Plus,
  Trash2,
  X,
  Save,
  Loader2,
  ArrowRight,
} from 'lucide-react'
import ScoreCard from '../components/ScoreCard'
import TipsList from '../components/TipsList'
import { updateAnalysis } from '../api/client'
import type { AnalysisResponse, Education, Experience, Issue } from '../api/types'

interface Props {
  analysis: AnalysisResponse
  onEditedData: (data: Record<string, unknown>) => void
  onUpdateAnalysis: (data: AnalysisResponse) => void
}

export default function AnalysisPage({ analysis, onEditedData, onUpdateAnalysis }: Props) {
  const navigate = useNavigate()
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)

  // Track active fix issue for inline tips
  const [activeFix, setActiveFix] = useState<Issue | null>(null)
  const [activeFixSection, setActiveFixSection] = useState<string | null>(null)

  // Editable state
  const [name, setName] = useState(analysis.candidate_name || '')
  const [email, setEmail] = useState(analysis.email || '')
  const [phone, setPhone] = useState(analysis.phone || '')
  const [skills, setSkills] = useState<string[]>([...analysis.skills])
  const [newSkill, setNewSkill] = useState('')
  const [experience, setExperience] = useState<Experience[]>(
    analysis.experience.map((e) => ({ ...e })),
  )
  const [education, setEducation] = useState<Education[]>(
    analysis.education.map((e) => ({ ...e })),
  )
  const [certifications, setCertifications] = useState<string[]>([...analysis.certifications])
  const [newCert, setNewCert] = useState('')
  const [summary, setSummary] = useState(analysis.summary || '')

  const addSkill = () => {
    const s = newSkill.trim()
    if (s && !skills.includes(s)) {
      setSkills([...skills, s])
      setNewSkill('')
    }
  }

  const removeSkill = (idx: number) => setSkills(skills.filter((_, i) => i !== idx))

  const addCert = () => {
    const c = newCert.trim()
    if (c && !certifications.includes(c)) {
      setCertifications([...certifications, c])
      setNewCert('')
    }
  }

  const removeCert = (idx: number) => setCertifications(certifications.filter((_, i) => i !== idx))

  const updateExp = (idx: number, field: keyof Experience, value: string) => {
    setExperience(experience.map((e, i) => (i === idx ? { ...e, [field]: value } : e)))
  }

  const addExp = () => {
    setExperience([
      { title: '', company: '', start_year: '', end_year: '', description: '' },
      ...experience,
    ])
  }

  const removeExp = (idx: number) => setExperience(experience.filter((_, i) => i !== idx))

  const updateEdu = (idx: number, field: keyof Education, value: string) => {
    setEducation(education.map((e, i) => (i === idx ? { ...e, [field]: value } : e)))
  }

  const addEdu = () => {
    setEducation([{ degree: '', field: '', institution: '', year: '' }, ...education])
  }

  const removeEdu = (idx: number) => setEducation(education.filter((_, i) => i !== idx))

  const getEditedData = () => ({
    candidate_name: name,
    email,
    phone,
    skills,
    experience,
    education,
    certifications,
    summary,
  })

  const handleSave = async () => {
    setSaving(true)
    setSaveSuccess(false)
    try {
      const updated = await updateAnalysis(analysis.id, getEditedData())
      onUpdateAnalysis(updated)
      setSaveSuccess(true)
      setEditing(false)
      setTimeout(() => setSaveSuccess(false), 3000)
    } catch {
      alert('Failed to save changes. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  const handleGenerateWithEdits = () => {
    onEditedData(getEditedData())
    navigate('/generate')
  }

  const handleCancelEditing = () => {
    // Reset to current analysis values
    setName(analysis.candidate_name || '')
    setEmail(analysis.email || '')
    setPhone(analysis.phone || '')
    setSkills([...analysis.skills])
    setExperience(analysis.experience.map((e) => ({ ...e })))
    setEducation(analysis.education.map((e) => ({ ...e })))
    setCertifications([...analysis.certifications])
    setSummary(analysis.summary || '')
    setEditing(false)
    setActiveFix(null)
    setActiveFixSection(null)
  }

  const getFixSectionId = (issue: Issue): string => {
    // Use title primarily for section detection — description/action often
    // contain words like "experience" even when the issue is about summary.
    const title = issue.title.toLowerCase()
    const full = `${issue.title} ${issue.description} ${issue.action}`.toLowerCase()

    // Check summary/objective first — these keywords in the title are a strong signal
    if (/summary|objective|profile/.test(title)) {
      return 'section-summary'
    } else if (/contact|email|phone|name/.test(full)) {
      return 'section-contact'
    } else if (/certif/.test(full)) {
      return 'section-certifications'
    } else if (/skill/.test(title)) {
      return 'section-skills'
    } else if (/education|degree|university|college/.test(full)) {
      return 'section-education'
    } else if (/experience|achievement|quantif|bullet|impact|accomplish/.test(full)) {
      return 'section-experience'
    }
    return 'section-summary'
  }

  const handleFix = useCallback((issue: Issue) => {
    setEditing(true)
    const targetId = getFixSectionId(issue)
    setActiveFix(issue)
    setActiveFixSection(targetId)

    setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 100)
  }, [])

  const dismissFix = () => {
    setActiveFix(null)
    setActiveFixSection(null)
  }

  // Inline fix tip banner shown at the relevant section
  const FixTip = ({ sectionId }: { sectionId: string }) => {
    if (!activeFix || activeFixSection !== sectionId) return null
    return (
      <div className="mb-3 bg-amber-50 border border-amber-300 rounded-lg p-3 animate-pulse-once">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <p className="text-sm font-semibold text-amber-800">{activeFix.title}</p>
            <p className="text-sm text-amber-700 mt-0.5">{activeFix.description}</p>
            {activeFix.action && (
              <div className="mt-2 bg-white border border-amber-200 rounded-md p-2.5">
                <div className="flex items-center gap-1.5 mb-1">
                  <ArrowRight className="w-3.5 h-3.5 text-green-600" />
                  <span className="text-xs font-semibold text-green-700 uppercase">Suggested fix</span>
                </div>
                <p className="text-sm text-gray-700">{activeFix.action}</p>
              </div>
            )}
          </div>
          <button
            onClick={dismissFix}
            className="text-amber-400 hover:text-amber-600 flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    )
  }

  // Highlight ring class for the section being fixed
  const sectionHighlight = (sectionId: string) =>
    activeFixSection === sectionId
      ? 'ring-2 ring-amber-400 ring-offset-2'
      : ''

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Resume Analysis</h1>
          <p className="text-gray-500 text-sm">{analysis.filename}</p>
        </div>
        <div className="flex gap-3 flex-wrap">
          <button
            onClick={() => (editing ? handleCancelEditing() : setEditing(true))}
            className={`flex items-center gap-2 border font-medium py-2 px-4 rounded-lg text-sm transition-colors ${
              editing
                ? 'bg-amber-50 border-amber-300 text-amber-700 hover:bg-amber-100'
                : 'bg-white border-gray-200 hover:bg-gray-50 text-gray-700'
            }`}
          >
            {editing ? <X className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
            {editing ? 'Cancel Editing' : 'Edit & Add Info'}
          </button>
          <Link
            to="/match"
            className="flex items-center gap-2 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-medium py-2 px-4 rounded-lg text-sm transition-colors"
          >
            <GitCompare className="w-4 h-4" />
            Match to Job
          </Link>
          {editing ? (
            <>
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors"
              >
                {saving ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button
                onClick={handleGenerateWithEdits}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors"
              >
                <Sparkles className="w-4 h-4" />
                Save & Generate
              </button>
            </>
          ) : (
            <Link
              to="/generate"
              className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              Generate Improved
            </Link>
          )}
        </div>
      </div>

      {/* Save success toast */}
      {saveSuccess && (
        <div className="bg-green-50 border border-green-300 text-green-700 text-sm rounded-lg px-4 py-3 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          Changes saved successfully!
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column */}
        <div className="space-y-6">
          <ScoreCard score={analysis.overall_score} grade={analysis.grade} />

          {/* Contact Info */}
          <div
            id="section-contact"
            className={`bg-white rounded-xl border border-gray-200 p-5 transition-all ${sectionHighlight('section-contact')}`}
          >
            <FixTip sectionId="section-contact" />
            <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wider">
              Contact
            </h3>
            {editing ? (
              <div className="space-y-3">
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Email</label>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">Phone</label>
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                {analysis.candidate_name && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <User className="w-4 h-4 text-gray-400" />
                    {analysis.candidate_name}
                  </div>
                )}
                {analysis.email && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Mail className="w-4 h-4 text-gray-400" />
                    {analysis.email}
                  </div>
                )}
                {analysis.phone && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Phone className="w-4 h-4 text-gray-400" />
                    {analysis.phone}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Skills */}
          <div
            id="section-skills"
            className={`bg-white rounded-xl border border-gray-200 p-5 transition-all ${sectionHighlight('section-skills')}`}
          >
            <FixTip sectionId="section-skills" />
            <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wider">
              Skills ({skills.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, idx) => (
                <span
                  key={idx}
                  className="bg-primary-50 text-primary-700 text-xs px-2.5 py-1 rounded-md font-medium flex items-center gap-1"
                >
                  {skill}
                  {editing && (
                    <button onClick={() => removeSkill(idx)} className="hover:text-red-500">
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>
            {editing && (
              <div className="flex gap-2 mt-3">
                <input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addSkill()}
                  placeholder="Add a skill..."
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
                />
                <button
                  onClick={addSkill}
                  className="bg-primary-100 text-primary-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-primary-200"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Certifications */}
          <div
            id="section-certifications"
            className={`bg-white rounded-xl border border-gray-200 p-5 transition-all ${sectionHighlight('section-certifications')}`}
          >
            <FixTip sectionId="section-certifications" />
            <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wider">
              <Award className="w-4 h-4 inline mr-1" />
              Certifications
            </h3>
            <div className="flex flex-wrap gap-2">
              {certifications.map((cert, idx) => (
                <span
                  key={idx}
                  className="bg-amber-50 text-amber-700 text-xs px-2.5 py-1 rounded-md font-medium flex items-center gap-1"
                >
                  {cert}
                  {editing && (
                    <button onClick={() => removeCert(idx)} className="hover:text-red-500">
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </span>
              ))}
              {certifications.length === 0 && !editing && (
                <p className="text-xs text-gray-400">None found</p>
              )}
            </div>
            {editing && (
              <div className="flex gap-2 mt-3">
                <input
                  value={newCert}
                  onChange={(e) => setNewCert(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addCert()}
                  placeholder="Add a certification..."
                  className="flex-1 border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
                />
                <button
                  onClick={addCert}
                  className="bg-amber-100 text-amber-700 px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-amber-200"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Right column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Summary */}
          <div
            id="section-summary"
            className={`bg-white rounded-xl border border-gray-200 p-5 transition-all ${sectionHighlight('section-summary')}`}
          >
            <FixTip sectionId="section-summary" />
            <h3 className="font-semibold text-gray-900 mb-2 text-sm uppercase tracking-wider">
              AI Summary
            </h3>
            {editing ? (
              <textarea
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
              />
            ) : (
              <p className="text-gray-600 text-sm leading-relaxed">{analysis.summary}</p>
            )}
          </div>

          {/* Strengths */}
          {analysis.strengths.length > 0 && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-5">
              <h3 className="font-semibold text-green-800 mb-3 text-sm uppercase tracking-wider">
                Strengths
              </h3>
              <div className="space-y-2">
                {analysis.strengths.map((s, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-green-700">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 flex-shrink-0" />
                    {s}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Issues */}
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wider">
              Issues & Improvements
            </h3>
            <TipsList issues={analysis.issues} onFix={handleFix} />
          </div>

          {/* Experience */}
          <div
            id="section-experience"
            className={`bg-white rounded-xl border border-gray-200 p-5 transition-all ${sectionHighlight('section-experience')}`}
          >
            <FixTip sectionId="section-experience" />
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900 text-sm uppercase tracking-wider">
                <Briefcase className="w-4 h-4 inline mr-1" />
                Experience ({experience.length})
              </h3>
              {editing && (
                <button
                  onClick={addExp}
                  className="flex items-center gap-1 text-xs bg-primary-100 text-primary-700 px-3 py-1.5 rounded-lg font-medium hover:bg-primary-200"
                >
                  <Plus className="w-3 h-3" /> Add Experience
                </button>
              )}
            </div>
            <div className="space-y-4">
              {experience.map((exp, i) =>
                editing ? (
                  <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-3 relative">
                    <button
                      onClick={() => removeExp(i)}
                      className="absolute top-3 right-3 text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Job Title</label>
                        <input
                          value={exp.title}
                          onChange={(e) => updateExp(i, 'title', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Company</label>
                        <input
                          value={exp.company}
                          onChange={(e) => updateExp(i, 'company', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Start Year</label>
                        <input
                          value={exp.start_year}
                          onChange={(e) => updateExp(i, 'start_year', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">End Year</label>
                        <input
                          value={exp.end_year}
                          onChange={(e) => updateExp(i, 'end_year', e.target.value)}
                          placeholder="Present"
                          className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs text-gray-500 mb-1 block">Description (use bullet points with - or *)</label>
                      <textarea
                        value={exp.description}
                        onChange={(e) => updateExp(i, 'description', e.target.value)}
                        rows={3}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div key={i} className="border-l-2 border-primary-200 pl-4">
                    <div className="font-medium text-gray-900 text-sm">{exp.title}</div>
                    <div className="text-xs text-gray-500">
                      {exp.company}
                      {exp.start_year && ` | ${exp.start_year} – ${exp.end_year || 'Present'}`}
                    </div>
                    {exp.description && (
                      <p className="text-xs text-gray-600 mt-1 whitespace-pre-line">
                        {exp.description}
                      </p>
                    )}
                  </div>
                ),
              )}
            </div>
          </div>

          {/* Education */}
          <div
            id="section-education"
            className={`bg-white rounded-xl border border-gray-200 p-5 transition-all ${sectionHighlight('section-education')}`}
          >
            <FixTip sectionId="section-education" />
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900 text-sm uppercase tracking-wider">
                <GraduationCap className="w-4 h-4 inline mr-1" />
                Education
              </h3>
              {editing && (
                <button
                  onClick={addEdu}
                  className="flex items-center gap-1 text-xs bg-primary-100 text-primary-700 px-3 py-1.5 rounded-lg font-medium hover:bg-primary-200"
                >
                  <Plus className="w-3 h-3" /> Add Education
                </button>
              )}
            </div>
            <div className="space-y-3">
              {education.map((edu, i) =>
                editing ? (
                  <div key={i} className="border border-gray-200 rounded-lg p-4 space-y-3 relative">
                    <button
                      onClick={() => removeEdu(i)}
                      className="absolute top-3 right-3 text-gray-400 hover:text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Degree</label>
                        <input
                          value={edu.degree}
                          onChange={(e) => updateEdu(i, 'degree', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Field of Study</label>
                        <input
                          value={edu.field}
                          onChange={(e) => updateEdu(i, 'field', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Institution</label>
                        <input
                          value={edu.institution}
                          onChange={(e) => updateEdu(i, 'institution', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-xs text-gray-500 mb-1 block">Year</label>
                        <input
                          value={edu.year}
                          onChange={(e) => updateEdu(i, 'year', e.target.value)}
                          className="w-full border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary-300 focus:border-primary-400 outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ) : (
                  <div key={i}>
                    <div className="font-medium text-gray-900 text-sm">
                      {edu.degree}
                      {edu.field && ` in ${edu.field}`}
                    </div>
                    <div className="text-xs text-gray-500">
                      {edu.institution}
                      {edu.year && ` (${edu.year})`}
                    </div>
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
