import { useState } from 'react'
import { Routes, Route, useNavigate } from 'react-router-dom'
import Layout from './components/Layout'
import HomePage from './pages/HomePage'
import AnalysisPage from './pages/AnalysisPage'
import MatchPage from './pages/MatchPage'
import GeneratePage from './pages/GeneratePage'
import BuildPage from './pages/BuildPage'
import JDAdvisorPage from './pages/JDAdvisorPage'
import type { AnalysisResponse } from './api/types'

export default function App() {
  const [analysis, setAnalysis] = useState<AnalysisResponse | null>(null)
  const [editedData, setEditedData] = useState<Record<string, unknown> | null>(null)
  const navigate = useNavigate()

  const handleAnalysisComplete = (result: AnalysisResponse) => {
    setAnalysis(result)
    setEditedData(null)
    navigate('/analysis')
  }

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage onAnalysisComplete={handleAnalysisComplete} />} />
        <Route
          path="/analysis"
          element={
            analysis ? (
              <AnalysisPage
                analysis={analysis}
                onEditedData={setEditedData}
                onUpdateAnalysis={setAnalysis}
              />
            ) : (
              <HomePage onAnalysisComplete={handleAnalysisComplete} />
            )
          }
        />
        <Route
          path="/match"
          element={
            analysis ? (
              <MatchPage resumeId={analysis.id} />
            ) : (
              <HomePage onAnalysisComplete={handleAnalysisComplete} />
            )
          }
        />
        <Route
          path="/generate"
          element={
            analysis ? (
              <GeneratePage resumeId={analysis.id} customData={editedData} />
            ) : (
              <HomePage onAnalysisComplete={handleAnalysisComplete} />
            )
          }
        />
        <Route path="/build" element={<BuildPage />} />
        <Route path="/jd-advisor" element={<JDAdvisorPage />} />
      </Routes>
    </Layout>
  )
}
