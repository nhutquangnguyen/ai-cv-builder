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

    const { data: education } = await supabase
      .from('education')
      .select('*')
      .eq('user_id', user.id)

    const { data: skills } = await supabase
      .from('skills')
      .select('*')
      .eq('user_id', user.id)

    // Prepare user profile summary for AI
    const userProfile = {
      summary: profile?.summary || '',
      workExperiences: workExperiences?.map(exp => ({
        position: exp.position_title,
        company: exp.company_name,
        duration: `${exp.start_date} to ${exp.is_current ? 'Present' : exp.end_date}`,
        description: exp.description,
        achievements: exp.achievements,
        technologies: exp.technologies,
      })) || [],
      education: education?.map(edu => ({
        degree: edu.degree,
        institution: edu.institution_name,
        field: edu.field_of_study,
      })) || [],
      skills: skills?.map(skill => ({
        name: skill.name,
        category: skill.category,
        proficiency: skill.proficiency_level,
        years: skill.years_of_experience,
      })) || [],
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

    // Step 2: Match profile against job requirements
    const matchingPrompt = `You are an expert career advisor. Compare this candidate's profile with the job requirements and provide a detailed match analysis.

Candidate Profile:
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

Be honest in your assessment. Provide specific, actionable recommendations to improve the candidate's CV for this role.`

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
