'use client'

import type { CV, Profile } from '@/lib/types/database'

export default function ModernTemplate({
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
    <div className="bg-white max-w-[8.5in] mx-auto" style={{ fontFamily: "'Inter', 'Segoe UI', sans-serif" }}>
      <div className="grid grid-cols-3 gap-0">
        {/* Left Sidebar */}
        <div className="col-span-1 bg-gradient-to-b from-blue-600 to-blue-800 text-white p-6">
          <div className="mb-6">
            <div className="w-24 h-24 rounded-full bg-white/20 flex items-center justify-center text-4xl font-bold mb-3">
              {(userProfile?.full_name || 'YN').split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
            </div>
            <h1 className="text-2xl font-bold mb-1 leading-tight">
              {userProfile?.full_name || 'Your Name'}
            </h1>
          </div>

          {/* Contact Info */}
          <div className="mb-6">
            <h2 className="text-sm font-bold uppercase tracking-wider mb-3 text-blue-200">
              Contact
            </h2>
            <div className="space-y-2 text-xs">
              <div className="flex items-start">
                <svg className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                  <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                </svg>
                <span className="break-all">{userProfile?.email || 'your.email@example.com'}</span>
              </div>
              {userProfile?.phone && (
                <div className="flex items-center">
                  <svg className="w-4 h-4 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                  </svg>
                  <span>{userProfile.phone}</span>
                </div>
              )}
              {userProfile?.location && (
                <div className="flex items-start">
                  <svg className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                  </svg>
                  <span>{userProfile.location}</span>
                </div>
              )}
              {userProfile?.linkedin_url && (
                <div className="flex items-start">
                  <svg className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 0C4.477 0 0 4.477 0 10s4.477 10 10 10 10-4.477 10-10S15.523 0 10 0zM7.5 14H5.5V7.5h2V14zm-1-7.5c-.69 0-1.25-.56-1.25-1.25S5.81 4 6.5 4s1.25.56 1.25 1.25S7.19 6.5 6.5 6.5zM15 14h-2v-3.5c0-1.38-1.12-2.5-2.5-2.5S8 9.12 8 10.5V14H6V7.5h2v1c.5-.75 1.5-1.5 2.5-1.5 1.93 0 3.5 1.57 3.5 3.5V14z"/>
                  </svg>
                  <span className="break-all text-xs">{userProfile.linkedin_url.replace('https://', '').replace('http://', '')}</span>
                </div>
              )}
              {userProfile?.github_url && (
                <div className="flex items-start">
                  <svg className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 0C4.477 0 0 4.484 0 10.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0110 4.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.203 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.942.359.31.678.921.678 1.856 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0020 10.017C20 4.484 15.522 0 10 0z" clipRule="evenodd" />
                  </svg>
                  <span className="break-all text-xs">{userProfile.github_url.replace('https://', '').replace('http://', '')}</span>
                </div>
              )}
            </div>
          </div>

          {/* Skills in Sidebar */}
          {skillSections.length > 0 && (
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider mb-3 text-blue-200">
                Skills
              </h2>
              <div className="space-y-3">
                {skillSections.map((section, idx) => {
                  const skills = section.custom_data?.skills || []
                  return (
                    <div key={idx}>
                      <div className="text-xs font-semibold mb-2 text-blue-100">
                        {section.custom_title}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {skills.map((skill: string, skillIdx: number) => (
                          <div
                            key={skillIdx}
                            className="px-3 py-1.5 bg-white/20 text-white text-xs rounded-full"
                            style={{ lineHeight: '1' }}
                          >
                            {skill}
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Content */}
        <div className="col-span-2 p-8">
          {/* Professional Summary */}
          {summarySections.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-3 flex items-center">
                <span className="w-1 h-6 bg-blue-600 mr-3"></span>
                About Me
              </h2>
              <p className="text-sm text-gray-700 leading-relaxed">
                {summarySections[0].custom_content}
              </p>
            </div>
          )}

          {/* Work Experience */}
          {experienceSections.length > 0 && (
            <div className="mb-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <span className="w-1 h-6 bg-blue-600 mr-3"></span>
                Experience
              </h2>
              <div className="space-y-5">
                {experienceSections.map((section, idx) => {
                  const exp = section.work_experiences
                  if (!exp) return null
                  return (
                    <div key={idx} className="relative">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="text-base font-bold text-gray-900">
                          {section.custom_title || exp.position_title}
                        </h3>
                        <span className="text-xs text-gray-600 whitespace-nowrap ml-4">
                          {new Date(exp.start_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} - {exp.is_current ? 'Present' : new Date(exp.end_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                      <div className="text-sm font-medium text-blue-700 mb-1">
                        {exp.company_name}
                      </div>
                      <div className="text-xs text-gray-500 mb-2">
                        {exp.location || 'Remote'}
                      </div>
                      {section.custom_content && (
                        <div className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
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
              <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                <span className="w-1 h-6 bg-blue-600 mr-3"></span>
                Education
              </h2>
              <div className="space-y-4">
                {educationSections.map((section, idx) => {
                  const edu = section.education
                  if (!edu) return null
                  return (
                    <div key={idx}>
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="text-base font-bold text-gray-900">
                          {edu.degree}{edu.field_of_study ? ` in ${edu.field_of_study}` : ''}
                        </h3>
                        <span className="text-xs text-gray-600 whitespace-nowrap ml-4">
                          {new Date(edu.start_date).getFullYear()} - {edu.is_current ? 'Present' : new Date(edu.end_date).getFullYear()}
                        </span>
                      </div>
                      <div className="text-sm font-medium text-blue-700">
                        {edu.institution_name}
                      </div>
                      {edu.location && (
                        <div className="text-xs text-gray-500">
                          {edu.location}
                        </div>
                      )}
                      {section.custom_content && (
                        <div className="text-sm text-gray-700 mt-1">
                          {section.custom_content}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
