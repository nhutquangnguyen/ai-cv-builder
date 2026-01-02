'use client'

import { useState } from 'react'
import { updateProfile } from '@/app/dashboard/profile/actions'
import type { Profile } from '@/lib/types/database'

export default function ProfileForm({ profile }: { profile: Profile | null }) {
  const [isEditing, setIsEditing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(formData: FormData) {
    setLoading(true)
    setError(null)
    const result = await updateProfile(formData)
    if (result?.error) {
      setError(result.error)
    } else {
      setIsEditing(false)
    }
    setLoading(false)
  }

  if (!isEditing && profile) {
    return (
      <div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700">Full Name</label>
            <p className="mt-1 text-sm text-gray-900">{profile.full_name || '-'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Email</label>
            <p className="mt-1 text-sm text-gray-900">{profile.email}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Phone</label>
            <p className="mt-1 text-sm text-gray-900">{profile.phone || '-'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">Location</label>
            <p className="mt-1 text-sm text-gray-900">{profile.location || '-'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">LinkedIn</label>
            <p className="mt-1 text-sm text-gray-900">{profile.linkedin_url || '-'}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700">GitHub</label>
            <p className="mt-1 text-sm text-gray-900">{profile.github_url || '-'}</p>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Website</label>
            <p className="mt-1 text-sm text-gray-900">{profile.website_url || '-'}</p>
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-gray-700">Professional Summary</label>
            <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{profile.summary || '-'}</p>
          </div>
        </div>
        <div className="mt-6">
          <button
            onClick={() => setIsEditing(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
          >
            Edit Profile
          </button>
        </div>
      </div>
    )
  }

  return (
    <form action={handleSubmit}>
      {error && (
        <div className="mb-4 rounded-md bg-red-50 p-4">
          <div className="text-sm text-red-800">{error}</div>
        </div>
      )}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        <div>
          <label htmlFor="full_name" className="block text-sm font-medium text-gray-700">
            Full Name *
          </label>
          <input
            type="text"
            name="full_name"
            id="full_name"
            defaultValue={profile?.full_name || ''}
            required
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <div>
          <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
            Phone
          </label>
          <input
            type="tel"
            name="phone"
            id="phone"
            defaultValue={profile?.phone || ''}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <div>
          <label htmlFor="location" className="block text-sm font-medium text-gray-700">
            Location
          </label>
          <input
            type="text"
            name="location"
            id="location"
            defaultValue={profile?.location || ''}
            placeholder="City, Country"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <div>
          <label htmlFor="linkedin_url" className="block text-sm font-medium text-gray-700">
            LinkedIn URL
          </label>
          <input
            type="url"
            name="linkedin_url"
            id="linkedin_url"
            defaultValue={profile?.linkedin_url || ''}
            placeholder="https://linkedin.com/in/yourprofile"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <div>
          <label htmlFor="github_url" className="block text-sm font-medium text-gray-700">
            GitHub URL
          </label>
          <input
            type="url"
            name="github_url"
            id="github_url"
            defaultValue={profile?.github_url || ''}
            placeholder="https://github.com/yourusername"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <div>
          <label htmlFor="website_url" className="block text-sm font-medium text-gray-700">
            Personal Website
          </label>
          <input
            type="url"
            name="website_url"
            id="website_url"
            defaultValue={profile?.website_url || ''}
            placeholder="https://yourwebsite.com"
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="summary" className="block text-sm font-medium text-gray-700">
            Professional Summary
          </label>
          <textarea
            name="summary"
            id="summary"
            rows={4}
            defaultValue={profile?.summary || ''}
            placeholder="A brief overview of your professional background and career objectives..."
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-blue-500 focus:outline-none focus:ring-blue-500 sm:text-sm"
          />
        </div>
      </div>

      <div className="mt-6 flex space-x-3">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Saving...' : 'Save Changes'}
        </button>
        <button
          type="button"
          onClick={() => setIsEditing(false)}
          className="inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
