'use client'

import { useState } from 'react'
import { createCV } from '@/app/dashboard/cvs/actions'

export default function CVCreateForm() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)

    // Validate job description length
    const jobDescription = formData.get('job_description') as string
    if (jobDescription.length < 100) {
      setError('Please provide a more detailed job description (at least 100 characters)')
      setLoading(false)
      return
    }

    const result = await createCV(formData)
    if (result?.error) {
      setError(result.error)
      setLoading(false)
    }
    // If successful, the action will redirect automatically
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-md bg-red-50 p-4">
          <div className="text-sm text-red-800">{error}</div>
        </div>
      )}

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">
          CV Name *
        </label>
        <p className="mt-1 text-sm text-gray-500">
          Give this CV a memorable name (e.g., &quot;Data Scientist - Google&quot;, &quot;Backend Engineer - Stripe&quot;)
        </p>
        <input
          type="text"
          name="name"
          id="name"
          required
          placeholder="Data Scientist - Google"
          className="mt-2 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
        />
      </div>

      <div>
        <label htmlFor="position_title" className="block text-sm font-medium text-gray-700">
          Position Title *
        </label>
        <input
          type="text"
          name="position_title"
          id="position_title"
          required
          placeholder="Senior Data Scientist"
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
        />
      </div>

      <div>
        <label htmlFor="company_name" className="block text-sm font-medium text-gray-700">
          Company Name
        </label>
        <input
          type="text"
          name="company_name"
          id="company_name"
          placeholder="Google"
          className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
        />
      </div>

      <div>
        <label htmlFor="job_description" className="block text-sm font-medium text-gray-700">
          Job Description *
        </label>
        <p className="mt-1 text-sm text-gray-500">
          Paste the complete job description here. The more details you provide, the better our AI can analyze and match your profile.
        </p>
        <textarea
          name="job_description"
          id="job_description"
          rows={12}
          required
          placeholder="About the role:&#10;We are seeking an experienced Data Scientist...&#10;&#10;Responsibilities:&#10;- Develop and deploy machine learning models&#10;- Analyze large datasets to extract insights&#10;- Collaborate with cross-functional teams&#10;&#10;Requirements:&#10;- 5+ years of experience in data science&#10;- Strong proficiency in Python and SQL&#10;- Experience with ML frameworks (TensorFlow, PyTorch)&#10;- Master's degree in Computer Science, Statistics, or related field"
          className="mt-2 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm font-mono text-xs"
        />
        <p className="mt-2 text-xs text-gray-500">
          Minimum 100 characters required
        </p>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <button
          type="button"
          onClick={() => window.history.back()}
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center px-6 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Creating...' : 'Create CV & Analyze'}
        </button>
      </div>
    </form>
  )
}
