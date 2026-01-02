'use client'

import { useState } from 'react'
import type { CV, Profile } from '@/lib/types/database'
import CVExporter from './CVExporter'
import TemplateExporter from './TemplateExporter'

type ExportMode = 'simple' | 'template'

export default function ExportManager({
  cv,
  cvSections,
  userProfile,
}: {
  cv: CV
  cvSections: any[]
  userProfile: Profile | null
}) {
  const [mode, setMode] = useState<ExportMode>('template')

  return (
    <div>
      {/* Mode Selector */}
      <div className="mb-6">
        <div className="bg-white shadow rounded-lg p-1 inline-flex">
          <button
            onClick={() => setMode('template')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === 'template'
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:text-gray-900'
            }`}
          >
            Professional Templates
          </button>
          <button
            onClick={() => setMode('simple')}
            className={`px-6 py-2 rounded-md text-sm font-medium transition-colors ${
              mode === 'simple'
                ? 'bg-blue-600 text-white'
                : 'text-gray-700 hover:text-gray-900'
            }`}
          >
            Simple Formats
          </button>
        </div>
        <p className="mt-2 text-sm text-gray-600">
          {mode === 'template'
            ? 'Choose from professionally designed templates and print to PDF'
            : 'Export as plain text, markdown, or HTML for easy copying and pasting'}
        </p>
      </div>

      {/* Content */}
      {mode === 'template' ? (
        <TemplateExporter cv={cv} cvSections={cvSections} userProfile={userProfile} />
      ) : (
        <CVExporter cv={cv} cvSections={cvSections} userProfile={userProfile} />
      )}
    </div>
  )
}
