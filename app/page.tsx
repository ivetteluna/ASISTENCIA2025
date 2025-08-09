'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

export default function HomePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      console.log('Verificando autenticación...')
      
      const response = await fetch('/api/auth/me')
      console.log('Respuesta de auth/me:', response.status)
      
      if (response.ok) {
        const data = await response.json()
        console.log('Usuario autenticado:', data.user)
        
        if (data.user.role === 'admin') {
          console.log('Redirigiendo a admin...')
          router.push('/admin')
        } else {
          console.log('Redirigiendo a docente...')
          router.push('/docente')
        }
      } else {
        console.log('No autenticado, redirigiendo a login...')
        router.push('/login')
      }
    } catch (error) {
      console.error('Error verificando autenticación:', error)
      setError('Error de conexión')
      setTimeout(() => {
        router.push('/login')
      }, 2000)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="text-center">
        <img
          src="https://i.ibb.co/wz8XYtQ/NUEVO-LOGO.png"
          alt="Logo del Centro Educativo"
          className="h-16 w-auto object-contain mx-auto mb-4"
        />
        {loading ? (
          <>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Verificando autenticación...</p>
          </>
        ) : error ? (
          <>
            <div className="text-red-600 mb-4">⚠️</div>
            <p className="text-red-600">{error}</p>
            <p className="text-gray-500 text-sm mt-2">Redirigiendo al login...</p>
          </>
        ) : (
          <>
            <div className="text-green-600 mb-4">✓</div>
            <p className="text-gray-600">Redirigiendo...</p>
          </>
        )}
      </div>
    </div>
  )
}
