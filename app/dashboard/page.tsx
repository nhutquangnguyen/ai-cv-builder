import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import UserMenu from '@/components/UserMenu'

export default async function DashboardPage() {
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

  // Fetch CVs with match recommendations
  const { data: cvs } = await supabase
    .from('cvs')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  // Fetch match scores for each CV
  const cvsWithScores = await Promise.all(
    (cvs || []).map(async (cv) => {
      const { data: recommendation } = await supabase
        .from('match_recommendations')
        .select('overall_score')
        .eq('cv_id', cv.id)
        .single()

      return {
        ...cv,
        match_score: recommendation?.overall_score || null
      }
    })
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center space-x-8">
              <Link href="/dashboard" className="text-xl font-bold text-gray-900">AI CV Builder</Link>
              <div className="flex space-x-4">
                <Link href="/dashboard" className="bg-gray-100 text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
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
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">My CVs</h1>
            <p className="mt-2 text-sm text-gray-600">
              Create and manage tailored CVs for different job applications.
            </p>
          </div>
          <Link
            href="/dashboard/cvs/create"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            + Create New CV
          </Link>
        </div>

        {!cvsWithScores || cvsWithScores.length === 0 ? (
          <div className="bg-white shadow rounded-lg p-12 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <h3 className="mt-2 text-lg font-medium text-gray-900">No CVs Yet</h3>
            <p className="mt-2 text-sm text-gray-600 max-w-md mx-auto">
              You haven&apos;t created any CVs. Get started by creating your first tailored CV for a specific job.
            </p>
            <div className="mt-6">
              <Link
                href="/dashboard/cvs/create"
                className="inline-flex items-center px-6 py-3 border border-transparent shadow-sm text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                Create Your First CV
              </Link>
            </div>
            <div className="mt-8 text-left max-w-md mx-auto bg-blue-50 rounded-lg p-4">
              <h4 className="text-sm font-medium text-blue-900 mb-2">How it works:</h4>
              <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                <li>Enter job details and description</li>
                <li>Get AI analysis and match score</li>
                <li>Generate tailored content</li>
                <li>Export as professional PDF</li>
              </ol>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {cvsWithScores.map((cv) => (
              <Link
                key={cv.id}
                href={`/dashboard/cvs/${cv.id}`}
                className="block bg-white shadow rounded-lg hover:shadow-md transition-shadow overflow-hidden"
              >
                <div className="p-6">
                  <div className="flex items-start">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <svg className="h-6 w-6 text-blue-600 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <h3 className="text-xl font-semibold text-gray-900">
                          {cv.name}
                        </h3>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">
                        {cv.position_title}{cv.company_name ? ` at ${cv.company_name}` : ''}
                      </p>
                      <p className="text-xs text-gray-500">
                        Created {new Date(cv.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>

                      {cv.match_score && (
                        <div className="mt-4 flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <div className={`text-2xl font-bold ${
                              cv.match_score >= 75 ? 'text-green-600' :
                              cv.match_score >= 50 ? 'text-yellow-600' :
                              'text-red-600'
                            }`}>
                              {Math.round(cv.match_score)}%
                            </div>
                            <span className="text-sm text-gray-600">match</span>
                          </div>
                          <div className="text-xs text-gray-500">
                            Last edited {new Date(cv.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
