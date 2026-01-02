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

    // Fetch CV to get job description
    const { data: cv, error: cvError } = await supabase
      .from('cvs')
      .select('*')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (cvError || !cv) {
      return NextResponse.json({ error: 'CV not found' }, { status: 404 })
    }

    const body = await request.json()
    const { type, content, context } = body

    if (!type || !content) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    let prompt = ''

    switch (type) {
      case 'work_description':
        prompt = `You are a professional CV writer. Improve the following work experience description to better match the job requirements while keeping all original facts intact.

IMPORTANT RULES:
- DO NOT add new information, metrics, or achievements that are not in the original text
- DO NOT invent numbers, percentages, or specific details
- ONLY improve grammar, clarity, word choice, and how the information is expressed
- Reframe the description to emphasize aspects that align with the job description
- Use stronger action verbs where appropriate
- Keep the same length (2-3 sentences)
- Preserve all existing facts and details exactly as they are

Job Description Context:
${cv.job_description || 'Not provided'}

Position: ${context?.position || 'Not provided'}
Company: ${context?.company || 'Not provided'}

Current Description:
${content}

Provide an improved version that highlights relevant aspects for THIS specific job while using the SAME information. Return ONLY the enhanced description, no additional text.`
        break

      case 'education_description':
        prompt = `You are a professional CV writer. Improve the following education description to better match the job requirements while keeping all original facts intact.

IMPORTANT RULES:
- DO NOT add new information about coursework, projects, honors, or activities that are not mentioned
- DO NOT invent GPAs, grades, awards, or achievements
- DO NOT repeat the degree name, institution name, or field of study (these are already shown separately)
- The description should contain ONLY additional details like: relevant coursework, honors, activities, projects, GPA, or achievements
- ONLY improve grammar, clarity, word choice, and how the information is expressed
- Reframe the description to emphasize aspects that align with the job description
- Keep the same information, just make it more relevant to this job
- Preserve all existing facts and details
- If the current description starts with degree/institution/field information, REMOVE it and keep only the additional details

Job Description Context:
${cv.job_description || 'Not provided'}

Context (DO NOT include this in output - already displayed separately):
Degree: ${context?.degree || 'Not provided'}
Institution: ${context?.institution || 'Not provided'}
Field: ${context?.field || 'Not provided'}

Current Description:
${content}

Provide an improved version that contains ONLY the additional details (NOT degree/institution/field) while highlighting aspects relevant for THIS specific job. Keep it concise. Return ONLY the enhanced description, no additional text.`
        break

      default:
        return NextResponse.json({ error: 'Invalid enhancement type' }, { status: 400 })
    }

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 500,
    })

    const enhancedContent = response.choices[0].message.content?.trim() || content

    return NextResponse.json({
      success: true,
      enhanced: enhancedContent,
    })

  } catch (error: any) {
    console.error('Enhancement error:', error)
    return NextResponse.json(
      { error: error.message || 'Enhancement failed' },
      { status: 500 }
    )
  }
}
