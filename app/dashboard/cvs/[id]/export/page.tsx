import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import ExportView from '@/components/cvs/ExportView'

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

  // If no CV content, redirect back to CV page
  if (!cvSections || cvSections.length === 0) {
    redirect(`/dashboard/cvs/${id}`)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <ExportView cv={cv} profile={profile} cvSections={cvSections || []} />
      </div>
    </div>
  )
}
