import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  console.log('Middleware - Ruta:', pathname)
  
  // Rutas públicas que no requieren autenticación
  const publicRoutes = ['/login', '/api/auth/login']
  
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next()
  }
  
  // Verificar si hay sesión
  const session = request.cookies.get('session')?.value
  console.log('Middleware - Sesión:', session ? 'Existe' : 'No existe')
  
  if (!session && pathname !== '/login') {
    console.log('Middleware - Redirigiendo a login')
    return NextResponse.redirect(new URL('/login', request.url))
  }
  
  // Si hay sesión, verificar que sea válida
  if (session) {
    try {
      const user = JSON.parse(session)
      console.log('Middleware - Usuario:', user)
      
      // Verificar rutas de admin
      if (pathname.startsWith('/admin') && user.role !== 'admin') {
        console.log('Middleware - Acceso denegado a admin')
        return NextResponse.redirect(new URL('/docente', request.url))
      }
      
      // Verificar rutas de docente
      if (pathname.startsWith('/docente') && user.role !== 'docente') {
        console.log('Middleware - Acceso denegado a docente')
        return NextResponse.redirect(new URL('/admin', request.url))
      }
      
    } catch (error) {
      console.error('Middleware - Error parsing session:', error)
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }
  
  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!api/auth|_next/static|_next/image|favicon.ico).*)'],
}
