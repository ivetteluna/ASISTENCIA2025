import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { cookies } from 'next/headers'

async function getSession() {
  const cookieStore = await cookies()
  const session = cookieStore.get('session')?.value
  return session ? JSON.parse(session) : null
}

export async function GET() {
  try {
    const session = await getSession()
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    const { data: users, error } = await supabase
      .from('users')
      .select('id, role, name, username, password_hash, plain_password, whatsapp, assigned_courses, is_active, created_at')
      .order('created_at', { ascending: false })

    if (error) throw error

    return NextResponse.json({ users })
  } catch (error) {
    console.error('Error obteniendo usuarios:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    const { name, username, password, whatsapp, assigned_courses } = await request.json()

    if (!name || !username || !password) {
      return NextResponse.json({ error: 'Campos requeridos faltantes' }, { status: 400 })
    }

    // Insertar usuario con contraseña simple y también guardar en texto plano
    const { data: user, error } = await supabase
      .from('users')
      .insert({
        role: 'docente',
        name,
        username,
        password_hash: password, // Por simplicidad, guardamos la contraseña simple
        plain_password: password, // Guardamos también en texto plano para el admin
        whatsapp,
        assigned_courses: assigned_courses || []
      })
      .select()
      .single()

    if (error) {
      if (error.code === '23505') {
        return NextResponse.json({ error: 'El nombre de usuario ya existe' }, { status: 400 })
      }
      throw error
    }

    return NextResponse.json({ user })
  } catch (error) {
    console.error('Error creando usuario:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
