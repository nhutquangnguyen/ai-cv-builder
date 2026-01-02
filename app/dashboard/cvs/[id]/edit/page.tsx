import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { signout } from '@/app/auth/actions'
import Link from 'next/link'
import CVEditor from '@/components/cvs/CVEditor'
import CVTabs from '@/components/cvs/CVTabs'

export default async function CVEditPage({ params }: { params: Promise<{ id: string }> }) {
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

  // Fetch CV sections
  const { data: cvSections } = await supabase
    .from('cv_sections')
    .select('*, work_experiences(*), education(*), skills(*)')
    .eq('cv_id', id)
    .order('section_order', { ascending: true })

  // Fetch all user's work experiences, education, skills for selection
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
              <Link href="/dashboard/profile" className="text-xl font-bold text-gray-900">AI CV Builder</Link>
              <div className="flex space-x-4">
                <Link href="/dashboard/profile" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                  Profile
                </Link>
                <Link href="/dashboard/cvs" className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                  My CVs
                </Link>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-700">
                {profile?.full_name || user.email}
              </span>
              <form action={signout}>
                <button
                  type="submit"
                  className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                >
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link
            href={`/dashboard/cvs/${id}`}
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-2"
          >
            <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to CV Details
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">{cv.name}</h1>
          <p className="mt-1 text-sm text-gray-600">
            Edit your CV content for {cv.position_title}{cv.company_name ? ` at ${cv.company_name}` : ''}
          </p>
        </div>

        <CVTabs cvId={cv.id} />

        <CVEditor
          cv={cv}
          cvSections={cvSections || []}
          allWorkExperiences={allWorkExperiences || []}
          allEducation={allEducation || []}
          allSkills={allSkills || []}
          userProfile={profile}
        />
      </div>
    </div>
  )
}
