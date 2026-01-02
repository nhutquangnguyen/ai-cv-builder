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

    // Fetch CV sections (the actual tailored CV content)
    const { data: cvSections } = await supabase
      .from('cv_sections')
      .select('*')
      .eq('cv_id', id)
      .order('section_order')

    // If no CV sections exist, return error asking user to generate CV first
    if (!cvSections || cvSections.length === 0) {
      return NextResponse.json({
        error: 'Please generate your CV content first before analyzing the match.'
      }, { status: 400 })
    }

    // Fetch referenced work experiences and education for full context
    const workExpIds = cvSections
      .filter(s => s.section_type === 'experience' && s.work_experience_id)
      .map(s => s.work_experience_id)

    const educationIds = cvSections
      .filter(s => s.section_type === 'education' && s.education_id)
      .map(s => s.education_id)

    const { data: workExperiences } = workExpIds.length > 0 ? await supabase
      .from('work_experiences')
      .select('*')
      .in('id', workExpIds) : { data: [] }

    const { data: education } = educationIds.length > 0 ? await supabase
      .from('education')
      .select('*')
      .in('id', educationIds) : { data: [] }

    // Build CV profile from actual CV sections
    const summarySections = cvSections.filter(s => s.section_type === 'summary')
    const experienceSections = cvSections.filter(s => s.section_type === 'experience')
    const educationSections = cvSections.filter(s => s.section_type === 'education')
    const skillSections = cvSections.filter(s => s.section_type === 'skill')

    const userProfile = {
      summary: summarySections.map(s => s.custom_content).join('\n\n') || '',
      workExperiences: experienceSections.map(section => {
        const exp = workExperiences?.find(w => w.id === section.work_experience_id)
        return {
          position: section.custom_title || exp?.position_title || '',
          company: exp?.company_name || '',
          duration: exp ? `${exp.start_date} to ${exp.is_current ? 'Present' : exp.end_date}` : '',
          description: section.custom_content || exp?.description || '',
          achievements: section.custom_data?.highlighted_achievements || exp?.achievements || [],
          technologies: exp?.technologies || [],
        }
      }),
      education: educationSections.map(section => {
        const edu = education?.find(e => e.id === section.education_id)
        return {
          degree: edu?.degree || '',
          institution: edu?.institution_name || '',
          field: edu?.field_of_study || '',
          highlight: section.custom_content || '',
        }
      }),
      skills: skillSections.map(section => ({
        category: section.custom_title || '',
        skills: section.custom_data?.skills || [],
      })),
    }

    // Step 1: Analyze job description
    const analysisPrompt = `You are an expert career advisor and ATS (Applicant Tracking System) specialist.
Analyze the following job description and extract key information in a structured format.

Job Description:
${cv.job_description}

Extract and return a JSON object with the following structure:
{
  "required_skills": ["skill1", "skill2", ...],
  "preferred_skills": ["skill1", "skill2", ...],
  "required_experiences": ["experience requirement 1", ...],
  "key_responsibilities": ["responsibility 1", ...],
  "education_requirements": "education requirement description",
  "years_experience_required": number or null,
  "analysis_summary": "brief summary of the role and what they're looking for"
}

Be thorough and extract all relevant skills, requirements, and qualifications mentioned.`

    const analysisResponse = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: analysisPrompt }],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    })

    const analysisData = JSON.parse(analysisResponse.choices[0].message.content || '{}')

    // Save job analysis (upsert to update if exists)
    const { error: analysisInsertError } = await supabase
      .from('job_analyses')
      .upsert({
        cv_id: cv.id,
        required_skills: analysisData.required_skills || [],
        preferred_skills: analysisData.preferred_skills || [],
        required_experiences: analysisData.required_experiences || [],
        key_responsibilities: analysisData.key_responsibilities || [],
        education_requirements: analysisData.education_requirements,
        years_experience_required: analysisData.years_experience_required,
        analysis_summary: analysisData.analysis_summary,
      }, {
        onConflict: 'cv_id'
      })

    if (analysisInsertError) {
      console.error('Error saving analysis:', analysisInsertError)
      return NextResponse.json({ error: 'Failed to save analysis' }, { status: 500 })
    }

    // Step 2: Match tailored CV against job requirements
    const matchingPrompt = `You are an expert career advisor. Compare this candidate's tailored CV with the job requirements and provide a detailed match analysis.

IMPORTANT: You are analyzing the ACTUAL TAILORED CV CONTENT, not the raw profile. This CV has been customized for this specific job.

Tailored CV Content:
${JSON.stringify(userProfile, null, 2)}

Job Requirements:
${JSON.stringify(analysisData, null, 2)}

Provide a JSON response with:
{
  "overall_score": number (0-100),
  "skills_match_score": number (0-100),
  "experience_match_score": number (0-100),
  "education_match_score": number (0-100),
  "matching_skills": ["skill1", "skill2", ...],
  "missing_skills": ["skill1", "skill2", ...],
  "gaps": [
    {"area": "Skills/Experience/Education", "description": "what's missing or weak"},
    ...
  ],
  "recommendations": [
    "Specific actionable recommendation 1",
    "Specific actionable recommendation 2",
    ...
  ]
}

Be honest in your assessment. Provide specific, actionable recommendations to improve this tailored CV for this role.`

    const matchingResponse = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: matchingPrompt }],
      response_format: { type: 'json_object' },
      temperature: 0.5,
    })

    const matchingData = JSON.parse(matchingResponse.choices[0].message.content || '{}')

    // Save match recommendations (upsert to update if exists)
    const { error: recommendationsInsertError } = await supabase
      .from('match_recommendations')
      .upsert({
        cv_id: cv.id,
        overall_score: matchingData.overall_score || 0,
        skills_match_score: matchingData.skills_match_score,
        experience_match_score: matchingData.experience_match_score,
        education_match_score: matchingData.education_match_score,
        matching_skills: matchingData.matching_skills || [],
        missing_skills: matchingData.missing_skills || [],
        gaps: matchingData.gaps || [],
        recommendations: matchingData.recommendations || [],
      }, {
        onConflict: 'cv_id'
      })

    if (recommendationsInsertError) {
      console.error('Error saving recommendations:', recommendationsInsertError)
      return NextResponse.json({ error: 'Failed to save recommendations' }, { status: 500 })
    }

    // Update CV with match score and status
    await supabase
      .from('cvs')
      .update({
        match_score: matchingData.overall_score,
        status: 'in_progress',
      })
      .eq('id', cv.id)

    return NextResponse.json({
      success: true,
      analysis: analysisData,
      matching: matchingData,
    })

  } catch (error: any) {
    console.error('Analysis error:', error)
    return NextResponse.json(
      { error: error.message || 'Analysis failed' },
      { status: 500 }
    )
  }
}
