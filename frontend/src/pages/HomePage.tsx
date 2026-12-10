import { useState } from 'react'
import { ArrowRight, Sparkles, Target, FileCheck, PenTool, Briefcase } from 'lucide-react'
import { Link } from 'react-router-dom'
import FileUpload from '../components/FileUpload'
import LoadingSpinner from '../components/LoadingSpinner'
import { analyzeResume } from '../api/client'
import type { AnalysisResponse } from '../api/types'

interface Props {
  onAnalysisComplete: (result: AnalysisResponse) => void
}

export default function HomePage({ onAnalysisComplete }: Props) {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleAnalyze = async () => {
    if (!file) return
    setLoading(true)
    setError(null)
    try {
      const result = await analyzeResume(file)
      onAnalysisComplete(result)
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Analysis failed. Please try again.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <LoadingSpinner message="Analyzing your resume..." />
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Hero */}
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          AI Resume Screener
        </h1>
        <p className="text-gray-500">
          Upload your resume and let AI analyze, rate, and improve it
        </p>
      </div>

      {/* Upload — primary action, full width */}
      <div className="bg-white border-2 border-gray-200 rounded-2xl p-8 hover:border-primary-300 transition-colors mb-5">
        <div className="flex flex-col sm:flex-row sm:items-start gap-6">
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">I have a resume</h2>
            <p className="text-sm text-gray-500 mb-5">
              Upload your PDF and let AI analyze, score, and improve it instantly
            </p>
            <FileUpload file={file} onFileSelect={setFile} disabled={loading} />
          </div>
          {file && (
            <div className="sm:pt-10">
              <button
                onClick={handleAnalyze}
                disabled={loading}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-3 px-6 rounded-xl transition-colors disabled:opacity-50 text-sm"
              >
                <Sparkles className="w-4 h-4" />
                Analyze with AI
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Two secondary paths — side by side */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {/* Build from scratch */}
        <Link
          to="/build"
          className="group bg-white border-2 border-gray-200 rounded-2xl p-6 hover:border-purple-300 transition-colors flex flex-col justify-between gap-5"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center mb-3">
              <PenTool className="w-5 h-5 text-purple-600" />
            </div>
            <h2 className="font-semibold text-gray-900 mb-1">No resume yet?</h2>
            <p className="text-sm text-gray-500">
              Build a professional resume from scratch with AI guidance. Just tell us about yourself.
            </p>
          </div>
          <div className="flex items-center gap-2 text-purple-600 font-medium text-sm group-hover:gap-3 transition-all">
            Build from Scratch
            <ArrowRight className="w-4 h-4" />
          </div>
        </Link>

        {/* JD Advisor */}
        <Link
          to="/jd-advisor"
          className="group bg-white border-2 border-gray-200 rounded-2xl p-6 hover:border-emerald-300 transition-colors flex flex-col justify-between gap-5"
        >
          <div>
            <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center mb-3">
              <Briefcase className="w-5 h-5 text-emerald-600" />
            </div>
            <h2 className="font-semibold text-gray-900 mb-1">Have a job posting?</h2>
            <p className="text-sm text-gray-500">
              Paste a job description and get career advice, project ideas, and a tailored resume.
            </p>
          </div>
          <div className="flex items-center gap-2 text-emerald-600 font-medium text-sm group-hover:gap-3 transition-all">
            JD Advisor
            <ArrowRight className="w-4 h-4" />
          </div>
        </Link>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Features */}
      <div className="mt-14 grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          {
            icon: FileCheck,
            title: 'Smart Analysis',
            desc: 'Extract skills, rate, find issues',
          },
          {
            icon: Target,
            title: 'Job Matching',
            desc: 'Compare against any JD',
          },
          {
            icon: Sparkles,
            title: 'Resume Builder',
            desc: 'Generate with pro templates',
          },
          {
            icon: Briefcase,
            title: 'JD Advisor',
            desc: 'Career tips & project ideas',
          },
        ].map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="bg-white border border-gray-200 rounded-xl p-4 text-center"
          >
            <Icon className="w-7 h-7 text-primary-500 mx-auto mb-2" />
            <h3 className="font-semibold text-gray-900 text-sm">{title}</h3>
            <p className="text-xs text-gray-500 mt-1">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
