'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export async function createCV(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const cvData = {
    user_id: user.id,
    name: formData.get('name') as string,
    position_title: formData.get('position_title') as string,
    company_name: formData.get('company_name') as string,
    job_description: formData.get('job_description') as string,
    status: 'draft',
  }

  const { data: cv, error } = await supabase
    .from('cvs')
    .insert(cvData)
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/cvs')
  redirect(`/dashboard/cvs/${cv.id}`)
}

export async function updateCV(id: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const cvData = {
    name: formData.get('name') as string,
    position_title: formData.get('position_title') as string,
    company_name: formData.get('company_name') as string,
    job_description: formData.get('job_description') as string,
  }

  const { error } = await supabase
    .from('cvs')
    .update(cvData)
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/dashboard/cvs/${id}`)
  return { success: true }
}

export async function deleteCV(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('cvs')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/cvs')
  redirect('/dashboard/cvs')
}

export async function updateCVStatus(id: string, status: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('cvs')
    .update({ status })
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/dashboard/cvs/${id}`)
  return { success: true }
}
