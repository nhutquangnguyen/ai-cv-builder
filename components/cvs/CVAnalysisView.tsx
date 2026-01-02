'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { CV, JobAnalysis, MatchRecommendation } from '@/lib/types/database'

export default function CVAnalysisView({
  cv,
  analysis,
  recommendations
}: {
  cv: CV
  analysis: JobAnalysis | null
  recommendations: MatchRecommendation | null
}) {
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [showJD, setShowJD] = useState(false)

  async function handleAnalyze() {
    setIsAnalyzing(true)
    try {
      const response = await fetch(`/api/cvs/${cv.id}/analyze`, {
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error('Analysis failed')
      }

      window.location.reload()
    } catch (error) {
      alert('Failed to analyze job description. Please try again.')
    } finally {
      setIsAnalyzing(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Job Description Section */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">Job Description</h2>
            <div className="flex items-center space-x-3">
              {analysis && recommendations && (
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="text-sm text-blue-600 hover:text-blue-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  {isAnalyzing ? 'Re-analyzing...' : 'Re-analyze'}
                </button>
              )}
              <button
                onClick={() => setShowJD(!showJD)}
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                {showJD ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>
        </div>
        {showJD && (
          <div className="px-6 py-5">
            <div className="bg-gray-50 rounded-lg p-4">
              <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans">
                {cv.job_description}
              </pre>
            </div>
          </div>
        )}
      </div>

      {/* Analysis Section */}
      {!analysis && !recommendations ? (
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-6 py-12 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
              />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">Ready to Analyze</h3>
            <p className="mt-1 text-sm text-gray-500">
              Click the button below to analyze this job description and get personalized recommendations.
            </p>
            <div className="mt-6">
              <button
                onClick={handleAnalyze}
                disabled={isAnalyzing}
                className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isAnalyzing ? (
                  <>
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                    </svg>
                    Analyzing...
                  </>
                ) : (
                  'Analyze Job Description'
                )}
              </button>
            </div>
            <p className="mt-4 text-xs text-gray-500">
              This may take 10-30 seconds depending on the complexity of the job description.
            </p>
          </div>
        </div>
      ) : (
        <>
          {/* Re-analyze Info Tip */}
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="ml-3 flex-1">
                <h3 className="text-sm font-medium text-yellow-900">Profile Updated?</h3>
                <div className="mt-1 text-sm text-yellow-800">
                  <p>If you&apos;ve updated your profile (work experience, education, or skills), click the <strong>&quot;Re-analyze&quot;</strong> button above to recalculate your match score with the latest information.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Match Score */}
          {recommendations && (
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">Match Score</h2>
              </div>
              <div className="px-6 py-5">
                <div className="flex items-center justify-center">
                  <div className="relative">
                    <div className="flex items-center justify-center w-32 h-32 rounded-full border-8 border-gray-200">
                      <div className={`absolute inset-0 rounded-full border-8 ${
                        recommendations.overall_score >= 75 ? 'border-green-500' :
                        recommendations.overall_score >= 50 ? 'border-yellow-500' :
                        'border-red-500'
                      }`} style={{
                        clipPath: `polygon(50% 50%, 50% 0%, ${getClipPath(recommendations.overall_score)})`
                      }} />
                      <div className="relative z-10 text-center">
                        <div className="text-3xl font-bold text-gray-900">
                          {recommendations.overall_score.toFixed(0)}%
                        </div>
                        <div className="text-xs text-gray-500">Match</div>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                  {recommendations.skills_match_score !== null && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="text-sm font-medium text-gray-700">Skills Match</div>
                      <div className="mt-2 flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">
                          {recommendations.skills_match_score.toFixed(0)}%
                        </div>
                      </div>
                    </div>
                  )}
                  {recommendations.experience_match_score !== null && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="text-sm font-medium text-gray-700">Experience Match</div>
                      <div className="mt-2 flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">
                          {recommendations.experience_match_score.toFixed(0)}%
                        </div>
                      </div>
                    </div>
                  )}
                  {recommendations.education_match_score !== null && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="text-sm font-medium text-gray-700">Education Match</div>
                      <div className="mt-2 flex items-baseline">
                        <div className="text-2xl font-semibold text-gray-900">
                          {recommendations.education_match_score.toFixed(0)}%
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Skills Analysis */}
          {recommendations && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-200 bg-green-50">
                  <h3 className="text-lg font-medium text-green-900">Matching Skills</h3>
                </div>
                <div className="px-6 py-5">
                  {Array.isArray(recommendations.matching_skills) && recommendations.matching_skills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {(recommendations.matching_skills as string[]).map((skill, idx) => (
                        <span key={idx} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No matching skills found</p>
                  )}
                </div>
              </div>

              <div className="bg-white shadow rounded-lg overflow-hidden">
                <div className="px-6 py-5 border-b border-gray-200 bg-red-50">
                  <h3 className="text-lg font-medium text-red-900">Missing Skills</h3>
                </div>
                <div className="px-6 py-5">
                  {Array.isArray(recommendations.missing_skills) && recommendations.missing_skills.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {(recommendations.missing_skills as string[]).map((skill, idx) => (
                        <span key={idx} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-red-100 text-red-800">
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No missing skills identified</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Recommendations */}
          {recommendations && Array.isArray(recommendations.recommendations) && recommendations.recommendations.length > 0 && (
            <div className="bg-white shadow rounded-lg overflow-hidden">
              <div className="px-6 py-5 border-b border-gray-200">
                <h2 className="text-lg font-medium text-gray-900">AI Recommendations</h2>
              </div>
              <div className="px-6 py-5">
                <ul className="space-y-3">
                  {(recommendations.recommendations as any[]).map((rec, idx) => (
                    <li key={idx} className="flex items-start">
                      <svg className="h-5 w-5 text-blue-500 mr-3 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                      <span className="text-sm text-gray-700">
                        {typeof rec === 'string' ? rec : rec.text || rec.description || JSON.stringify(rec)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* Next Steps */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="text-sm font-medium text-blue-900 mb-3">Next Steps</h3>
            <ol className="list-decimal list-inside space-y-2 text-sm text-blue-800 mb-4">
              <li>Review the analysis and recommendations above</li>
              <li>Generate tailored CV content using AI</li>
              <li>Customize and edit your CV</li>
              <li>Export your CV</li>
            </ol>
            <GenerateContentButton cvId={cv.id} />
          </div>
        </>
      )}
    </div>
  )
}

// Helper function to create circular progress clip path
function getClipPath(percentage: number): string {
  const angle = (percentage / 100) * 360
  if (angle <= 90) {
    const x = 50 + 50 * Math.tan((angle * Math.PI) / 180)
    return `${x}% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, 50% 0%`
  } else if (angle <= 180) {
    const y = 50 + 50 * Math.tan(((angle - 90) * Math.PI) / 180)
    return `100% ${y}%, 100% 100%, 0% 100%, 0% 0%, 50% 0%`
  } else if (angle <= 270) {
    const x = 50 - 50 * Math.tan(((angle - 180) * Math.PI) / 180)
    return `${x}% 100%, 0% 100%, 0% 0%, 50% 0%`
  } else {
    const y = 50 - 50 * Math.tan(((angle - 270) * Math.PI) / 180)
    return `0% ${y}%, 0% 0%, 50% 0%`
  }
}

function GenerateContentButton({ cvId }: { cvId: string }) {
  const router = useRouter()
  const [generating, setGenerating] = useState(false)

  async function handleGenerate() {
    setGenerating(true)
    try {
      const response = await fetch(`/api/cvs/${cvId}/generate-content`, {
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error('Failed to generate content')
      }

      // Navigate to editor
      router.push(`/dashboard/cvs/${cvId}/edit`)
    } catch (error) {
      alert('Failed to generate CV content. Please try again.')
      setGenerating(false)
    }
  }

  return (
    <button
      onClick={handleGenerate}
      disabled={generating}
      className="w-full inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {generating ? (
        <>
          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Generating CV Content...
        </>
      ) : (
        'Generate Tailored CV Content'
      )}
    </button>
  )
}
