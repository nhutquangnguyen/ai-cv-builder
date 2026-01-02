'use client'

import { useState } from 'react'
import { createEducation, updateEducation, deleteEducation } from '@/app/dashboard/profile/actions'
import type { Education } from '@/lib/types/database'

export default function EducationList({ education }: { education: Education[] }) {
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  return (
    <div>
      {education.length === 0 && !isAdding ? (
        <div className="text-center py-6">
          <p className="text-sm text-gray-500">No education added yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {education.map((edu) => (
            editingId === edu.id ? (
              <EducationForm
                key={edu.id}
                education={edu}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <EducationCard
                key={edu.id}
                education={edu}
                onEdit={() => setEditingId(edu.id)}
              />
            )
          ))}
        </div>
      )}

      {isAdding ? (
        <div className="mt-6">
          <EducationForm onCancel={() => setIsAdding(false)} />
        </div>
      ) : (
        <button
          onClick={() => setIsAdding(true)}
          className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200"
        >
          + Add Education
        </button>
      )}
    </div>
  )
}

function EducationCard({
  education,
  onEdit
}: {
  education: Education
  onEdit: () => void
}) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!confirm('Are you sure you want to delete this education?')) return
    setDeleting(true)
    await deleteEducation(education.id)
  }

  const startDate = new Date(education.start_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  const endDate = education.is_current ? 'Present' : new Date(education.end_date!).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

  // Format description to render markdown-style bold and preserve line breaks
  const formatDescription = (text: string) => {
    return text.split('\n').map((line, idx) => {
      // Replace **text** with <strong>text</strong>
      const parts = line.split(/(\*\*.*?\*\*)/)
      return (
        <span key={idx}>
          {parts.map((part, i) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return <strong key={i}>{part.slice(2, -2)}</strong>
            }
            return part
          })}
          {idx < text.split('\n').length - 1 && <br />}
        </span>
      )
    })
  }

  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h3 className="text-lg font-medium text-gray-900">{education.institution_name}</h3>
          <p className="text-sm text-gray-600">{education.degree}</p>
          {education.field_of_study && (
            <p className="text-sm text-gray-600">{education.field_of_study}</p>
          )}
          <p className="text-sm text-gray-500">{education.location} • {startDate} - {endDate}</p>

          {education.grade && (
            <p className="mt-2 text-sm text-gray-700">Grade: {education.grade}</p>
          )}

          {education.description && (
            <div className="mt-2 text-sm text-gray-700">
              {formatDescription(education.description)}
            </div>
          )}
        </div>

        <div className="ml-4 flex space-x-2">
          <button
            onClick={onEdit}
            className="text-sm text-blue-600 hover:text-blue-800"
          >
            Edit
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

function EducationForm({
  education,
  onCancel
}: {
  education?: Education
  onCancel: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isCurrent, setIsCurrent] = useState(education?.is_current || false)
  const [description, setDescription] = useState(education?.description || '')
  const [enhancing, setEnhancing] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)

    // Update formData with current state value
    formData.set('description', description)

    const result = education
      ? await updateEducation(education.id, formData)
      : await createEducation(formData)

    if (result?.error) {
      setError(result.error)
      setLoading(false)
    } else {
      onCancel()
    }
  }

  async function handleEnhance(degree?: string, institution?: string, field?: string) {
    if (!description.trim()) {
      alert('Please enter some description first.')
      return
    }

    setEnhancing(true)

    try {
      const response = await fetch('/api/profile/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'education_description',
          content: description,
          context: {
            degree: degree || '',
            institution: institution || '',
            field: field || '',
          },
        }),
      })

      if (!response.ok) {
        throw new Error('Enhancement failed')
      }

      const data = await response.json()
      setDescription(data.enhanced)
    } catch (error) {
      alert('Failed to enhance content. Please try again.')
    } finally {
      setEnhancing(false)
    }
  }

  return (
    <form action={handleSubmit} className="border border-gray-300 rounded-lg p-4 bg-gray-50">
      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-4">
          <div className="text-sm text-red-800">{error}</div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">Institution Name *</label>
          <input
            type="text"
            name="institution_name"
            defaultValue={education?.institution_name}
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Degree *</label>
          <input
            type="text"
            name="degree"
            list="degree-options"
            defaultValue={education?.degree}
            placeholder="Select or type custom degree"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
          <datalist id="degree-options">
            <option value="Bachelor of Science" />
            <option value="Bachelor of Arts" />
            <option value="Bachelor of Engineering" />
            <option value="Bachelor of Business Administration" />
            <option value="Bachelor of Commerce" />
            <option value="Bachelor's Degree" />
            <option value="Master of Science" />
            <option value="Master of Arts" />
            <option value="Master of Engineering" />
            <option value="Master of Business Administration (MBA)" />
            <option value="Master's Degree" />
            <option value="Doctor of Philosophy (PhD)" />
            <option value="PhD" />
            <option value="Doctorate" />
            <option value="Associate Degree" />
            <option value="Associate of Arts" />
            <option value="Associate of Science" />
            <option value="Diploma" />
            <option value="Certificate" />
            <option value="High School Diploma" />
            <option value="Professional Degree" />
          </datalist>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Field of Study</label>
          <input
            type="text"
            name="field_of_study"
            defaultValue={education?.field_of_study || ''}
            placeholder="e.g., Computer Science, Engineering"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Location</label>
          <input
            type="text"
            name="location"
            defaultValue={education?.location || ''}
            placeholder="City, Country"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Start Date *</label>
          <input
            type="date"
            name="start_date"
            defaultValue={education?.start_date}
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">End Date</label>
          <input
            type="date"
            name="end_date"
            defaultValue={education?.end_date || ''}
            disabled={isCurrent}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 disabled:bg-gray-100"
          />
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            name="is_current"
            id="is_current_edu"
            value="true"
            checked={isCurrent}
            onChange={(e) => setIsCurrent(e.target.checked)}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="is_current_edu" className="ml-2 block text-sm text-gray-700">
            I currently study here
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Grade / GPA</label>
          <input
            type="text"
            name="grade"
            defaultValue={education?.grade || ''}
            placeholder="e.g., 3.8/4.0, First Class"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>

        <div className="sm:col-span-2">
          <div className="flex items-center justify-between mb-1">
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <button
              type="button"
              onClick={(e) => {
                const form = e.currentTarget.closest('form') as HTMLFormElement
                const degreeInput = form?.querySelector('[name="degree"]') as HTMLInputElement
                const institutionInput = form?.querySelector('[name="institution_name"]') as HTMLInputElement
                const fieldInput = form?.querySelector('[name="field_of_study"]') as HTMLInputElement
                handleEnhance(degreeInput?.value, institutionInput?.value, fieldInput?.value)
              }}
              disabled={enhancing || !description.trim()}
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
            name="description"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Relevant coursework, honors, activities, etc."
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>
      </div>

      <div className="mt-4 flex space-x-3">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Saving...' : education ? 'Update' : 'Add'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
