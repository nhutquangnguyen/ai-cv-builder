'use client'

import type { CV, Profile } from '@/lib/types/database'

export default function ProfessionalTemplate({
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
    <div className="bg-white max-w-[8.5in] mx-auto" style={{ fontFamily: 'Georgia, serif' }}>
      {/* Header with accent color */}
      <div className="bg-gradient-to-r from-slate-700 to-slate-900 text-white p-8 mb-6">
        <h1 className="text-4xl font-serif font-bold mb-3">
          {userProfile?.full_name || 'Your Name'}
        </h1>
        <div className="text-sm space-x-4 text-slate-200">
          <span>{userProfile?.email || 'your.email@example.com'}</span>
          {userProfile?.phone && (
            <>
              <span>•</span>
              <span>{userProfile.phone}</span>
            </>
          )}
          {userProfile?.location && (
            <>
              <span>•</span>
              <span>{userProfile.location}</span>
            </>
          )}
        </div>
        {(userProfile?.linkedin_url || userProfile?.github_url) && (
          <div className="text-sm mt-2 space-x-4 text-slate-200">
            {userProfile?.linkedin_url && <span>LinkedIn: {userProfile.linkedin_url}</span>}
            {userProfile?.github_url && <span>GitHub: {userProfile.github_url}</span>}
          </div>
        )}
      </div>

      <div className="px-8 pb-8">
        {/* Professional Summary */}
        {summarySections.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-serif font-bold text-slate-800 mb-3 pb-2 border-b-2 border-slate-300">
              Professional Summary
            </h2>
            <p className="text-sm text-gray-700 leading-relaxed italic">
              {summarySections[0].custom_content}
            </p>
          </div>
        )}

        {/* Work Experience */}
        {experienceSections.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-serif font-bold text-slate-800 mb-4 pb-2 border-b-2 border-slate-300">
              Professional Experience
            </h2>
            <div className="space-y-5">
              {experienceSections.map((section, idx) => {
                const exp = section.work_experiences
                if (!exp) return null
                return (
                  <div key={idx} className="relative pl-6 border-l-2 border-slate-300">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-slate-700"></div>
                    <div className="mb-1">
                      <h3 className="text-lg font-serif font-semibold text-slate-900">
                        {section.custom_title || exp.position_title}
                      </h3>
                      <div className="text-sm font-medium text-slate-700">
                        {exp.company_name}
                      </div>
                      <div className="text-xs text-gray-600 mt-1">
                        {exp.location || 'Remote'} • {new Date(exp.start_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} - {exp.is_current ? 'Present' : new Date(exp.end_date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                      </div>
                    </div>
                    {section.custom_content && (
                      <div className="text-sm text-gray-700 leading-relaxed mt-2 whitespace-pre-wrap">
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
            <h2 className="text-xl font-serif font-bold text-slate-800 mb-4 pb-2 border-b-2 border-slate-300">
              Education
            </h2>
            <div className="space-y-4">
              {educationSections.map((section, idx) => {
                const edu = section.education
                if (!edu) return null
                return (
                  <div key={idx} className="pl-6 border-l-2 border-slate-300 relative">
                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-slate-700"></div>
                    <h3 className="text-base font-serif font-semibold text-slate-900">
                      {edu.degree}{edu.field_of_study ? ` in ${edu.field_of_study}` : ''}
                    </h3>
                    <div className="text-sm font-medium text-slate-700">
                      {edu.institution_name}
                    </div>
                    <div className="text-xs text-gray-600 mt-1">
                      {edu.location ? `${edu.location} • ` : ''}{new Date(edu.start_date).getFullYear()} - {edu.is_current ? 'Present' : new Date(edu.end_date).getFullYear()}
                    </div>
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

        {/* Skills */}
        {skillSections.length > 0 && (
          <div className="mb-6">
            <h2 className="text-xl font-serif font-bold text-slate-800 mb-4 pb-2 border-b-2 border-slate-300">
              Skills & Expertise
            </h2>
            <div className="space-y-3">
              {skillSections.map((section, idx) => {
                const skills = section.custom_data?.skills || []
                return (
                  <div key={idx}>
                    <div className="text-sm font-semibold text-slate-800 mb-2">
                      {section.custom_title}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {skills.map((skill: string, skillIdx: number) => (
                        <span
                          key={skillIdx}
                          className="px-3 py-1 bg-slate-100 text-slate-700 text-xs rounded-sm border border-slate-300"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
