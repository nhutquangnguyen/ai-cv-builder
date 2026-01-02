'use client'

import { deleteCV } from '@/app/dashboard/cvs/actions'

export default function DeleteCVButton({ cvId }: { cvId: string }) {
  async function handleDelete() {
    if (confirm('Are you sure you want to delete this CV?')) {
      await deleteCV(cvId)
    }
  }

  return (
    <button
      onClick={handleDelete}
      className="inline-flex items-center px-4 py-2 border border-red-300 text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50"
    >
      Delete CV
    </button>
  )
}
