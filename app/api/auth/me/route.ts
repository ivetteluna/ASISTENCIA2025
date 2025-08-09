import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const session = cookieStore.get('session')?.value
    
    if (!session) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }
    
    const user = JSON.parse(session)
    return NextResponse.json({ user })
    
  } catch (error) {
    return NextResponse.json({ error: 'Sesión inválida' }, { status: 401 })
  }
}
