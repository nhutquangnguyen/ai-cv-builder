import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import OpenAI from 'openai'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  try {
    const supabase = await createClient()

    // Verify user is authenticated
    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Fetch CV
    const { data: cv, error: cvError } = await supabase
      .from('cvs')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (cvError || !cv) {
      return NextResponse.json({ error: 'CV not found' }, { status: 404 })
    }

    // Fetch user's profile data
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()

    const { data: workExperiences } = await supabase
      .from('work_experiences')
      .select('*')
      .eq('user_id', user.id)
      .order('start_date', { ascending: false })

    const { data: education } = await supabase
      .from('education')
      .select('*')
      .eq('user_id', user.id)
      .order('start_date', { ascending: false })

    const { data: skills } = await supabase
      .from('skills')
      .select('*')
      .eq('user_id', user.id)

    // Fetch job analysis and recommendations
    const { data: analysis } = await supabase
      .from('job_analyses')
      .select('*')
      .eq('cv_id', id)
      .single()

    const { data: recommendations } = await supabase
      .from('match_recommendations')
      .select('*')
      .eq('cv_id', id)
      .single()

    // Generate CV content with AI
    const prompt = `You are an expert CV writer. Create tailored CV content for this job application.

USER PROFILE:
Name: ${profile?.full_name || 'User'}
Summary: ${profile?.summary || 'Not provided'}

Work Experiences (MUST include ALL of these):
${workExperiences?.map(exp => `
ID: ${exp.id}
- ${exp.position_title} at ${exp.company_name} (${exp.start_date} to ${exp.is_current ? 'Present' : exp.end_date})
  Location: ${exp.location || 'N/A'}
  Description: ${exp.description || 'N/A'}
  Achievements: ${Array.isArray(exp.achievements) ? (exp.achievements as string[]).join(', ') : 'N/A'}
  Technologies: ${Array.isArray(exp.technologies) ? (exp.technologies as string[]).join(', ') : 'N/A'}
`).join('\n') || 'None'}

Education (MUST include ALL of these):
${education?.map(edu => `
ID: ${edu.id}
- ${edu.degree}${edu.field_of_study ? ` in ${edu.field_of_study}` : ''} from ${edu.institution_name}
  Location: ${edu.location || 'N/A'}
  Date: ${edu.start_date} to ${edu.is_current ? 'Present' : edu.end_date}
  Grade: ${edu.grade || 'N/A'}
  Description: ${edu.description || 'N/A'}
`).join('\n') || 'None'}

Skills (MUST include ALL of these): ${skills?.map(s => s.name).join(', ') || 'None'}

JOB DETAILS:
Position: ${cv.position_title}
Company: ${cv.company_name || 'Not specified'}
Required Skills: ${Array.isArray(analysis?.required_skills) ? (analysis.required_skills as string[]).join(', ') : 'Not analyzed'}
Matching Skills: ${Array.isArray(recommendations?.matching_skills) ? (recommendations.matching_skills as string[]).join(', ') : 'N/A'}
Missing Skills: ${Array.isArray(recommendations?.missing_skills) ? (recommendations.missing_skills as string[]).join(', ') : 'N/A'}

AI RECOMMENDATIONS:
${Array.isArray(recommendations?.recommendations) ? (recommendations.recommendations as any[]).map((r, i) => `${i + 1}. ${typeof r === 'string' ? r : r.text || r.description || JSON.stringify(r)}`).join('\n') : 'None'}

TASK: Generate optimized CV content in JSON format:

{
  "professional_summary": "2-3 sentence tailored summary highlighting relevant experience for THIS specific role",
  "selected_experiences": [
    {
      "work_experience_id": "EXACT ID from the Work Experiences list above",
      "tailored_title": "possibly adjusted title to match job requirements better",
      "tailored_description": "rewritten to emphasize relevant achievements and skills for this job",
      "highlighted_achievements": ["achievement 1 relevant to this job", "achievement 2"],
      "order": 1
    }
  ],
  "selected_education": [
    {
      "education_id": "EXACT ID from the Education list above",
      "highlight": "what to emphasize about this education for this role (coursework, honors, etc.)",
      "order": 1
    }
  ],
  "selected_skills": [
    {
      "category": "Technical Skills",
      "skills": ["skill1", "skill2", "skill3"],
      "order": 1
    },
    {
      "category": "Soft Skills",
      "skills": ["skill1", "skill2"],
      "order": 2
    }
  ]
}

CRITICAL REQUIREMENTS:
- You MUST include an entry in "selected_experiences" for EVERY work experience listed above (use the exact ID shown)
- You MUST include an entry in "selected_education" for EVERY education entry listed above (use the exact ID shown)
- You MUST include ALL skills from the user's profile in "selected_skills"
- Do NOT skip or filter out any work experiences or education
- Use the EXACT ID values provided in the lists above
- Rewrite descriptions to emphasize aspects relevant to this job while keeping all information
- Keep it ATS-friendly (no fancy formatting in text)
- Use action verbs and professional language
- Order experiences and education by date (most recent first, use order: 1, 2, 3...)`

    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    })

    const generatedContent = JSON.parse(response.choices[0].message.content || '{}')

    // Debug logging
    console.log('=== CV GENERATION DEBUG ===')
    console.log('Work Experiences in profile:', workExperiences?.length || 0)
    console.log('Education in profile:', education?.length || 0)
    console.log('Skills in profile:', skills?.length || 0)
    console.log('Generated experiences:', generatedContent.selected_experiences?.length || 0)
    console.log('Generated education:', generatedContent.selected_education?.length || 0)
    console.log('Generated skills:', generatedContent.selected_skills?.length || 0)
    console.log('Full generated content:', JSON.stringify(generatedContent, null, 2))

    // Validation: Ensure all profile items are included
    if (workExperiences && workExperiences.length > 0) {
      if (!generatedContent.selected_experiences || generatedContent.selected_experiences.length !== workExperiences.length) {
        console.error('WARNING: Not all work experiences were included by AI!')
        console.error('Expected:', workExperiences.length, 'Got:', generatedContent.selected_experiences?.length || 0)
      }
    }

    if (education && education.length > 0) {
      if (!generatedContent.selected_education || generatedContent.selected_education.length !== education.length) {
        console.error('WARNING: Not all education entries were included by AI!')
        console.error('Expected:', education.length, 'Got:', generatedContent.selected_education?.length || 0)
      }
    }

    // Delete existing CV sections for this CV
    await supabase
      .from('cv_sections')
      .delete()
      .eq('cv_id', id)

    // Insert professional summary section
    if (generatedContent.professional_summary) {
      await supabase.from('cv_sections').insert({
        cv_id: id,
        section_type: 'summary',
        section_order: 1,
        custom_content: generatedContent.professional_summary,
      })
    }

    // Insert selected work experiences
    if (generatedContent.selected_experiences && Array.isArray(generatedContent.selected_experiences)) {
      for (const exp of generatedContent.selected_experiences) {
        await supabase.from('cv_sections').insert({
          cv_id: id,
          section_type: 'experience',
          section_order: 100 + (exp.order || 0),
          work_experience_id: exp.work_experience_id,
          custom_title: exp.tailored_title,
          custom_content: exp.tailored_description,
          custom_data: {
            highlighted_achievements: exp.highlighted_achievements,
          },
        })
      }
    }

    // Insert selected education
    if (generatedContent.selected_education && Array.isArray(generatedContent.selected_education)) {
      for (const edu of generatedContent.selected_education) {
        await supabase.from('cv_sections').insert({
          cv_id: id,
          section_type: 'education',
          section_order: 200 + (edu.order || 0),
          education_id: edu.education_id,
          custom_content: edu.highlight,
        })
      }
    }

    // Insert selected skills
    if (generatedContent.selected_skills && Array.isArray(generatedContent.selected_skills)) {
      for (const skillGroup of generatedContent.selected_skills) {
        await supabase.from('cv_sections').insert({
          cv_id: id,
          section_type: 'skill',
          section_order: 300 + (skillGroup.order || 0),
          custom_title: skillGroup.category,
          custom_data: {
            skills: skillGroup.skills,
          },
        })
      }
    }

    // Update CV status
    await supabase
      .from('cvs')
      .update({ status: 'in_progress' })
      .eq('id', id)

    return NextResponse.json({
      success: true,
      content: generatedContent,
    })

  } catch (error: any) {
    console.error('Content generation error:', error)
    return NextResponse.json(
      { error: error.message || 'Content generation failed' },
      { status: 500 }
    )
  }
}
