import { useState, useEffect } from 'react'
import {
  Search,
  Briefcase,
  Target,
  Lightbulb,
  BookOpen,
  Shield,
  Code2,
  ChevronDown,
  ChevronUp,
  Clock,
  Star,
  AlertTriangle,
  FileText,
  ArrowRight,
  DollarSign,
  GraduationCap,
  MessageSquare,
  Plus,
  Trash2,
  Sparkles,
} from 'lucide-react'
import LoadingSpinner from '../components/LoadingSpinner'
import { analyzeJD, buildResumeForJD, renderResume, getTemplates } from '../api/client'
import type { JDAdvisorResponse, BuildForJDRequest, Education, Experience, Template } from '../api/types'

// ── Collapsible Section ─────────────────────────────────────────────────

function Section({
  title,
  icon: Icon,
  color,
  defaultOpen = true,
  children,
}: {
  title: string
  icon: React.ElementType
  color: string
  defaultOpen?: boolean
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Icon className={`w-5 h-5 ${color}`} />
          <h3 className="font-semibold text-gray-900">{title}</h3>
        </div>
        {open ? (
          <ChevronUp className="w-4 h-4 text-gray-400" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-400" />
        )}
      </button>
      {open && <div className="px-5 pb-5 pt-0">{children}</div>}
    </div>
  )
}

// ── Skill Badge ─────────────────────────────────────────────────────────

function SkillBadge({ skill, variant }: { skill: string; variant: 'green' | 'blue' | 'purple' }) {
  const colors = {
    green: 'bg-green-50 text-green-700 border-green-200',
    blue: 'bg-blue-50 text-blue-700 border-blue-200',
    purple: 'bg-purple-50 text-purple-700 border-purple-200',
  }
  return (
    <span className={`text-xs px-2.5 py-1 rounded-md font-medium border ${colors[variant]}`}>
      {skill}
    </span>
  )
}

// ── Difficulty Badge ────────────────────────────────────────────────────

function DifficultyBadge({ level }: { level: string }) {
  const colors: Record<string, string> = {
    beginner: 'bg-green-100 text-green-700',
    intermediate: 'bg-yellow-100 text-yellow-700',
    advanced: 'bg-red-100 text-red-700',
  }
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${colors[level] || colors.intermediate}`}>
      {level}
    </span>
  )
}

// ── Build Resume Form ───────────────────────────────────────────────────

function BuildResumeForm({
  jobDescription,
  onGenerated,
}: {
  jobDescription: string
  onGenerated: (html: string) => void
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [templates, setTemplates] = useState<Template[]>([])
  const [selectedTemplate, setSelectedTemplate] = useState('modern')
  const [form, setForm] = useState<BuildForJDRequest>({
    job_description: jobDescription,
    name: '',
    email: '',
    phone: '',
    location: '',
    skills: [],
    education: [{ degree: '', field: '', institution: '', year: '' }],
    experience: [{ title: '', company: '', start_year: '', end_year: '', description: '' }],
    certifications: [],
    languages: [],
    extra_info: '',
  })
  const [skillInput, setSkillInput] = useState('')
  const [certInput, setCertInput] = useState('')

  // Load templates on mount
  useEffect(() => {
    getTemplates().then(setTemplates).catch(() => {})
  }, [])

  const addSkill = () => {
    if (skillInput.trim() && !form.skills.includes(skillInput.trim())) {
      setForm({ ...form, skills: [...form.skills, skillInput.trim()] })
      setSkillInput('')
    }
  }

  const removeSkill = (skill: string) => {
    setForm({ ...form, skills: form.skills.filter((s) => s !== skill) })
  }

  const addCert = () => {
    if (certInput.trim() && !form.certifications.includes(certInput.trim())) {
      setForm({ ...form, certifications: [...form.certifications, certInput.trim()] })
      setCertInput('')
    }
  }

  const removeCert = (cert: string) => {
    setForm({ ...form, certifications: form.certifications.filter((c) => c !== cert) })
  }

  const updateEducation = (index: number, field: keyof Education, value: string) => {
    const updated = [...form.education]
    updated[index] = { ...updated[index], [field]: value }
    setForm({ ...form, education: updated })
  }

  const addEducation = () => {
    setForm({
      ...form,
      education: [...form.education, { degree: '', field: '', institution: '', year: '' }],
    })
  }

  const removeEducation = (index: number) => {
    if (form.education.length <= 1) return
    setForm({ ...form, education: form.education.filter((_, i) => i !== index) })
  }

  const updateExperience = (index: number, field: keyof Experience, value: string) => {
    const updated = [...form.experience]
    updated[index] = { ...updated[index], [field]: value }
    setForm({ ...form, experience: updated })
  }

  const addExperience = () => {
    setForm({
      ...form,
      experience: [
        ...form.experience,
        { title: '', company: '', start_year: '', end_year: '', description: '' },
      ],
    })
  }

  const removeExperience = (index: number) => {
    if (form.experience.length <= 1) return
    setForm({ ...form, experience: form.experience.filter((_, i) => i !== index) })
  }

  const handleGenerate = async () => {
    if (!form.name.trim()) {
      setError('Please enter your name at minimum.')
      return
    }
    setLoading(true)
    setError(null)
    try {
      const result = await buildResumeForJD(form)
      const html = await renderResume(selectedTemplate, result.enhanced_data)
      onGenerated(html)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Generation failed. Please try again.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <LoadingSpinner message="Generating your tailored resume..." />
  }

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-primary-50 to-purple-50 border border-primary-200 rounded-xl p-5">
        <h3 className="font-semibold text-primary-900 mb-1">
          Tell us about yourself
        </h3>
        <p className="text-sm text-primary-700">
          Fill in what you can — AI will enhance everything and tailor it to the job. Even minimal info works.
        </p>
      </div>

      {/* Basic Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <h4 className="font-medium text-gray-900">Basic Information</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Full Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          />
          <input
            type="email"
            placeholder="Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          />
          <input
            type="tel"
            placeholder="Phone"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          />
          <input
            type="text"
            placeholder="Location (City, State)"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className="border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          />
        </div>
      </div>

      {/* Skills */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
        <h4 className="font-medium text-gray-900">Skills</h4>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Add a skill..."
            value={skillInput}
            onChange={(e) => setSkillInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
            className="flex-1 border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          />
          <button
            onClick={addSkill}
            className="px-3 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        {form.skills.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {form.skills.map((skill) => (
              <span
                key={skill}
                className="bg-primary-50 text-primary-700 text-xs px-2.5 py-1 rounded-md font-medium flex items-center gap-1"
              >
                {skill}
                <button onClick={() => removeSkill(skill)} className="hover:text-red-500">
                  &times;
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Experience */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-gray-900">Experience</h4>
          <button onClick={addExperience} className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1">
            <Plus className="w-3 h-3" /> Add
          </button>
        </div>
        {form.experience.map((exp, i) => (
          <div key={i} className="border border-gray-100 rounded-lg p-3 space-y-2 relative">
            {form.experience.length > 1 && (
              <button
                onClick={() => removeExperience(i)}
                className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                placeholder="Job Title"
                value={exp.title}
                onChange={(e) => updateExperience(i, 'title', e.target.value)}
                className="border border-gray-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                placeholder="Company"
                value={exp.company}
                onChange={(e) => updateExperience(i, 'company', e.target.value)}
                className="border border-gray-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                placeholder="Start Year"
                value={exp.start_year}
                onChange={(e) => updateExperience(i, 'start_year', e.target.value)}
                className="border border-gray-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                placeholder="End Year (or Present)"
                value={exp.end_year}
                onChange={(e) => updateExperience(i, 'end_year', e.target.value)}
                className="border border-gray-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              />
            </div>
            <textarea
              placeholder="Brief description of responsibilities (AI will enhance this)"
              value={exp.description}
              onChange={(e) => updateExperience(i, 'description', e.target.value)}
              rows={2}
              className="w-full border border-gray-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none resize-y"
            />
          </div>
        ))}
      </div>

      {/* Education */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="font-medium text-gray-900">Education</h4>
          <button onClick={addEducation} className="text-xs text-primary-600 hover:text-primary-700 flex items-center gap-1">
            <Plus className="w-3 h-3" /> Add
          </button>
        </div>
        {form.education.map((edu, i) => (
          <div key={i} className="border border-gray-100 rounded-lg p-3 space-y-2 relative">
            {form.education.length > 1 && (
              <button
                onClick={() => removeEducation(i)}
                className="absolute top-2 right-2 text-gray-400 hover:text-red-500"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                placeholder="Degree (e.g. B.Tech, BCA)"
                value={edu.degree}
                onChange={(e) => updateEducation(i, 'degree', e.target.value)}
                className="border border-gray-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                placeholder="Field (e.g. Computer Science)"
                value={edu.field}
                onChange={(e) => updateEducation(i, 'field', e.target.value)}
                className="border border-gray-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                placeholder="Institution"
                value={edu.institution}
                onChange={(e) => updateEducation(i, 'institution', e.target.value)}
                className="border border-gray-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              />
              <input
                placeholder="Year"
                value={edu.year}
                onChange={(e) => updateEducation(i, 'year', e.target.value)}
                className="border border-gray-200 rounded-lg p-2 text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Certifications */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
        <h4 className="font-medium text-gray-900">Certifications</h4>
        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Add a certification..."
            value={certInput}
            onChange={(e) => setCertInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCert())}
            className="flex-1 border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
          />
          <button
            onClick={addCert}
            className="px-3 py-2 bg-primary-600 text-white rounded-lg text-sm hover:bg-primary-700"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
        {form.certifications.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {form.certifications.map((cert) => (
              <span
                key={cert}
                className="bg-amber-50 text-amber-700 text-xs px-2.5 py-1 rounded-md font-medium flex items-center gap-1"
              >
                {cert}
                <button onClick={() => removeCert(cert)} className="hover:text-red-500">
                  &times;
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Extra Info */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
        <h4 className="font-medium text-gray-900">Anything else?</h4>
        <textarea
          placeholder="Add any extra info — projects, achievements, volunteer work, languages spoken, etc. AI will weave it into your resume."
          value={form.extra_info}
          onChange={(e) => setForm({ ...form, extra_info: e.target.value })}
          rows={3}
          className="w-full border border-gray-300 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none resize-y"
        />
      </div>

      {/* Template Selection */}
      {templates.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5 space-y-3">
          <h4 className="font-medium text-gray-900">Choose a Template</h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {templates.map((t) => (
              <button
                key={t.id}
                onClick={() => setSelectedTemplate(t.id)}
                className={`p-3 rounded-lg border-2 text-left transition-colors ${
                  selectedTemplate === t.id
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className={`w-4 h-4 rounded-full mb-2`} style={{ backgroundColor: t.color }} />
                <p className="text-sm font-medium text-gray-900">{t.name}</p>
                <p className="text-xs text-gray-500">{t.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
          {error}
        </div>
      )}

      <button
        onClick={handleGenerate}
        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 text-white font-medium py-3 px-6 rounded-xl text-sm transition-colors"
      >
        <Sparkles className="w-4 h-4" />
        Generate Tailored Resume
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  )
}

// ── Resume Preview ──────────────────────────────────────────────────────

function ResumePreview({ html, onBack }: { html: string; onBack: () => void }) {
  const handleDownload = () => {
    const printWindow = window.open('', '_blank')
    if (printWindow) {
      printWindow.document.write(html)
      printWindow.document.close()
      printWindow.print()
    } else {
      alert('Popup blocked — please allow popups for this site to print/save your resume.')
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          &larr; Back to advisor
        </button>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-2 px-4 rounded-lg text-sm transition-colors"
        >
          <FileText className="w-4 h-4" />
          Print / Save as PDF
        </button>
      </div>
      <div
        className="bg-white rounded-xl border border-gray-200 p-1 shadow-lg"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}

// ── Main JD Advisor Page ────────────────────────────────────────────────

type Step = 'input' | 'analysis' | 'build' | 'preview'

export default function JDAdvisorPage() {
  const [step, setStep] = useState<Step>('input')
  const [jobDescription, setJobDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<JDAdvisorResponse | null>(null)
  const [resumeHtml, setResumeHtml] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) return
    setLoading(true)
    setError(null)
    try {
      const data = await analyzeJD(jobDescription)
      setResult(data)
      setStep('analysis')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Analysis failed. Please try again.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const handleResumeGenerated = (html: string) => {
    setResumeHtml(html)
    setStep('preview')
  }

  if (loading) {
    return <LoadingSpinner message="Analyzing job description..." />
  }

  // ── Step: Preview Generated Resume ──────────────────────────────────
  if (step === 'preview' && resumeHtml) {
    return (
      <div className="max-w-4xl mx-auto">
        <ResumePreview html={resumeHtml} onBack={() => setStep('analysis')} />
      </div>
    )
  }

  // ── Step: Build Resume Form ─────────────────────────────────────────
  if (step === 'build') {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => setStep('analysis')}
            className="text-gray-400 hover:text-gray-600 text-sm"
          >
            &larr; Back
          </button>
          <h1 className="text-2xl font-bold text-gray-900">Build Your Tailored Resume</h1>
        </div>
        <BuildResumeForm jobDescription={jobDescription} onGenerated={handleResumeGenerated} />
      </div>
    )
  }

  // ── Step: Analysis Results ──────────────────────────────────────────
  if (step === 'analysis' && result) {
    return (
      <div className="max-w-4xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{result.job_title}</h1>
            <p className="text-sm text-gray-500">
              {result.company} &middot; {result.seniority_level}
            </p>
          </div>
          <button
            onClick={() => setStep('build')}
            className="flex items-center gap-2 bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 text-white font-medium py-2.5 px-5 rounded-xl text-sm transition-colors"
          >
            <FileText className="w-4 h-4" />
            Create Resume for This Job
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Job Summary */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-5">
          <p className="text-sm text-blue-900">{result.job_summary}</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <Briefcase className="w-5 h-5 text-primary-500 mx-auto mb-1" />
            <p className="text-xs text-gray-500">Experience</p>
            <p className="text-sm font-semibold text-gray-900">{result.experience_required.years}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <GraduationCap className="w-5 h-5 text-primary-500 mx-auto mb-1" />
            <p className="text-xs text-gray-500">Education</p>
            <p className="text-sm font-semibold text-gray-900">{result.education_required.degree || 'Not specified'}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <DollarSign className="w-5 h-5 text-green-500 mx-auto mb-1" />
            <p className="text-xs text-gray-500">Est. Salary</p>
            <p className="text-sm font-semibold text-gray-900">{result.salary_range_estimate || 'N/A'}</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-200 p-4 text-center">
            <Target className="w-5 h-5 text-purple-500 mx-auto mb-1" />
            <p className="text-xs text-gray-500">Level</p>
            <p className="text-sm font-semibold text-gray-900">{result.seniority_level}</p>
          </div>
        </div>

        {/* Must-have Skills */}
        <Section title="Must-Have Skills" icon={Star} color="text-green-600">
          <div className="flex flex-wrap gap-2">
            {result.must_have_skills.map((skill) => (
              <SkillBadge key={skill} skill={skill} variant="green" />
            ))}
          </div>
        </Section>

        {/* Nice-to-have Skills */}
        <Section title="Nice-to-Have Skills" icon={Lightbulb} color="text-blue-600" defaultOpen={false}>
          <div className="flex flex-wrap gap-2">
            {result.nice_to_have_skills.map((skill) => (
              <SkillBadge key={skill} skill={skill} variant="blue" />
            ))}
          </div>
        </Section>

        {/* ATS Keywords */}
        <Section title="ATS Keywords (use these exact phrases)" icon={Search} color="text-purple-600">
          <div className="flex flex-wrap gap-2">
            {result.ats_keywords.map((kw) => (
              <SkillBadge key={kw} skill={kw} variant="purple" />
            ))}
          </div>
          <p className="text-xs text-gray-500 mt-3">
            Include these keywords naturally in your resume — ATS systems scan for exact matches.
          </p>
        </Section>

        {/* Resume Tips */}
        <Section title="Resume Tips for This Job" icon={Lightbulb} color="text-amber-600">
          <div className="space-y-2">
            {result.resume_tips.map((tip, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="font-bold text-amber-500 mt-0.5 shrink-0">{i + 1}.</span>
                <span>{tip}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Resume Sections Guide */}
        <Section title="How to Structure Your Resume" icon={BookOpen} color="text-indigo-600">
          <div className="space-y-4">
            {result.sections_to_include.map((section, i) => (
              <div key={i} className="bg-gray-50 rounded-lg p-4">
                <h4 className="font-medium text-gray-900 text-sm mb-1">{section.section}</h4>
                <p className="text-sm text-gray-600">{section.guidance}</p>
              </div>
            ))}
          </div>
        </Section>

        {/* Project Ideas */}
        <Section title="Project Ideas to Stand Out" icon={Code2} color="text-emerald-600">
          <div className="space-y-4">
            {result.project_ideas.map((project, i) => (
              <div key={i} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <h4 className="font-medium text-gray-900 text-sm">{project.title}</h4>
                  <DifficultyBadge level={project.difficulty} />
                  {project.estimated_time && (
                    <span className="text-xs text-gray-400 flex items-center gap-0.5">
                      <Clock className="w-3 h-3" />
                      {project.estimated_time}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600 mb-2">{project.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {project.skills_demonstrated.map((skill) => (
                    <span
                      key={skill}
                      className="bg-emerald-50 text-emerald-700 text-xs px-2 py-0.5 rounded font-medium"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Section>

        {/* Red Flags */}
        <Section title="Red Flags to Avoid" icon={AlertTriangle} color="text-red-600" defaultOpen={false}>
          <div className="space-y-2">
            {result.red_flags_to_avoid.map((flag, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-red-700">
                <Shield className="w-4 h-4 mt-0.5 shrink-0 text-red-400" />
                <span>{flag}</span>
              </div>
            ))}
          </div>
        </Section>

        {/* Interview Topics */}
        <Section title="Prepare for These Interview Topics" icon={MessageSquare} color="text-sky-600" defaultOpen={false}>
          <div className="flex flex-wrap gap-2">
            {result.interview_topics.map((topic) => (
              <span
                key={topic}
                className="bg-sky-50 text-sky-700 text-xs px-2.5 py-1.5 rounded-md font-medium border border-sky-200"
              >
                {topic}
              </span>
            ))}
          </div>
        </Section>

        {/* Bottom CTA */}
        <div className="bg-gradient-to-r from-primary-600 to-purple-600 rounded-xl p-6 text-center">
          <h3 className="text-white font-bold text-lg mb-2">
            Ready to create your tailored resume?
          </h3>
          <p className="text-primary-100 text-sm mb-4">
            AI will generate a resume optimized to get shortlisted for this exact job
          </p>
          <button
            onClick={() => setStep('build')}
            className="bg-white text-primary-700 font-medium py-2.5 px-6 rounded-xl text-sm hover:bg-primary-50 transition-colors inline-flex items-center gap-2"
          >
            <FileText className="w-4 h-4" />
            Create My Resume
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Try another */}
        <button
          onClick={() => {
            setResult(null)
            setJobDescription('')
            setStep('input')
          }}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          Try another job description
        </button>
      </div>
    )
  }

  // ── Step: Input JD ──────────────────────────────────────────────────
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="text-center mb-4">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">JD Advisor</h1>
        <p className="text-gray-500 text-sm">
          Paste a job description and get AI-powered career guidance, resume tips, and project ideas
        </p>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Paste the job description
        </label>
        <textarea
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
          rows={12}
          className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none resize-y"
          placeholder="Paste the full job description here — the more detail, the better the advice..."
        />
        {error && <p className="mt-2 text-red-600 text-sm">{error}</p>}
        <button
          onClick={handleAnalyze}
          disabled={!jobDescription.trim()}
          className="mt-4 flex items-center gap-2 bg-gradient-to-r from-primary-600 to-purple-600 hover:from-primary-700 hover:to-purple-700 text-white font-medium py-2.5 px-6 rounded-xl text-sm transition-colors disabled:opacity-50"
        >
          <Search className="w-4 h-4" />
          Analyze Job Description
        </button>
      </div>

      {/* What you'll get */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: Target, label: 'Skills Breakdown', desc: 'Must-have vs nice-to-have' },
          { icon: BookOpen, label: 'Resume Guide', desc: 'Section-by-section advice' },
          { icon: Code2, label: 'Project Ideas', desc: 'Build what impresses' },
          { icon: FileText, label: 'Auto Resume', desc: 'One-click generation' },
        ].map(({ icon: Icon, label, desc }) => (
          <div key={label} className="bg-white border border-gray-200 rounded-xl p-4 text-center">
            <Icon className="w-6 h-6 text-primary-500 mx-auto mb-2" />
            <h3 className="font-semibold text-gray-900 text-xs">{label}</h3>
            <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
