'use client'

import { useState } from 'react'
import { createWorkExperience, updateWorkExperience, deleteWorkExperience } from '@/app/dashboard/profile/actions'
import type { WorkExperience } from '@/lib/types/database'

export default function WorkExperienceList({ experiences }: { experiences: WorkExperience[] }) {
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  return (
    <div>
      {experiences.length === 0 && !isAdding ? (
        <div className="text-center py-6">
          <p className="text-sm text-gray-500">No work experience added yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {experiences.map((exp) => (
            editingId === exp.id ? (
              <WorkExperienceForm
                key={exp.id}
                experience={exp}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <WorkExperienceCard
                key={exp.id}
                experience={exp}
                onEdit={() => setEditingId(exp.id)}
              />
            )
          ))}
        </div>
      )}

      {isAdding ? (
        <div className="mt-6">
          <WorkExperienceForm onCancel={() => setIsAdding(false)} />
        </div>
      ) : (
        <button
          onClick={() => setIsAdding(true)}
          className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200"
        >
          + Add Work Experience
        </button>
      )}
    </div>
  )
}

function WorkExperienceCard({
  experience,
  onEdit
}: {
  experience: WorkExperience
  onEdit: () => void
}) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!confirm('Are you sure you want to delete this work experience?')) return
    setDeleting(true)
    await deleteWorkExperience(experience.id)
  }

  const startDate = new Date(experience.start_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
  const endDate = experience.is_current ? 'Present' : new Date(experience.end_date!).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })

  return (
    <div className="border border-gray-200 rounded-lg p-4">
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <h3 className="text-lg font-medium text-gray-900">{experience.position_title}</h3>
          <p className="text-sm text-gray-600">{experience.company_name}</p>
          <p className="text-sm text-gray-500">{experience.location} • {startDate} - {endDate}</p>

          {experience.description && (
            <p className="mt-2 text-sm text-gray-700">{experience.description}</p>
          )}

          {Array.isArray(experience.achievements) && experience.achievements.length > 0 && (
            <div className="mt-2">
              <p className="text-sm font-medium text-gray-700">Key Achievements:</p>
              <ul className="mt-1 list-disc list-inside text-sm text-gray-600">
                {(experience.achievements as string[]).map((achievement, idx) => (
                  <li key={idx}>{achievement}</li>
                ))}
              </ul>
            </div>
          )}

          {Array.isArray(experience.technologies) && experience.technologies.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {(experience.technologies as string[]).map((tech, idx) => (
                <span key={idx} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                  {tech}
                </span>
              ))}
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

function WorkExperienceForm({
  experience,
  onCancel
}: {
  experience?: WorkExperience
  onCancel: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [isCurrent, setIsCurrent] = useState(experience?.is_current || false)
  const [description, setDescription] = useState(experience?.description || '')
  const [achievements, setAchievements] = useState(
    Array.isArray(experience?.achievements)
      ? (experience.achievements as string[]).join('\n')
      : ''
  )
  const [enhancing, setEnhancing] = useState<'description' | 'achievements' | null>(null)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)

    // Update formData with current state values
    formData.set('description', description)
    formData.set('achievements', achievements)

    const result = experience
      ? await updateWorkExperience(experience.id, formData)
      : await createWorkExperience(formData)

    if (result?.error) {
      setError(result.error)
      setLoading(false)
    } else {
      onCancel()
    }
  }

  async function handleEnhance(type: 'description' | 'achievements', positionTitle?: string, companyName?: string) {
    const content = type === 'description' ? description : achievements

    if (!content.trim()) {
      alert(`Please enter some ${type === 'description' ? 'description' : 'achievements'} first.`)
      return
    }

    setEnhancing(type)

    try {
      const response = await fetch('/api/profile/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: type === 'description' ? 'work_description' : 'work_achievements',
          content,
          context: {
            position: positionTitle || '',
            company: companyName || '',
          },
        }),
      })

      if (!response.ok) {
        throw new Error('Enhancement failed')
      }

      const data = await response.json()

      if (type === 'description') {
        setDescription(data.enhanced)
      } else {
        setAchievements(data.enhanced)
      }
    } catch (error) {
      alert('Failed to enhance content. Please try again.')
    } finally {
      setEnhancing(null)
    }
  }

  const technologies = Array.isArray(experience?.technologies)
    ? (experience.technologies as string[]).join(', ')
    : ''

  return (
    <form action={handleSubmit} className="border border-gray-300 rounded-lg p-4 bg-gray-50">
      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-4">
          <div className="text-sm text-red-800">{error}</div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-sm font-medium text-gray-700">Position Title *</label>
          <input
            type="text"
            name="position_title"
            defaultValue={experience?.position_title}
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Company Name *</label>
          <input
            type="text"
            name="company_name"
            defaultValue={experience?.company_name}
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Location</label>
          <input
            type="text"
            name="location"
            defaultValue={experience?.location || ''}
            placeholder="City, Country"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Start Date *</label>
          <input
            type="date"
            name="start_date"
            defaultValue={experience?.start_date}
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">End Date</label>
          <input
            type="date"
            name="end_date"
            defaultValue={experience?.end_date || ''}
            disabled={isCurrent}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 disabled:bg-gray-100"
          />
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            name="is_current"
            id="is_current"
            value="true"
            checked={isCurrent}
            onChange={(e) => setIsCurrent(e.target.checked)}
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="is_current" className="ml-2 block text-sm text-gray-700">
            I currently work here
          </label>
        </div>

        <div className="sm:col-span-2">
          <div className="flex items-center justify-between mb-1">
            <label className="block text-sm font-medium text-gray-700">Description</label>
            <button
              type="button"
              onClick={(e) => {
                const form = e.currentTarget.closest('form') as HTMLFormElement
                const positionInput = form?.querySelector('[name="position_title"]') as HTMLInputElement
                const companyInput = form?.querySelector('[name="company_name"]') as HTMLInputElement
                handleEnhance('description', positionInput?.value, companyInput?.value)
              }}
              disabled={enhancing === 'description' || !description.trim()}
              className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-md text-purple-700 bg-purple-100 hover:bg-purple-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {enhancing === 'description' ? (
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
            placeholder="Brief description of your role and responsibilities..."
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>

        <div className="sm:col-span-2">
          <div className="flex items-center justify-between mb-1">
            <label className="block text-sm font-medium text-gray-700">Key Achievements (one per line)</label>
            <button
              type="button"
              onClick={(e) => {
                const form = e.currentTarget.closest('form') as HTMLFormElement
                const positionInput = form?.querySelector('[name="position_title"]') as HTMLInputElement
                const companyInput = form?.querySelector('[name="company_name"]') as HTMLInputElement
                handleEnhance('achievements', positionInput?.value, companyInput?.value)
              }}
              disabled={enhancing === 'achievements' || !achievements.trim()}
              className="inline-flex items-center px-3 py-1 text-xs font-medium rounded-md text-purple-700 bg-purple-100 hover:bg-purple-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {enhancing === 'achievements' ? (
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
            name="achievements"
            rows={3}
            value={achievements}
            onChange={(e) => setAchievements(e.target.value)}
            placeholder="Led team of 5 developers&#10;Increased performance by 40%&#10;Implemented CI/CD pipeline"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-gray-700">Technologies (comma-separated)</label>
          <input
            type="text"
            name="technologies"
            defaultValue={technologies}
            placeholder="React, Node.js, PostgreSQL, AWS"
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
          {loading ? 'Saving...' : experience ? 'Update' : 'Add'}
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
