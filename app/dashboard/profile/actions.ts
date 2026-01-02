'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'

// Profile actions
export async function updateProfile(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const profileData = {
    full_name: formData.get('full_name') as string,
    phone: formData.get('phone') as string,
    location: formData.get('location') as string,
    linkedin_url: formData.get('linkedin_url') as string,
    github_url: formData.get('github_url') as string,
    website_url: formData.get('website_url') as string,
    summary: formData.get('summary') as string,
  }

  const { error } = await supabase
    .from('profiles')
    .update(profileData)
    .eq('id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/profile')
  return { success: true }
}

// Work experience actions
export async function createWorkExperience(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const achievements = formData.get('achievements') as string
  const technologies = formData.get('technologies') as string

  const experienceData = {
    user_id: user.id,
    company_name: formData.get('company_name') as string,
    position_title: formData.get('position_title') as string,
    location: formData.get('location') as string,
    start_date: formData.get('start_date') as string,
    end_date: formData.get('is_current') === 'true' ? null : (formData.get('end_date') as string),
    is_current: formData.get('is_current') === 'true',
    description: formData.get('description') as string,
    achievements: achievements ? achievements.split('\n').filter(a => a.trim()) : [],
    technologies: technologies ? technologies.split(',').map(t => t.trim()).filter(t => t) : [],
  }

  const { error } = await supabase
    .from('work_experiences')
    .insert(experienceData)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/profile')
  return { success: true }
}

export async function updateWorkExperience(id: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const achievements = formData.get('achievements') as string
  const technologies = formData.get('technologies') as string

  const experienceData = {
    company_name: formData.get('company_name') as string,
    position_title: formData.get('position_title') as string,
    location: formData.get('location') as string,
    start_date: formData.get('start_date') as string,
    end_date: formData.get('is_current') === 'true' ? null : (formData.get('end_date') as string),
    is_current: formData.get('is_current') === 'true',
    description: formData.get('description') as string,
    achievements: achievements ? achievements.split('\n').filter(a => a.trim()) : [],
    technologies: technologies ? technologies.split(',').map(t => t.trim()).filter(t => t) : [],
  }

  const { error } = await supabase
    .from('work_experiences')
    .update(experienceData)
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/profile')
  return { success: true }
}

export async function deleteWorkExperience(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('work_experiences')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/profile')
  return { success: true }
}

// Education actions
export async function createEducation(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const educationData = {
    user_id: user.id,
    institution_name: formData.get('institution_name') as string,
    degree: formData.get('degree') as string,
    field_of_study: formData.get('field_of_study') as string,
    location: formData.get('location') as string,
    start_date: formData.get('start_date') as string,
    end_date: formData.get('is_current') === 'true' ? null : (formData.get('end_date') as string),
    is_current: formData.get('is_current') === 'true',
    grade: formData.get('grade') as string,
    description: formData.get('description') as string,
  }

  const { error } = await supabase
    .from('education')
    .insert(educationData)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/profile')
  return { success: true }
}

export async function updateEducation(id: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const educationData = {
    institution_name: formData.get('institution_name') as string,
    degree: formData.get('degree') as string,
    field_of_study: formData.get('field_of_study') as string,
    location: formData.get('location') as string,
    start_date: formData.get('start_date') as string,
    end_date: formData.get('is_current') === 'true' ? null : (formData.get('end_date') as string),
    is_current: formData.get('is_current') === 'true',
    grade: formData.get('grade') as string,
    description: formData.get('description') as string,
  }

  const { error } = await supabase
    .from('education')
    .update(educationData)
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/profile')
  return { success: true }
}

export async function deleteEducation(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('education')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/profile')
  return { success: true }
}

// Skill actions
export async function createSkill(formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const yearsExp = formData.get('years_of_experience') as string

  const skillData = {
    user_id: user.id,
    name: formData.get('name') as string,
    category: formData.get('category') as string,
    proficiency_level: formData.get('proficiency_level') as string,
    years_of_experience: yearsExp ? parseInt(yearsExp) : null,
  }

  const { error } = await supabase
    .from('skills')
    .insert(skillData)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/profile')
  return { success: true }
}

export async function updateSkill(id: string, formData: FormData) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const yearsExp = formData.get('years_of_experience') as string

  const skillData = {
    name: formData.get('name') as string,
    category: formData.get('category') as string,
    proficiency_level: formData.get('proficiency_level') as string,
    years_of_experience: yearsExp ? parseInt(yearsExp) : null,
  }

  const { error } = await supabase
    .from('skills')
    .update(skillData)
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/profile')
  return { success: true }
}

export async function deleteSkill(id: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return { error: 'Not authenticated' }
  }

  const { error } = await supabase
    .from('skills')
    .delete()
    .eq('id', id)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath('/dashboard/profile')
  return { success: true }
}
