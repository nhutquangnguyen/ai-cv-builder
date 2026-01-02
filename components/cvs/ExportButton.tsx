'use client'

import { useRouter } from 'next/navigation'

export default function ExportButton({ cvId, hasContent }: { cvId: string; hasContent: boolean }) {
  const router = useRouter()

  function handleExport() {
    router.push(`/dashboard/cvs/${cvId}/export`)
  }

  return (
    <button
      onClick={handleExport}
      disabled={!hasContent}
      className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      title={!hasContent ? 'Generate CV content first' : 'Export to PDF'}
    >
      <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
      </svg>
      Export
    </button>
  )
}
