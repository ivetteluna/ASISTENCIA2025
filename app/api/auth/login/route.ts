import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { cookies } from 'next/headers'

export async function POST(request: NextRequest) {
  try {
    const { username, password } = await request.json()
    
    if (!username || !password) {
      return NextResponse.json(
        { error: 'Usuario y contraseña son requeridos' },
        { status: 400 }
      )
    }
    
    console.log('Intento de login:', { username, password })
    
    // Verificación para admin
    if (username === 'admin' && password === 'admin123') {
      const sessionData = {
        id: 1,
        username: 'admin',
        role: 'admin',
        name: 'Administrador'
      }
      
      const cookieStore = await cookies()
      cookieStore.set('session', JSON.stringify(sessionData), {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 60 * 60 * 24 * 7 // 7 días
      })
      
      return NextResponse.json({ 
        success: true, 
        user: sessionData
      })
    }
    
    // Verificar docentes en la base de datos
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .eq('role', 'docente')
      .eq('is_active', true)
      .single()

    console.log('Usuario encontrado:', user)
    console.log('Error de búsqueda:', error)

    if (error || !user) {
      console.log('Usuario no encontrado o inactivo')
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      )
    }

    // Verificar contraseña - usar plain_password si existe, sino password_hash
    const storedPassword = user.plain_password || user.password_hash
    console.log('Contraseña almacenada:', storedPassword)
    console.log('Contraseña ingresada:', password)
    
    if (storedPassword !== password) {
      console.log('Contraseña incorrecta')
      return NextResponse.json(
        { error: 'Credenciales inválidas' },
        { status: 401 }
      )
    }

    // Crear sesión para docente
    const sessionData = {
      id: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
      assigned_courses: user.assigned_courses
    }
    
    console.log('Sesión creada:', sessionData)
    
    const cookieStore = await cookies()
    cookieStore.set('session', JSON.stringify(sessionData), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7 // 7 días
    })
    
    return NextResponse.json({ 
      success: true, 
      user: sessionData
    })
    
  } catch (error) {
    console.error('Error en login:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
