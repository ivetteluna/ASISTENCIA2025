import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { cookies } from 'next/headers'

async function getSession() {
  const cookieStore = await cookies()
  const session = cookieStore.get('session')?.value
  return session ? JSON.parse(session) : null
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    const body = await request.json()
    console.log('Datos recibidos:', body)

    const { courseId, matricula_hembras, matricula_varones } = body

    if (!courseId || matricula_hembras < 0 || matricula_varones < 0) {
      return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })
    }

    console.log('Actualizando curso:', courseId, 'Hembras:', matricula_hembras, 'Varones:', matricula_varones)

    const { data: course, error } = await supabase
      .from('courses')
      .update({
        matricula_hembras: parseInt(matricula_hembras),
        matricula_varones: parseInt(matricula_varones),
        updated_at: new Date().toISOString()
      })
      .eq('id', courseId)
      .select()
      .single()

    if (error) {
      console.error('Error de Supabase:', error)
      throw error
    }

    console.log('Curso actualizado:', course)
    return NextResponse.json({ course })
  } catch (error) {
    console.error('Error actualizando matrícula:', error)
    return NextResponse.json({ 
      error: 'Error interno: ' + (error as Error).message 
    }, { status: 500 })
  }
}
