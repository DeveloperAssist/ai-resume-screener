import { useState } from 'react'
import {
  Search,
  CheckCircle2,
  XCircle,
  Lightbulb,
  ArrowLeft,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import LoadingSpinner from '../components/LoadingSpinner'
import ScoreCard from '../components/ScoreCard'
import { matchResume } from '../api/client'
import type { MatchResponse } from '../api/types'

export default function MatchPage({ resumeId }: { resumeId: string }) {
  const [jobDescription, setJobDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<MatchResponse | null>(null)

  const handleMatch = async () => {
    if (!jobDescription.trim()) return
    setLoading(true)
    setError(null)
    try {
      const data = await matchResume(resumeId, jobDescription)
      setResult(data)
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Matching failed. Please try again.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <LoadingSpinner message="Matching against job description..." />
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/analysis" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Job Match</h1>
      </div>

      {/* Input */}
      {!result && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Paste the job description
          </label>
          <textarea
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            rows={10}
            className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none resize-y"
            placeholder="Paste the full job description here..."
          />
          {error && (
            <p className="mt-2 text-red-600 text-sm">{error}</p>
          )}
          <button
            onClick={handleMatch}
            disabled={!jobDescription.trim()}
            className="mt-4 flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-medium py-2.5 px-6 rounded-lg text-sm transition-colors disabled:opacity-50"
          >
            <Search className="w-4 h-4" />
            Analyze Match
          </button>
        </div>
      )}

      {/* Results */}
      {result && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ScoreCard score={result.match_score} grade={result.match_score >= 80 ? 'A' : result.match_score >= 60 ? 'B' : 'C'} />

            {/* Matched Skills */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-green-700 mb-3 text-sm uppercase tracking-wider flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" />
                Matched Skills ({result.matched_skills.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.matched_skills.map((skill) => (
                  <span
                    key={skill}
                    className="bg-green-50 text-green-700 text-xs px-2.5 py-1 rounded-md font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Missing Skills */}
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-red-700 mb-3 text-sm uppercase tracking-wider flex items-center gap-1">
                <XCircle className="w-4 h-4" />
                Missing Skills ({result.missing_skills.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.missing_skills.map((skill) => (
                  <span
                    key={skill}
                    className="bg-red-50 text-red-700 text-xs px-2.5 py-1 rounded-md font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Gap Analysis */}
          {result.gap_analysis && (
            <div className="bg-white rounded-xl border border-gray-200 p-5">
              <h3 className="font-semibold text-gray-900 mb-4 text-sm uppercase tracking-wider">
                Gap Analysis
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(result.gap_analysis).map(([key, value]) => (
                  <div key={key} className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 text-sm capitalize mb-1">
                      {key}
                    </h4>
                    <p className="text-sm text-gray-600">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {result.recommendations.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
              <h3 className="font-semibold text-amber-800 mb-3 text-sm uppercase tracking-wider flex items-center gap-1">
                <Lightbulb className="w-4 h-4" />
                Recommendations
              </h3>
              <div className="space-y-2">
                {result.recommendations.map((rec, i) => (
                  <div key={i} className="flex items-start gap-2 text-sm text-amber-700">
                    <span className="font-bold text-amber-500 mt-0.5">{i + 1}.</span>
                    {rec}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Try again */}
          <button
            onClick={() => {
              setResult(null)
              setJobDescription('')
            }}
            className="text-sm text-primary-600 hover:text-primary-700 font-medium"
          >
            Try another job description
          </button>
        </div>
      )}
    </div>
  )
}
