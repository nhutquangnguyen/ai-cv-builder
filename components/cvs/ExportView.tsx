'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import type { CV, Profile } from '@/lib/types/database'
import ATSTemplate from './templates/ATSTemplate'
import ProfessionalTemplate from './templates/ProfessionalTemplate'
import ModernTemplate from './templates/ModernTemplate'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

type TemplateType = 'ats' | 'professional' | 'modern'

export default function ExportView({
  cv,
  profile,
  cvSections,
}: {
  cv: CV
  profile: Profile | null
  cvSections: any[]
}) {
  const router = useRouter()
  const templateRef = useRef<HTMLDivElement>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType>('ats')
  const [exporting, setExporting] = useState(false)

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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <button
            onClick={() => router.push(`/dashboard/cvs/${cv.id}`)}
            className="flex items-center text-sm text-gray-600 hover:text-gray-900 mb-2"
          >
            <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to CV
          </button>
          <h1 className="text-3xl font-bold text-gray-900">Export Your CV</h1>
          <p className="mt-1 text-sm text-gray-600">Choose a template and export to PDF</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel: Template Selection */}
        <div className="lg:col-span-1">
          <div className="bg-white shadow rounded-lg p-6 sticky top-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Choose Template</h2>

            <div className="space-y-3">
              {[
                { id: 'ats' as TemplateType, name: 'ATS-Friendly', icon: '📄', description: 'Clean and simple format optimized for Applicant Tracking Systems' },
                { id: 'professional' as TemplateType, name: 'Professional', icon: '💼', description: 'Classic professional design suitable for traditional industries' },
                { id: 'modern' as TemplateType, name: 'Modern', icon: '✨', description: 'Contemporary layout with visual appeal' },
              ].map(template => (
                <button
                  key={template.id}
                  onClick={() => setSelectedTemplate(template.id)}
                  className={`w-full p-4 rounded-lg border-2 transition-all text-left ${
                    selectedTemplate === template.id
                      ? 'border-blue-600 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start">
                    <div className="text-2xl mr-3">{template.icon}</div>
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{template.name}</div>
                      <div className="text-xs text-gray-600 mt-1">{template.description}</div>
                    </div>
                    {selectedTemplate === template.id && (
                      <svg className="w-5 h-5 text-blue-600 mt-1" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    )}
                  </div>
                </button>
              ))}
            </div>

            <div className="mt-6">
              <button
                onClick={handleExportPDF}
                disabled={exporting}
                className="w-full flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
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

            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-start">
                <svg className="w-5 h-5 text-gray-400 mt-0.5 mr-2 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-xs text-gray-600">
                  The preview shows how your CV will look in the PDF. Choose your preferred template and click Export to download.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: CV Preview */}
        <div className="lg:col-span-2">
          <div className="bg-white shadow rounded-lg p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Preview</h2>
            <div className="bg-gray-100 rounded-lg p-6">
              <div ref={templateRef} className="bg-white shadow-lg max-w-[8.5in] mx-auto">
                {renderTemplate()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
