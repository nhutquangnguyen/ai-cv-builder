'use client'

import { useState } from 'react'
import type { CV, Profile } from '@/lib/types/database'
import ATSTemplate from './templates/ATSTemplate'
import ProfessionalTemplate from './templates/ProfessionalTemplate'
import ModernTemplate from './templates/ModernTemplate'

type TemplateType = 'ats' | 'professional' | 'modern'

export default function TemplateExporter({
  cv,
  cvSections,
  userProfile,
}: {
  cv: CV
  cvSections: any[]
  userProfile: Profile | null
}) {
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateType>('ats')

  const templates = [
    {
      id: 'ats' as TemplateType,
      name: 'ATS-Friendly',
      description: 'Simple, clean format optimized for Applicant Tracking Systems',
      icon: '📄',
    },
    {
      id: 'professional' as TemplateType,
      name: 'Professional',
      description: 'Classic business style with elegant timeline design',
      icon: '💼',
    },
    {
      id: 'modern' as TemplateType,
      name: 'Modern',
      description: 'Contemporary two-column layout with vibrant colors',
      icon: '✨',
    },
  ]

  function handlePrint() {
    window.print()
  }

  function renderTemplate() {
    switch (selectedTemplate) {
      case 'ats':
        return <ATSTemplate cv={cv} cvSections={cvSections} userProfile={userProfile} />
      case 'professional':
        return <ProfessionalTemplate cv={cv} cvSections={cvSections} userProfile={userProfile} />
      case 'modern':
        return <ModernTemplate cv={cv} cvSections={cvSections} userProfile={userProfile} />
      default:
        return null
    }
  }

  return (
    <div className="space-y-6">
      {/* Template Selection */}
      <div className="bg-white shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Choose a Template</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {templates.map((template) => (
            <button
              key={template.id}
              onClick={() => setSelectedTemplate(template.id)}
              className={`p-4 rounded-lg border-2 transition-all text-left ${
                selectedTemplate === template.id
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="text-3xl mb-2">{template.icon}</div>
              <div className="font-semibold text-gray-900 mb-1">{template.name}</div>
              <div className="text-xs text-gray-600">{template.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-medium text-gray-900">Ready to Export</h3>
            <p className="text-xs text-gray-600 mt-1">
              Click Print to save as PDF or print your CV
            </p>
          </div>
          <button
            onClick={handlePrint}
            className="flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors"
          >
            <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            Print / Save as PDF
          </button>
        </div>
      </div>

      {/* Tips */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="text-sm font-medium text-blue-900 mb-2">Printing Tips</h4>
        <ul className="text-xs text-blue-800 space-y-1">
          <li>• Use Chrome or Edge for best PDF results</li>
          <li>• In print dialog, select &quot;Save as PDF&quot; as destination</li>
          <li>• Set margins to &quot;None&quot; or &quot;Minimum&quot; for full-page layouts</li>
          <li>• Enable &quot;Background graphics&quot; to preserve colors and styling</li>
        </ul>
      </div>

      {/* Preview */}
      <div className="bg-gray-100 p-8 rounded-lg print:p-0 print:bg-white">
        <div className="bg-white shadow-lg print:shadow-none">
          {renderTemplate()}
        </div>
      </div>

      {/* Print Styles */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:p-0,
          .print\\:p-0 * {
            visibility: visible;
          }
          .print\\:p-0 {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          @page {
            margin: 0;
            size: letter;
          }
        }
      `}</style>
    </div>
  )
}
