import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import UserMenu from '@/components/UserMenu'
import CVCreateForm from '@/components/cvs/CVCreateForm'

export default async function CreateCVPage() {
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

  // Check if user has completed their profile
  const { data: workExperiences } = await supabase
    .from('work_experiences')
    .select('id')
    .eq('user_id', user.id)
    .limit(1)

  const { data: education } = await supabase
    .from('education')
    .select('id')
    .eq('user_id', user.id)
    .limit(1)

  const { data: skills } = await supabase
    .from('skills')
    .select('id')
    .eq('user_id', user.id)
    .limit(1)

  const hasProfileData = workExperiences?.length || education?.length || skills?.length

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

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Create New CV</h1>
          <p className="mt-2 text-sm text-gray-600">
            Provide job details and we&apos;ll help you create a tailored CV with AI-powered recommendations.
          </p>
        </div>

        {!hasProfileData && (
          <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">
                  Complete your profile first
                </h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <p>
                    You haven&apos;t added any work experience, education, or skills yet. To get the best results, please{' '}
                    <Link href="/dashboard/profile" className="font-medium underline">
                      complete your profile
                    </Link>{' '}
                    before creating a CV.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-5">
            <CVCreateForm />
          </div>
        </div>

        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-sm font-medium text-blue-900 mb-2">How it works:</h3>
          <ol className="list-decimal list-inside space-y-2 text-sm text-blue-800">
            <li>Enter the job details and paste the job description</li>
            <li>Our AI will analyze the requirements and match them with your profile</li>
            <li>You&apos;ll receive a match score and personalized recommendations</li>
            <li>Customize the generated CV content and select a template</li>
            <li>Export your CV as a PDF and apply!</li>
          </ol>
        </div>
      </div>
    </div>
  )
}
