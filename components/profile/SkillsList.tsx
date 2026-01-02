'use client'

import { useState } from 'react'
import { createSkill, updateSkill, deleteSkill } from '@/app/dashboard/profile/actions'
import type { Skill } from '@/lib/types/database'

const SKILL_CATEGORIES = [
  'Programming Languages',
  'Frameworks & Libraries',
  'Databases',
  'Cloud & DevOps',
  'Tools & Platforms',
  'Soft Skills',
  'Other'
]

const PROFICIENCY_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert']

export default function SkillsList({ skills }: { skills: Skill[] }) {
  const [isAdding, setIsAdding] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)

  // Group skills by category
  const groupedSkills = skills.reduce((acc, skill) => {
    const category = skill.category || 'Other'
    if (!acc[category]) {
      acc[category] = []
    }
    acc[category].push(skill)
    return acc
  }, {} as Record<string, Skill[]>)

  return (
    <div>
      {skills.length === 0 && !isAdding ? (
        <div className="text-center py-6">
          <p className="text-sm text-gray-500">No skills added yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedSkills).map(([category, categorySkills]) => (
            <div key={category}>
              <h3 className="text-sm font-medium text-gray-700 mb-3">{category}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {categorySkills.map((skill) => (
                  editingId === skill.id ? (
                    <div key={skill.id} className="sm:col-span-2 lg:col-span-3">
                      <SkillForm
                        skill={skill}
                        onCancel={() => setEditingId(null)}
                      />
                    </div>
                  ) : (
                    <SkillCard
                      key={skill.id}
                      skill={skill}
                      onEdit={() => setEditingId(skill.id)}
                    />
                  )
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {isAdding ? (
        <div className="mt-6">
          <SkillForm onCancel={() => setIsAdding(false)} />
        </div>
      ) : (
        <button
          onClick={() => setIsAdding(true)}
          className="mt-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-700 bg-blue-100 hover:bg-blue-200"
        >
          + Add Skill
        </button>
      )}
    </div>
  )
}

function SkillCard({
  skill,
  onEdit
}: {
  skill: Skill
  onEdit: () => void
}) {
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    if (!confirm('Are you sure you want to delete this skill?')) return
    setDeleting(true)
    await deleteSkill(skill.id)
  }

  return (
    <div className="border border-gray-200 rounded-lg p-3 hover:border-blue-300 transition-colors">
      <div className="flex justify-between items-start">
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-medium text-gray-900 truncate">{skill.name}</h4>
          {skill.proficiency_level && (
            <p className="text-xs text-gray-500">{skill.proficiency_level}</p>
          )}
          {skill.years_of_experience && (
            <p className="text-xs text-gray-500">{skill.years_of_experience} years</p>
          )}
        </div>
        <div className="ml-2 flex space-x-1">
          <button
            onClick={onEdit}
            className="text-xs text-blue-600 hover:text-blue-800"
          >
            Edit
          </button>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="text-xs text-red-600 hover:text-red-800 disabled:opacity-50"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  )
}

function SkillForm({
  skill,
  onCancel
}: {
  skill?: Skill
  onCancel: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)

    const result = skill
      ? await updateSkill(skill.id, formData)
      : await createSkill(formData)

    if (result?.error) {
      setError(result.error)
      setLoading(false)
    } else {
      onCancel()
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
          <label className="block text-sm font-medium text-gray-700">Skill Name *</label>
          <input
            type="text"
            name="name"
            defaultValue={skill?.name}
            placeholder="e.g., Python, Project Management"
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Category</label>
          <select
            name="category"
            defaultValue={skill?.category || ''}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          >
            <option value="">Select a category</option>
            {SKILL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Proficiency Level</label>
          <select
            name="proficiency_level"
            defaultValue={skill?.proficiency_level || ''}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500"
          >
            <option value="">Select level</option>
            {PROFICIENCY_LEVELS.map((level) => (
              <option key={level} value={level}>{level}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">Years of Experience</label>
          <input
            type="number"
            name="years_of_experience"
            min="0"
            max="50"
            defaultValue={skill?.years_of_experience || ''}
            placeholder="e.g., 3"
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
          {loading ? 'Saving...' : skill ? 'Update' : 'Add'}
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
