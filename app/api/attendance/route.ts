import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { cookies } from 'next/headers'

async function getSession() {
  const cookieStore = await cookies()
  const session = cookieStore.get('session')?.value
  return session ? JSON.parse(session) : null
}

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0]
    const courseId = searchParams.get('course_id')

    let query = supabase
      .from('attendance')
      .select(`
        *,
        courses (
          id,
          level,
          grade,
          section,
          label
        )
      `)
      .eq('date', date)

    if (courseId) {
      query = query.eq('course_id', parseInt(courseId))
    }

    const { data: attendance, error } = await query

    if (error) throw error

    return NextResponse.json({ attendance })
  } catch (error) {
    console.error('Error obteniendo asistencia:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    const { course_id, date, hembras, varones } = await request.json()

    if (hembras < 0 || varones < 0) {
      return NextResponse.json({ error: 'Los números no pueden ser negativos' }, { status: 400 })
    }

    const { data: attendance, error } = await supabase
      .from('attendance')
      .upsert({
        course_id,
        date,
        hembras,
        varones,
        created_by: session.id,
        updated_at: new Date().toISOString()
      })
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ attendance })
  } catch (error) {
    console.error('Error guardando asistencia:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
