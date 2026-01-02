import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import UserMenu from '@/components/UserMenu'
import UnifiedCVView from '@/components/cvs/UnifiedCVView'
import DeleteCVButton from '@/components/cvs/DeleteCVButton'
import ExportButton from '@/components/cvs/ExportButton'

export default async function CVDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/auth/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  // Fetch CV data
  const { data: cv } = await supabase
    .from('cvs')
    .select('*')
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (!cv) {
    redirect('/dashboard/cvs')
  }

  // Fetch analysis if it exists
  const { data: analysis } = await supabase
    .from('job_analyses')
    .select('*')
    .eq('cv_id', id)
    .single()

  // Fetch recommendations if they exist
  const { data: recommendations } = await supabase
    .from('match_recommendations')
    .select('*')
    .eq('cv_id', id)
    .single()

  // Fetch CV sections
  const { data: cvSections } = await supabase
    .from('cv_sections')
    .select('*, work_experiences(*), education(*), skills(*)')
    .eq('cv_id', id)
    .order('section_order', { ascending: true })

  // Fetch all user's work experiences, education, skills for editing
  const { data: allWorkExperiences } = await supabase
    .from('work_experiences')
    .select('*')
    .eq('user_id', user.id)
    .order('start_date', { ascending: false })

  const { data: allEducation } = await supabase
    .from('education')
    .select('*')
    .eq('user_id', user.id)
    .order('start_date', { ascending: false })

  const { data: allSkills } = await supabase
    .from('skills')
    .select('*')
    .eq('user_id', user.id)

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-8">
              <Link href="/dashboard" className="text-xl font-bold text-gray-900">AI CV Builder</Link>
              <div className="flex space-x-4">
                <Link href="/dashboard" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                  My CVs
                </Link>
                <Link href="/dashboard/profile" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                  Profile
                </Link>
              </div>
            </div>
            <div className="flex items-center">
              <UserMenu fullName={profile?.full_name || null} email={user.email || ''} />
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Link
              href="/dashboard"
              className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-2"
            >
              <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              My CVs
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">{cv.name}</h1>
            <p className="mt-1 text-sm text-gray-600">
              {cv.position_title}{cv.company_name ? ` at ${cv.company_name}` : ''}
            </p>
          </div>

          <div className="flex space-x-3">
            <ExportButton cvId={cv.id} hasContent={cvSections && cvSections.length > 0} />
          </div>
        </div>

        <UnifiedCVView
          cv={cv}
          profile={profile}
          analysis={analysis}
          recommendations={recommendations}
          cvSections={cvSections || []}
          allWorkExperiences={allWorkExperiences || []}
          allEducation={allEducation || []}
          allSkills={allSkills || []}
        />

        {/* Delete CV Section at Bottom */}
        <div className="mt-12 border-t border-gray-200 pt-8">
          <div className="bg-white shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Delete CV</h3>
            <p className="text-sm text-gray-600 mb-4">
              Once you delete this CV, it cannot be recovered. All associated data will be permanently removed.
            </p>
            <DeleteCVButton cvId={cv.id} />
          </div>
        </div>
      </div>
    </div>
  )
}
