import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { signout } from '@/app/auth/actions'
import Link from 'next/link'
import TemplateExporter from '@/components/cvs/TemplateExporter'
import CVTabs from '@/components/cvs/CVTabs'

export default async function CVExportPage({ params }: { params: Promise<{ id: string }> }) {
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

  // Fetch CV sections with related data
  const { data: cvSections } = await supabase
    .from('cv_sections')
    .select('*, work_experiences(*), education(*), skills(*)')
    .eq('cv_id', id)
    .order('section_order', { ascending: true })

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
            href={`/dashboard/cvs/${id}/edit`}
            className="inline-flex items-center text-sm text-gray-600 hover:text-gray-900 mb-2"
          >
            <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Editor
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Export CV</h1>
          <p className="mt-1 text-sm text-gray-600">
            {cv.name}
          </p>
        </div>

        <CVTabs cvId={cv.id} />

        <TemplateExporter
          cv={cv}
          cvSections={cvSections || []}
          userProfile={profile}
        />
      </div>
    </div>
  )
}
