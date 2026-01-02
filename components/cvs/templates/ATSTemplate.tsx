'use client'

import type { CV, Profile } from '@/lib/types/database'

export default function ATSTemplate({
  cv,
  cvSections,
  userProfile,
}: {
  cv: CV
  cvSections: any[]
  userProfile: Profile | null
}) {
  const summarySections = cvSections.filter(s => s.section_type === 'summary')
  const experienceSections = cvSections.filter(s => s.section_type === 'experience')
  const educationSections = cvSections.filter(s => s.section_type === 'education')
  const skillSections = cvSections.filter(s => s.section_type === 'skill')

  return (
    <div className="bg-white p-12 max-w-[8.5in] mx-auto" style={{ fontFamily: 'Arial, sans-serif' }}>
      {/* Header - Simple and ATS-friendly */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 uppercase tracking-wide">
          {userProfile?.full_name || 'Your Name'}
        </h1>
        <div className="text-sm text-gray-700 space-y-1">
          <div>{userProfile?.email || 'your.email@example.com'}</div>
          {userProfile?.phone && <div>{userProfile.phone}</div>}
          {userProfile?.location && <div>{userProfile.location}</div>}
          {userProfile?.linkedin_url && <div>LinkedIn: {userProfile.linkedin_url}</div>}
          {userProfile?.github_url && <div>GitHub: {userProfile.github_url}</div>}
        </div>
      </div>

      {/* Professional Summary */}
      {summarySections.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-3 uppercase border-b-2 border-gray-900 pb-1">
            Professional Summary
          </h2>
          <p className="text-sm text-gray-800 leading-relaxed">
            {summarySections[0].custom_content}
          </p>
        </div>
      )}

      {/* Work Experience */}
      {experienceSections.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-3 uppercase border-b-2 border-gray-900 pb-1">
            Work Experience
          </h2>
          <div className="space-y-4">
            {experienceSections.map((section, idx) => {
              const exp = section.work_experiences
              if (!exp) return null
              return (
                <div key={idx}>
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="text-base font-bold text-gray-900">
                      {section.custom_title || exp.position_title}
                    </h3>
                    <span className="text-sm text-gray-700">
                      {new Date(exp.start_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} - {exp.is_current ? 'Present' : new Date(exp.end_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <div className="text-sm text-gray-700 mb-2">
                    {exp.company_name} • {exp.location || 'Remote'}
                  </div>
                  {section.custom_content && (
                    <div className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                      {section.custom_content}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Education */}
      {educationSections.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-3 uppercase border-b-2 border-gray-900 pb-1">
            Education
          </h2>
          <div className="space-y-3">
            {educationSections.map((section, idx) => {
              const edu = section.education
              if (!edu) return null
              return (
                <div key={idx}>
                  <div className="flex justify-between items-baseline mb-1">
                    <h3 className="text-base font-bold text-gray-900">
                      {edu.degree}{edu.field_of_study ? ` in ${edu.field_of_study}` : ''}
                    </h3>
                    <span className="text-sm text-gray-700">
                      {new Date(edu.start_date).getFullYear()} - {edu.is_current ? 'Present' : new Date(edu.end_date).getFullYear()}
                    </span>
                  </div>
                  <div className="text-sm text-gray-700">
                    {edu.institution_name}{edu.location ? ` • ${edu.location}` : ''}
                  </div>
                  {section.custom_content && (
                    <div className="text-sm text-gray-800 mt-1">
                      {section.custom_content}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Skills */}
      {skillSections.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-3 uppercase border-b-2 border-gray-900 pb-1">
            Skills
          </h2>
          <div className="space-y-2">
            {skillSections.map((section, idx) => {
              const skills = section.custom_data?.skills || []
              return (
                <div key={idx} className="text-sm">
                  <span className="font-bold text-gray-900">{section.custom_title}:</span>{' '}
                  <span className="text-gray-800">{skills.join(', ')}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
