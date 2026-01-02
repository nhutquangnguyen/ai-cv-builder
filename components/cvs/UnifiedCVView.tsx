'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import type { CV, Profile, JobAnalysis, MatchRecommendation } from '@/lib/types/database'
import ATSTemplate from './templates/ATSTemplate'
import ProfessionalTemplate from './templates/ProfessionalTemplate'
import ModernTemplate from './templates/ModernTemplate'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

type TemplateType = 'ats' | 'professional' | 'modern'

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
  const templateRef = useRef<HTMLDivElement>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)
  const [generating, setGenerating] = useState(false)
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType>('ats')
  const [editingSection, setEditingSection] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [showJD, setShowJD] = useState(false)
  const [expandedSections, setExpandedSections] = useState({
    analysis: true,
    content: true,
    export: true,
  })
  const [exporting, setExporting] = useState(false)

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

  function toggleSection(section: 'analysis' | 'content' | 'export') {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }))
  }

  function handlePrint() {
    window.print()
  }

  async function handleExportPDF() {
    if (!templateRef.current) return

    setExporting(true)
    try {
      const canvas = await html2canvas(templateRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      })

      const imgWidth = 210 // A4 width in mm
      const pageHeight = 297 // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width
      let heightLeft = imgHeight
      let position = 0

      const pdf = new jsPDF('p', 'mm', 'a4')
      const imgData = canvas.toDataURL('image/png')

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
      heightLeft -= pageHeight

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight
        pdf.addPage()
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight)
        heightLeft -= pageHeight
      }

      pdf.save(`${cv.name.replace(/[^a-z0-9]/gi, '_')}.pdf`)
    } catch (error) {
      console.error('PDF export error:', error)
      alert('Failed to export PDF. Please try again.')
    } finally {
      setExporting(false)
    }
  }

  function renderTemplate() {
    switch (selectedTemplate) {
      case 'ats':
        return <ATSTemplate cv={cv} cvSections={cvSections} userProfile={profile} />
      case 'professional':
        return <ProfessionalTemplate cv={cv} cvSections={cvSections} userProfile={profile} />
      case 'modern':
        return <ModernTemplate cv={cv} cvSections={cvSections} userProfile={profile} />
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {/* Section 1: Job Description & Analysis */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-6 py-5 border-b border-gray-200 flex items-center justify-between">
          <div
            onClick={() => toggleSection('analysis')}
            className="flex items-center gap-2 cursor-pointer flex-1 hover:opacity-80 transition-opacity"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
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
            <h2 className="text-xl font-semibold text-gray-900">1. Job Description & Match Analysis</h2>
          </div>
          <div className="flex items-center space-x-3">
              {analysis && recommendations && (
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="text-sm text-blue-600 hover:text-blue-800 disabled:opacity-50 flex items-center"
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
                {showJD ? 'Hide JD' : 'Show JD'}
              </button>
            </div>
        </div>

        {expandedSections.analysis && (
          <div className="px-6 py-5">
          {showJD && (
            <div className="mb-6 bg-gray-50 rounded-lg p-4">
              <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans">
                {cv.job_description}
              </pre>
            </div>
          )}

          {!analysis && !recommendations ? (
            <div className="text-center py-8">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">Ready to Analyze</h3>
              <p className="mt-1 text-sm text-gray-500">
                Click the button below to analyze this job description and get your match score.
              </p>
              <div className="mt-6">
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                >
                  {isAnalyzing ? 'Analyzing...' : 'Analyze Job Description'}
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Match Score */}
              {recommendations && (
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
              )}
            </>
          )}
          </div>
        )}
      </div>

      {/* Section 2: Your Tailored CV */}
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
            <h2 className="text-xl font-semibold text-gray-900">2. Your Tailored CV</h2>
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
                {!analysis || !recommendations
                  ? "First, analyze the job description above to get your match score."
                  : "Generate AI-tailored content based on your profile and the job analysis."}
              </p>
              {analysis && recommendations && (
                <div className="mt-6">
                  <button
                    onClick={handleGenerate}
                    disabled={generating}
                    className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                  >
                    {generating ? 'Generating...' : 'Generate Tailored CV Content'}
                  </button>
                </div>
              )}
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
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Professional Summary</h3>
                  {summarySections.map(section => (
                    <SummarySection
                      key={section.id}
                      section={section}
                      isEditing={editingSection === section.id}
                      onEdit={() => setEditingSection(section.id)}
                      onSave={(content: string) => handleSaveSection(section.id, { custom_content: content })}
                      onCancel={() => setEditingSection(null)}
                      saving={saving}
                    />
                  ))}
                </div>
              )}

              {/* Experience */}
              {experienceSections.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Work Experience</h3>
                  <div className="space-y-4">
                    {experienceSections.map(section => {
                      const exp = allWorkExperiences.find(w => w.id === section.work_experience_id)
                      return exp ? (
                        <ExperienceSection
                          key={section.id}
                          section={section}
                          workExperience={exp}
                          isEditing={editingSection === section.id}
                          onEdit={() => setEditingSection(section.id)}
                          onSave={(updates: { custom_title?: string; custom_content?: string }) => handleSaveSection(section.id, updates)}
                          onDelete={() => handleDeleteSection(section.id)}
                          onCancel={() => setEditingSection(null)}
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
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Education</h3>
                  <div className="space-y-4">
                    {educationSections.map(section => {
                      const edu = allEducation.find(e => e.id === section.education_id)
                      return edu ? (
                        <EducationSection
                          key={section.id}
                          section={section}
                          education={edu}
                          isEditing={editingSection === section.id}
                          onEdit={() => setEditingSection(section.id)}
                          onSave={(updates: { custom_title?: string; custom_content?: string }) => handleSaveSection(section.id, updates)}
                          onDelete={() => handleDeleteSection(section.id)}
                          onCancel={() => setEditingSection(null)}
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
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Skills</h3>
                  <div className="space-y-4">
                    {skillSections.map(section => (
                      <SkillSection
                        key={section.id}
                        section={section}
                        onDelete={() => handleDeleteSection(section.id)}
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

      {/* Section 3: Export Your CV */}
      {hasContent && (
        <div className="bg-white shadow rounded-lg">
          <div
            onClick={() => toggleSection('export')}
            className="px-6 py-5 border-b border-gray-200 flex items-center gap-2 cursor-pointer hover:bg-gray-50 transition-colors"
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                toggleSection('export')
              }
            }}
          >
            <svg
              className={`w-5 h-5 transition-transform ${expandedSections.export ? 'rotate-90' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <h2 className="text-xl font-semibold text-gray-900">3. Export Your CV</h2>
          </div>

          {expandedSections.export && (
            <div className="px-6 py-5 space-y-6">
            {/* Template Selection */}
            <div>
              <h3 className="text-sm font-medium text-gray-900 mb-4">Choose Template:</h3>
              <div className="grid grid-cols-3 gap-4">
                {[
                  { id: 'ats' as TemplateType, name: 'ATS-Friendly', icon: '📄' },
                  { id: 'professional' as TemplateType, name: 'Professional', icon: '💼' },
                  { id: 'modern' as TemplateType, name: 'Modern', icon: '✨' },
                ].map(template => (
                  <button
                    key={template.id}
                    onClick={() => setSelectedTemplate(template.id)}
                    className={`p-4 rounded-lg border-2 transition-all text-center ${
                      selectedTemplate === template.id
                        ? 'border-blue-600 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <div className="text-2xl mb-1">{template.icon}</div>
                    <div className="text-sm font-medium">{template.name}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* CV Preview */}
            <div className="bg-gray-100 rounded-lg p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-gray-900">Preview</h3>
                <button
                  onClick={handleExportPDF}
                  disabled={exporting}
                  className="flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {exporting ? (
                    <>
                      <svg className="animate-spin h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Exporting...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                      </svg>
                      Export to PDF
                    </>
                  )}
                </button>
              </div>
              <div ref={templateRef} className="bg-white shadow-lg max-w-[8.5in] mx-auto">
                {renderTemplate()}
              </div>
            </div>

            </div>
          )}
        </div>
      )}

    </div>
  )
}

// Sub-components for editing sections
function SummarySection({ section, isEditing, onEdit, onSave, onCancel, saving }: any) {
  const [content, setContent] = useState(section.custom_content || '')

  if (!isEditing) {
    return (
      <div className="border-l-4 border-blue-500 pl-4">
        <p className="text-sm text-gray-700 whitespace-pre-wrap">{section.custom_content}</p>
        <button onClick={onEdit} className="mt-2 text-sm text-blue-600 hover:text-blue-800">Edit</button>
      </div>
    )
  }

  return (
    <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={4}
        className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
      />
      <div className="mt-3 flex space-x-3">
        <button
          onClick={() => onSave(content)}
          disabled={saving}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
        <button onClick={onCancel} className="px-4 py-2 bg-white border border-gray-300 text-sm rounded-md hover:bg-gray-50">
          Cancel
        </button>
      </div>
    </div>
  )
}

function ExperienceSection({ section, workExperience, isEditing, onEdit, onSave, onDelete, onCancel, saving }: any) {
  const [title, setTitle] = useState(section.custom_title || workExperience?.position_title || '')
  const [content, setContent] = useState(section.custom_content || workExperience?.description || '')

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
        <div className="mt-3 flex space-x-3">
          <button onClick={onEdit} className="text-sm text-blue-600 hover:text-blue-800">Edit</button>
          <button onClick={onDelete} className="text-sm text-red-600 hover:text-red-800">Remove</button>
        </div>
      </div>
    )
  }

  return (
    <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
      <div className="mb-3">
        <label className="block text-sm font-medium text-gray-700 mb-1">Position Title</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="mb-3">
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={5}
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="flex space-x-3">
        <button
          onClick={() => onSave({ custom_title: title, custom_content: content })}
          disabled={saving}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
        <button onClick={onCancel} className="px-4 py-2 bg-white border border-gray-300 text-sm rounded-md hover:bg-gray-50">
          Cancel
        </button>
      </div>
    </div>
  )
}

function EducationSection({ section, education, isEditing, onEdit, onSave, onDelete, onCancel, saving }: any) {
  const [content, setContent] = useState(section.custom_content || '')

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
        <div className="mt-3 flex space-x-3">
          <button onClick={onEdit} className="text-sm text-blue-600 hover:text-blue-800">Edit</button>
          <button onClick={onDelete} className="text-sm text-red-600 hover:text-red-800">Remove</button>
        </div>
      </div>
    )
  }

  return (
    <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
      <div className="mb-3">
        <label className="block text-sm font-medium text-gray-700 mb-1">Additional Details (optional)</label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
          placeholder="e.g., GPA, honors, relevant coursework..."
        />
      </div>
      <div className="flex space-x-3">
        <button
          onClick={() => onSave({ custom_content: content })}
          disabled={saving}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
        <button onClick={onCancel} className="px-4 py-2 bg-white border border-gray-300 text-sm rounded-md hover:bg-gray-50">
          Cancel
        </button>
      </div>
    </div>
  )
}

function SkillSection({ section, onDelete }: any) {
  const skills = section.custom_data?.skills || []

  return (
    <div className="border-l-4 border-blue-500 pl-4">
      <h4 className="font-medium text-gray-900 mb-2">{section.custom_title}</h4>
      <div className="flex flex-wrap gap-2">
        {skills.map((skill: string, idx: number) => (
          <span key={idx} className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
            {skill}
          </span>
        ))}
      </div>
      <button onClick={onDelete} className="mt-3 text-sm text-red-600 hover:text-red-800">Remove</button>
    </div>
  )
}
