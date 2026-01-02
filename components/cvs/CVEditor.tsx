'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { CV, CVSection, WorkExperience, Education, Skill, Profile } from '@/lib/types/database'

export default function CVEditor({
  cv,
  cvSections,
  allWorkExperiences,
  allEducation,
  allSkills,
  userProfile,
}: {
  cv: CV
  cvSections: any[]
  allWorkExperiences: WorkExperience[]
  allEducation: Education[]
  allSkills: Skill[]
  userProfile: Profile | null
}) {
  const [sections, setSections] = useState(cvSections)
  const [editingSection, setEditingSection] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const summarySections = sections.filter(s => s.section_type === 'summary')
  const experienceSections = sections.filter(s => s.section_type === 'experience')
  const educationSections = sections.filter(s => s.section_type === 'education')
  const skillSections = sections.filter(s => s.section_type === 'skill')

  async function handleSaveSection(sectionId: string, updates: any) {
    setSaving(true)
    try {
      const response = await fetch(`/api/cvs/${cv.id}/sections/${sectionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      })

      if (!response.ok) throw new Error('Failed to save')

      const updated = sections.map(s =>
        s.id === sectionId ? { ...s, ...updates } : s
      )
      setSections(updated)
      setEditingSection(null)
    } catch (error) {
      alert('Failed to save changes')
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteSection(sectionId: string) {
    if (!confirm('Remove this section from the CV?')) return

    try {
      const response = await fetch(`/api/cvs/${cv.id}/sections/${sectionId}`, {
        method: 'DELETE',
      })

      if (!response.ok) throw new Error('Failed to delete')

      setSections(sections.filter(s => s.id !== sectionId))
    } catch (error) {
      alert('Failed to delete section')
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Editor Panel */}
      <div className="lg:col-span-2 space-y-6">
        {/* Professional Summary */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Professional Summary</h2>
          </div>
          <div className="px-6 py-4">
            {summarySections.length === 0 ? (
              <p className="text-sm text-gray-500">No summary yet. Generate CV content first.</p>
            ) : (
              summarySections.map(section => (
                <SummarySection
                  key={section.id}
                  section={section}
                  isEditing={editingSection === section.id}
                  onEdit={() => setEditingSection(section.id)}
                  onSave={(content: string) => handleSaveSection(section.id, { custom_content: content })}
                  onCancel={() => setEditingSection(null)}
                  saving={saving}
                />
              ))
            )}
          </div>
        </div>

        {/* Work Experience */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Work Experience</h2>
          </div>
          <div className="px-6 py-4 space-y-4">
            {experienceSections.length === 0 ? (
              <p className="text-sm text-gray-500">No experiences selected. Generate CV content first.</p>
            ) : (
              experienceSections.map(section => (
                <ExperienceSection
                  key={section.id}
                  section={section}
                  workExperience={allWorkExperiences.find(w => w.id === section.work_experience_id)}
                  isEditing={editingSection === section.id}
                  onEdit={() => setEditingSection(section.id)}
                  onSave={(updates: { custom_title?: string; custom_content?: string }) => handleSaveSection(section.id, updates)}
                  onDelete={() => handleDeleteSection(section.id)}
                  onCancel={() => setEditingSection(null)}
                  saving={saving}
                />
              ))
            )}
          </div>
        </div>

        {/* Education */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Education</h2>
          </div>
          <div className="px-6 py-4 space-y-4">
            {educationSections.length === 0 ? (
              <p className="text-sm text-gray-500">No education selected. Generate CV content first.</p>
            ) : (
              educationSections.map(section => (
                <EducationSection
                  key={section.id}
                  section={section}
                  education={allEducation.find(e => e.id === section.education_id)}
                  isEditing={editingSection === section.id}
                  onEdit={() => setEditingSection(section.id)}
                  onSave={(updates: { custom_title?: string; custom_content?: string }) => handleSaveSection(section.id, updates)}
                  onDelete={() => handleDeleteSection(section.id)}
                  onCancel={() => setEditingSection(null)}
                  saving={saving}
                />
              ))
            )}
          </div>
        </div>

        {/* Skills */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Skills</h2>
          </div>
          <div className="px-6 py-4 space-y-4">
            {skillSections.length === 0 ? (
              <p className="text-sm text-gray-500">No skills selected. Generate CV content first.</p>
            ) : (
              skillSections.map(section => (
                <SkillSection
                  key={section.id}
                  section={section}
                  isEditing={editingSection === section.id}
                  onEdit={() => setEditingSection(section.id)}
                  onSave={(updates: { custom_title?: string; custom_content?: string }) => handleSaveSection(section.id, updates)}
                  onDelete={() => handleDeleteSection(section.id)}
                  onCancel={() => setEditingSection(null)}
                  saving={saving}
                />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Actions Panel */}
      <div className="space-y-6">
        <div className="bg-white shadow rounded-lg p-6">
          <h3 className="text-sm font-medium text-gray-900 mb-4">Actions</h3>
          <div className="space-y-3">
            <Link
              href={`/dashboard/cvs/${cv.id}/preview`}
              className="block w-full text-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
            >
              Preview CV
            </Link>
            <Link
              href={`/dashboard/cvs/${cv.id}/export`}
              className="block w-full text-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
            >
              Export CV
            </Link>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="text-sm font-medium text-blue-900 mb-2">Editing Tips</h4>
          <ul className="text-xs text-blue-800 space-y-1">
            <li>• Click &quot;Edit&quot; on any section to modify it</li>
            <li>• Tailor descriptions to match job requirements</li>
            <li>• Use action verbs and quantify achievements</li>
            <li>• Keep it concise and relevant</li>
            <li>• Remove sections that don&apos;t add value</li>
          </ul>
        </div>
      </div>
    </div>
  )
}

function SummarySection({
  section,
  isEditing,
  onEdit,
  onSave,
  onCancel,
  saving,
}: any) {
  const [content, setContent] = useState(section.custom_content || '')

  if (!isEditing) {
    return (
      <div>
        <p className="text-sm text-gray-700 whitespace-pre-wrap">{section.custom_content}</p>
        <button
          onClick={onEdit}
          className="mt-3 text-sm text-blue-600 hover:text-blue-800"
        >
          Edit
        </button>
      </div>
    )
  }

  return (
    <div>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={4}
        className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:ring-blue-500"
      />
      <div className="mt-3 flex space-x-3">
        <button
          onClick={() => onSave(content)}
          disabled={saving}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
        <button
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 text-sm rounded-md hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}

function ExperienceSection({
  section,
  workExperience,
  isEditing,
  onEdit,
  onSave,
  onDelete,
  onCancel,
  saving,
}: any) {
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
        <button
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 text-sm rounded-md hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}

function EducationSection({
  section,
  education,
  isEditing,
  onEdit,
  onSave,
  onDelete,
  onCancel,
  saving,
}: any) {
  const [content, setContent] = useState(section.custom_content || '')

  if (!education) return null

  if (!isEditing) {
    return (
      <div className="border-l-4 border-green-500 pl-4">
        <h4 className="font-medium text-gray-900">{education.degree}</h4>
        <p className="text-sm text-gray-600">{education.institution_name}</p>
        {education.field_of_study && <p className="text-sm text-gray-600">{education.field_of_study}</p>}
        <p className="text-sm text-gray-500">
          {new Date(education.start_date).getFullYear()} -{' '}
          {education.is_current ? 'Present' : new Date(education.end_date!).getFullYear()}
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
        <label className="block text-sm font-medium text-gray-700 mb-1">Additional Details</label>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          placeholder="Optional: Relevant coursework, honors, achievements..."
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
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
        <button
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 text-sm rounded-md hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}

function SkillSection({
  section,
  isEditing,
  onEdit,
  onSave,
  onDelete,
  onCancel,
  saving,
}: any) {
  const [title, setTitle] = useState(section.custom_title || 'Skills')
  const [skillsText, setSkillsText] = useState(
    Array.isArray(section.custom_data?.skills)
      ? (section.custom_data.skills as string[]).join(', ')
      : ''
  )

  if (!isEditing) {
    return (
      <div>
        <h4 className="font-medium text-gray-900 mb-2">{section.custom_title}</h4>
        <div className="flex flex-wrap gap-2">
          {Array.isArray(section.custom_data?.skills) &&
            (section.custom_data.skills as string[]).map((skill, idx) => (
              <span
                key={idx}
                className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
              >
                {skill}
              </span>
            ))}
        </div>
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
        <label className="block text-sm font-medium text-gray-700 mb-1">Category Name</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="mb-3">
        <label className="block text-sm font-medium text-gray-700 mb-1">Skills (comma-separated)</label>
        <input
          type="text"
          value={skillsText}
          onChange={(e) => setSkillsText(e.target.value)}
          placeholder="React, Node.js, Python, AWS"
          className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm"
        />
      </div>
      <div className="flex space-x-3">
        <button
          onClick={() => onSave({
            custom_title: title,
            custom_data: { skills: skillsText.split(',').map(s => s.trim()).filter(s => s) }
          })}
          disabled={saving}
          className="px-4 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save'}
        </button>
        <button
          onClick={onCancel}
          className="px-4 py-2 border border-gray-300 text-sm rounded-md hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </div>
  )
}
