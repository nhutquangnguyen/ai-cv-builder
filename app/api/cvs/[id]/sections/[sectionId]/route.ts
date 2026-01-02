import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; sectionId: string }> }
) {
  const { id, sectionId } = await params
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify CV belongs to user
    const { data: cv } = await supabase
      .from('cvs')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (!cv) {
      return NextResponse.json({ error: 'CV not found' }, { status: 404 })
    }

    const updates = await request.json()

    const { data, error } = await supabase
      .from('cv_sections')
      .update(updates)
      .eq('id', sectionId)
      .eq('cv_id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true, data })

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; sectionId: string }> }
) {
  const { id, sectionId } = await params
  try {
    const supabase = await createClient()

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Verify CV belongs to user
    const { data: cv } = await supabase
      .from('cvs')
      .select('id')
      .eq('id', id)
      .eq('user_id', user.id)
      .single()

    if (!cv) {
      return NextResponse.json({ error: 'CV not found' }, { status: 404 })
    }

    const { error } = await supabase
      .from('cv_sections')
      .delete()
      .eq('id', sectionId)
      .eq('cv_id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ success: true })

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
