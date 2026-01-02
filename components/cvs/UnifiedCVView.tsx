'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import type { CV, Profile, JobAnalysis, MatchRecommendation } from '@/lib/types/database'

export default function UnifiedCVView({
  cv,
  profile,
  analysis,
  recommendations,
  cvSections,
  allWorkExperiences,
  allEducation,
  allSkills,
}: {
  cv: CV
  profile: Profile | null
  analysis: JobAnalysis | null
  recommendations: MatchRecommendation | null
  cvSections: any[]
  allWorkExperiences: any[]
  allEducation: any[]
  allSkills: any[]
}) {
  const router = useRouter()
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [editingSection, setEditingSection] = useState<'jobDescription' | 'summary' | 'experience' | 'education' | 'skills' | null>(null)
  const [saving, setSaving] = useState(false)
  const [showJD, setShowJD] = useState(false)
  const [expandedSections, setExpandedSections] = useState({
    jobDescription: true,
    analysis: true,
    content: true,
  })

  const summarySections = cvSections.filter(s => s.section_type === 'summary')
  const experienceSections = cvSections.filter(s => s.section_type === 'experience')
  const educationSections = cvSections.filter(s => s.section_type === 'education')
  const skillSections = cvSections.filter(s => s.section_type === 'skill')

  const hasContent = cvSections && cvSections.length > 0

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

  async function handleGenerate() {
    setGenerating(true)
    try {
      const response = await fetch(`/api/cvs/${cv.id}/generate-content`, {
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error('Failed to generate content')
      }

      window.location.reload()
    } catch (error) {
      alert('Failed to generate CV content. Please try again.')
      setGenerating(false)
    }
  }

  async function handleRegenerate() {
    const confirmed = confirm(
      'This will regenerate your CV content based on your current profile information. Any custom edits you made will be replaced. Continue?'
    )

    if (!confirmed) return

    setGenerating(true)
    try {
      const response = await fetch(`/api/cvs/${cv.id}/generate-content`, {
        method: 'POST',
      })

      if (!response.ok) {
        throw new Error('Failed to regenerate content')
      }

      window.location.reload()
    } catch (error) {
      alert('Failed to regenerate CV content. Please try again.')
      setGenerating(false)
    }
  }

  async function handleSaveSection(sectionId: string, updates: any) {
    setSaving(true)
    try {
      const response = await fetch(`/api/cvs/${cv.id}/sections/${sectionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })

      if (!response.ok) throw new Error('Failed to save')

      window.location.reload()
    } catch (error) {
      alert('Failed to save changes')
      setSaving(false)
    }
  }

  async function handleDeleteSection(sectionId: string) {
    if (!confirm('Remove this section from your CV?')) return

    try {
      const response = await fetch(`/api/cvs/${cv.id}/sections/${sectionId}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to delete')

      window.location.reload()
    } catch (error) {
      alert('Failed to remove section')
    }
  }

  async function handleSaveJobDescription(jobDescription: string) {
    setSaving(true)
    try {
      const response = await fetch(`/api/cvs/${cv.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ job_description: jobDescription }),
      })

      if (!response.ok) throw new Error('Failed to save')

      window.location.reload()
    } catch (error) {
      alert('Failed to save job description')
      setSaving(false)
    }
  }

  function toggleSection(section: 'jobDescription' | 'analysis' | 'content') {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  return (
    <div className="space-y-6">
      {/* Section 0: Job Description */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-5 border-b border-gray-200">
          <div
            onClick={() => toggleSection('jobDescription')}
            className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                toggleSection('jobDescription')
              }
            }}
          >
            <svg
              className={`w-5 h-5 transition-transform ${expandedSections.jobDescription ? 'rotate-90' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <h2 className="text-xl font-semibold text-gray-900">0. Job Description</h2>
          </div>
        </div>

        {expandedSections.jobDescription && (
          <div className="px-6 py-5">
            <div className="flex items-center justify-between mb-3">
              <p className="text-sm text-gray-600">Enter or paste the job description you&apos;re applying for</p>
              {editingSection === 'jobDescription' ? (
                <div className="flex space-x-2">
                  <button
                    onClick={() => setEditingSection(null)}
                    disabled={saving}
                    className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50"
                  >
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    onClick={() => setEditingSection(null)}
                    className="px-4 py-2 bg-white border border-gray-300 text-sm rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setEditingSection('jobDescription')}
                  className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  Edit
                </button>
              )}
            </div>
            <JobDescriptionSection
              jobDescription={cv.job_description || ''}
              isEditing={editingSection === 'jobDescription'}
              onSave={handleSaveJobDescription}
              saving={saving}
            />
          </div>
        )}
      </div>

      {/* Section 1: Your Tailored CV */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-5 border-b border-gray-200 flex items-center justify-between">
          <div
            onClick={() => toggleSection('content')}
            className="flex items-center gap-2 cursor-pointer hover:opacity-80 transition-opacity flex-1"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                toggleSection('content')
              }
            }}
          >
            <svg
              className={`w-5 h-5 transition-transform ${expandedSections.content ? 'rotate-90' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <h2 className="text-xl font-semibold text-gray-900">1. Your Tailored CV</h2>
          </div>
          {hasContent && (
            <button
              onClick={handleRegenerate}
              disabled={generating}
              className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {generating ? (
                <>
                  <svg className="animate-spin -ml-0.5 mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Regenerating...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Re-generate
                </>
              )}
            </button>
          )}
        </div>

        {expandedSections.content && (
          <div className="px-6 py-5">
          {!hasContent ? (
            <div className="text-center py-8">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No content yet</h3>
              <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
                Generate AI-tailored CV content based on your profile and the job description.
              </p>
              <div className="mt-6">
                <button
                  onClick={handleGenerate}
                  disabled={generating}
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                >
                  {generating ? 'Generating...' : 'Generate Tailored CV Content'}
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Info tip about re-generation */}
              <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-3 flex-1">
                    <h3 className="text-sm font-medium text-blue-900">Updated Your Profile?</h3>
                    <div className="mt-1 text-sm text-blue-800">
                      <p>If you&apos;ve updated your work experience, education, or skills in your profile, click the <strong>&quot;Re-generate&quot;</strong> button above to refresh your CV content with the latest information.</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
              {/* Summary */}
              {summarySections.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-medium text-gray-900">Professional Summary</h3>
                    {editingSection === 'summary' ? (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setEditingSection(null)}
                          disabled={saving}
                          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50"
                        >
                          {saving ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          onClick={() => setEditingSection(null)}
                          className="px-4 py-2 bg-white border border-gray-300 text-sm rounded-md hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setEditingSection('summary')}
                        className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                        Edit
                      </button>
                    )}
                  </div>
                  {summarySections.map(section => (
                    <SummarySection
                      key={section.id}
                      section={section}
                      isEditing={editingSection === 'summary'}
                      onSave={(content: string) => handleSaveSection(section.id, { custom_content: content })}
                      saving={saving}
                    />
                  ))}
                </div>
              )}

              {/* Experience */}
              {experienceSections.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-medium text-gray-900">Work Experience</h3>
                    {editingSection === 'experience' ? (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setEditingSection(null)}
                          disabled={saving}
                          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50"
                        >
                          {saving ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          onClick={() => setEditingSection(null)}
                          className="px-4 py-2 bg-white border border-gray-300 text-sm rounded-md hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setEditingSection('experience')}
                        className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                        Edit
                      </button>
                    )}
                  </div>
                  <div className="space-y-4">
                    {experienceSections.map(section => {
                      const exp = allWorkExperiences.find(w => w.id === section.work_experience_id)
                      return exp ? (
                        <ExperienceSection
                          key={section.id}
                          section={section}
                          workExperience={exp}
                          isEditing={editingSection === 'experience'}
                          onSave={(updates: { custom_title?: string; custom_content?: string }) => handleSaveSection(section.id, updates)}
                          onDelete={() => handleDeleteSection(section.id)}
                          saving={saving}
                        />
                      ) : null
                    })}
                  </div>
                </div>
              )}

              {/* Education */}
              {educationSections.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-medium text-gray-900">Education</h3>
                    {editingSection === 'education' ? (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setEditingSection(null)}
                          disabled={saving}
                          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50"
                        >
                          {saving ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          onClick={() => setEditingSection(null)}
                          className="px-4 py-2 bg-white border border-gray-300 text-sm rounded-md hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setEditingSection('education')}
                        className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                        Edit
                      </button>
                    )}
                  </div>
                  <div className="space-y-4">
                    {educationSections.map(section => {
                      const edu = allEducation.find(e => e.id === section.education_id)
                      return edu ? (
                        <EducationSection
                          key={section.id}
                          section={section}
                          education={edu}
                          isEditing={editingSection === 'education'}
                          onSave={(updates: { custom_title?: string; custom_content?: string }) => handleSaveSection(section.id, updates)}
                          onDelete={() => handleDeleteSection(section.id)}
                          saving={saving}
                        />
                      ) : null
                    })}
                  </div>
                </div>
              )}

              {/* Skills */}
              {skillSections.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-medium text-gray-900">Skills</h3>
                    {editingSection === 'skills' ? (
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setEditingSection(null)}
                          disabled={saving}
                          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50"
                        >
                          {saving ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          onClick={() => setEditingSection(null)}
                          className="px-4 py-2 bg-white border border-gray-300 text-sm rounded-md hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setEditingSection('skills')}
                        className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                        Edit
                      </button>
                    )}
                  </div>
                  <div className="space-y-4">
                    {skillSections.map(section => (
                      <SkillSection
                        key={section.id}
                        section={section}
                        isEditing={editingSection === 'skills'}
                        onSave={(updates: { custom_title?: string; custom_data?: any }) => handleSaveSection(section.id, updates)}
                        onDelete={() => handleDeleteSection(section.id)}
                        saving={saving}
                      />
                    ))}
                  </div>
                </div>
              )}
              </div>
            </>
          )}
          </div>
        )}
      </div>

      {/* Section 2: Job Description & Match Analysis */}
      <div className={`bg-white shadow rounded-lg ${!hasContent ? 'opacity-50' : ''}`}>
        <div className="px-6 py-5 border-b border-gray-200 flex items-center justify-between">
          <div
            onClick={() => hasContent && toggleSection('analysis')}
            className={`flex items-center gap-2 ${hasContent ? 'cursor-pointer hover:opacity-80' : 'cursor-not-allowed'} transition-opacity flex-1`}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (hasContent && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault()
                toggleSection('analysis')
              }
            }}
          >
            <svg
              className={`w-5 h-5 transition-transform ${expandedSections.analysis ? 'rotate-90' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <h2 className="text-xl font-semibold text-gray-900">2. Job Description &amp; Match Analysis</h2>
            {!hasContent && (
              <span className="ml-2 text-sm text-gray-500 italic">(Generate CV content first)</span>
            )}
          </div>
          {hasContent && analysis && recommendations && (
            <button
              onClick={handleAnalyze}
              disabled={isAnalyzing}
              className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isAnalyzing ? (
                <>
                  <svg className="animate-spin -ml-0.5 mr-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Re-analyzing...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Re-analyze
                </>
              )}
            </button>
          )}
        </div>

        {expandedSections.analysis && (
          <div className="px-6 py-5">
          {!hasContent ? (
            <div className="text-center py-8">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">Generate CV content first</h3>
              <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
                You need to generate your tailored CV content before you can analyze the match. Go to Section 1 above to generate your CV.
              </p>
            </div>
          ) : !analysis || !recommendations ? (
            <div className="text-center py-8">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">No analysis yet</h3>
              <p className="mt-1 text-sm text-gray-500 max-w-md mx-auto">
                Analyze how well your CV matches the job description and get recommendations.
              </p>
              <div className="mt-6">
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                >
                  {isAnalyzing ? 'Analyzing...' : 'Analyze Match'}
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Info tip about re-analysis */}
              <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex">
                  <div className="flex-shrink-0">
                    <svg className="h-5 w-5 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="ml-3 flex-1">
                    <h3 className="text-sm font-medium text-blue-900">Made Changes to Your CV?</h3>
                    <div className="mt-1 text-sm text-blue-800">
                      <p>If you&apos;ve edited your CV content above, click the <strong>&quot;Re-analyze&quot;</strong> button to recalculate your match score based on the updated CV.</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Match Score */}
              <div className="mb-6">
                <div className="flex items-center justify-center mb-6">
                  <div className={`text-6xl font-bold ${
                    recommendations.overall_score >= 75 ? 'text-green-600' :
                    recommendations.overall_score >= 50 ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {recommendations.overall_score.toFixed(0)}%
                  </div>
                  <span className="ml-3 text-lg text-gray-600">Match</span>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  {recommendations.skills_match_score !== null && (
                    <div className="bg-gray-50 rounded-lg p-4 text-center">
                      <div className="text-sm font-medium text-gray-700">Skills</div>
                      <div className="mt-2 text-2xl font-semibold text-gray-900">
                        {recommendations.skills_match_score.toFixed(0)}%
                      </div>
                    </div>
                  )}
                  {recommendations.experience_match_score !== null && (
                    <div className="bg-gray-50 rounded-lg p-4 text-center">
                      <div className="text-sm font-medium text-gray-700">Experience</div>
                      <div className="mt-2 text-2xl font-semibold text-gray-900">
                        {recommendations.experience_match_score.toFixed(0)}%
                      </div>
                    </div>
                  )}
                  {recommendations.education_match_score !== null && (
                    <div className="bg-gray-50 rounded-lg p-4 text-center">
                      <div className="text-sm font-medium text-gray-700">Education</div>
                      <div className="mt-2 text-2xl font-semibold text-gray-900">
                        {recommendations.education_match_score.toFixed(0)}%
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-green-900 mb-2">✓ Matching Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {Array.isArray(recommendations.matching_skills) && recommendations.matching_skills.length > 0 ? (
                        (recommendations.matching_skills as string[]).map((skill, idx) => (
                          <span key={idx} className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-green-100 text-green-800">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-gray-500">None identified</p>
                      )}
                    </div>
                  </div>

                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-red-900 mb-2">⚠ Missing Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {Array.isArray(recommendations.missing_skills) && recommendations.missing_skills.length > 0 ? (
                        (recommendations.missing_skills as string[]).map((skill, idx) => (
                          <span key={idx} className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-red-100 text-red-800">
                            {skill}
                          </span>
                        ))
                      ) : (
                        <p className="text-xs text-gray-500">None identified</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
          </div>
        )}
      </div>

    </div>
  )
}

// Sub-components for editing sections
function SummarySection({ section, isEditing, onSave, saving }: any) {
  const [content, setContent] = useState(section.custom_content || '')

  if (!isEditing) {
    return (
      <div className="border-l-4 border-blue-500 pl-4">
        <p className="text-sm text-gray-700 whitespace-pre-wrap">{section.custom_content}</p>
      </div>
    )
  }

  return (
    <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onBlur={() => onSave(content)}
        rows={4}
        className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
      />
    </div>
  )
}

function ExperienceSection({ section, workExperience, isEditing, onSave, onDelete, saving }: any) {
  const [title, setTitle] = useState(section.custom_title || workExperience?.position_title || '')
  const [content, setContent] = useState(section.custom_content || workExperience?.description || '')
  const [enhancing, setEnhancing] = useState(false)

  async function handleEnhance() {
    if (!content.trim()) {
      alert('Please enter some description first.')
      return
    }

    setEnhancing(true)

    try {
      const response = await fetch(`/api/cvs/${section.cv_id}/enhance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'work_description',
          content,
          context: {
            position: title || workExperience?.position_title || '',
            company: workExperience?.company_name || '',
          },
        }),
      })

      if (!response.ok) {
        throw new Error('Enhancement failed')
      }

      const data = await response.json()
      setContent(data.enhanced)
    } catch (error) {
      alert('Failed to enhance content. Please try again.')
    } finally {
      setEnhancing(false)
    }
  }

  if (!workExperience) return null

  if (!isEditing) {
    return (
      <div className="border-l-4 border-blue-500 pl-4">
        <h4 className="font-medium text-gray-900">{section.custom_title || workExperience.position_title}</h4>
        <p className="text-sm text-gray-600">{workExperience.company_name}</p>
        <p className="text-sm text-gray-500">
          {new Date(workExperience.start_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} -{' '}
          {workExperience.is_current ? 'Present' : new Date(workExperience.end_date!).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
        </p>
        <p className="mt-2 text-sm text-gray-700 whitespace-pre-wrap">{section.custom_content || workExperience.description}</p>
      </div>
    )
  }

  return (
    <div className="border border-gray-300 rounded-lg p-4 bg-gray-50 relative">
      <button
        onClick={onDelete}
        className="absolute top-4 right-4 p-1 text-gray-400 hover:text-red-600 transition-colors"
        title="Remove"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
      <div className="mb-3 pr-8">
        <label className="block text-sm font-medium text-gray-700 mb-1">Position Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={() => onSave({ custom_title: title, custom_content: content })}
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="mb-3">
        <div className="flex items-center justify-between mb-1">
          <label className="block text-sm font-medium text-gray-700">Description</label>
          <button
            type="button"
            onClick={handleEnhance}
            disabled={enhancing || !content.trim()}
            className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-md text-purple-700 bg-purple-100 hover:bg-purple-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {enhancing ? (
              <>
                <svg className="animate-spin -ml-0.5 mr-1.5 h-3 w-3" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Enhancing...
              </>
            ) : (
              <>
                <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                AI Enhance
              </>
            )}
          </button>
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onBlur={() => onSave({ custom_title: title, custom_content: content })}
          rows={5}
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
    </div>
  )
}

function EducationSection({ section, education, isEditing, onSave, onDelete, saving }: any) {
  const [content, setContent] = useState(section.custom_content || '')
  const [enhancing, setEnhancing] = useState(false)

  async function handleEnhance() {
    if (!content.trim()) {
      alert('Please enter some description first.')
      return
    }

    setEnhancing(true)

    try {
      const response = await fetch(`/api/cvs/${section.cv_id}/enhance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'education_description',
          content,
          context: {
            degree: education?.degree || '',
            institution: education?.institution_name || '',
            field: education?.field_of_study || '',
          },
        }),
      })

      if (!response.ok) {
        throw new Error('Enhancement failed')
      }

      const data = await response.json()
      setContent(data.enhanced)
    } catch (error) {
      alert('Failed to enhance content. Please try again.')
    } finally {
      setEnhancing(false)
    }
  }

  if (!education) return null

  if (!isEditing) {
    return (
      <div className="border-l-4 border-blue-500 pl-4">
        <h4 className="font-medium text-gray-900">
          {education.degree}{education.field_of_study ? ` in ${education.field_of_study}` : ''}
        </h4>
        <p className="text-sm text-gray-600">{education.institution_name}</p>
        <p className="text-sm text-gray-500">
          {new Date(education.start_date).getFullYear()} - {education.is_current ? 'Present' : new Date(education.end_date).getFullYear()}
        </p>
        {section.custom_content && <p className="mt-2 text-sm text-gray-700">{section.custom_content}</p>}
      </div>
    )
  }

  return (
    <div className="border border-gray-300 rounded-lg p-4 bg-gray-50 relative">
      <button
        onClick={onDelete}
        className="absolute top-4 right-4 p-1 text-gray-400 hover:text-red-600 transition-colors"
        title="Remove"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
      <div className="mb-3 pr-8">
        <div className="flex items-center justify-between mb-1">
          <label className="block text-sm font-medium text-gray-700">Additional Details (optional)</label>
          <button
            type="button"
            onClick={handleEnhance}
            disabled={enhancing || !content.trim()}
            className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-md text-purple-700 bg-purple-100 hover:bg-purple-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {enhancing ? (
              <>
                <svg className="animate-spin -ml-0.5 mr-1.5 h-3 w-3" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Enhancing...
              </>
            ) : (
              <>
                <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                AI Enhance
              </>
            )}
          </button>
        </div>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          onBlur={() => onSave({ custom_content: content })}
          rows={3}
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          placeholder="e.g., GPA, honors, relevant coursework..."
        />
      </div>
    </div>
  )
}

function SkillSection({ section, isEditing, onSave, onDelete, saving }: any) {
  const [category, setCategory] = useState(section.custom_title || '')
  const [skills, setSkills] = useState<string[]>(
    Array.isArray(section.custom_data?.skills)
      ? (section.custom_data.skills as string[])
      : []
  )
  const [newSkill, setNewSkill] = useState('')

  const displaySkills = section.custom_data?.skills || []

  function handleAddSkill() {
    const trimmedSkill = newSkill.trim()
    if (trimmedSkill && !skills.includes(trimmedSkill)) {
      setSkills([...skills, trimmedSkill])
      setNewSkill('')
    }
  }

  function handleRemoveSkill(skillToRemove: string) {
    setSkills(skills.filter(skill => skill !== skillToRemove))
  }

  function handleKeyPress(e: React.KeyboardEvent) {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleAddSkill()
    }
  }

  if (!isEditing) {
    return (
      <div className="border-l-4 border-blue-500 pl-4">
        <h4 className="font-medium text-gray-900 mb-2">{section.custom_title}</h4>
        <div className="flex flex-wrap gap-2">
          {displaySkills.map((skill: string, idx: number) => (
            <span key={idx} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
              {skill}
            </span>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="border border-gray-300 rounded-lg p-4 bg-gray-50 relative">
      <button
        onClick={onDelete}
        className="absolute top-4 right-4 p-1 text-gray-400 hover:text-red-600 transition-colors"
        title="Remove"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
        </svg>
      </button>
      <div className="mb-3 pr-8">
        <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
        <input
          type="text"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          onBlur={() => onSave({ custom_title: category, custom_data: { skills } })}
          placeholder="e.g., Technical Skills, Soft Skills"
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="mb-3">
        <label className="block text-sm font-medium text-gray-700 mb-1">Skills</label>

        {/* Skill Cards */}
        <div className="flex flex-wrap gap-2 mb-3 min-h-[40px] p-2 border border-gray-200 rounded-md bg-white">
          {skills.length === 0 ? (
            <span className="text-sm text-gray-400 italic">No skills added yet</span>
          ) : (
            skills.map((skill, idx) => (
              <span
                key={idx}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
              >
                {skill}
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(skill)}
                  className="ml-1.5 inline-flex items-center justify-center w-4 h-4 rounded-full hover:bg-blue-200 focus:outline-none"
                >
                  <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </span>
            ))
          )}
        </div>

        {/* Add Skill Input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type skill name and press Enter or Add"
            className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
          <button
            type="button"
            onClick={handleAddSkill}
            className="px-4 py-2 bg-blue-50 text-blue-700 text-sm font-medium rounded-md hover:bg-blue-100 border border-blue-200"
          >
            + Add
          </button>
        </div>
      </div>
    </div>
  )
}

function JobDescriptionSection({ jobDescription, isEditing, onSave, saving }: any) {
  const [content, setContent] = useState(jobDescription || '')

  if (!isEditing) {
    return (
      <div className="border-l-4 border-blue-500 pl-4">
        {jobDescription ? (
          <p className="text-sm text-gray-700 whitespace-pre-wrap">{jobDescription}</p>
        ) : (
          <p className="text-sm text-gray-400 italic">No job description added yet</p>
        )}
      </div>
    )
  }

  return (
    <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        onBlur={() => onSave(content)}
        rows={12}
        placeholder="Paste the full job description here including responsibilities, requirements, and qualifications..."
        className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
      />
    </div>
  )
}
