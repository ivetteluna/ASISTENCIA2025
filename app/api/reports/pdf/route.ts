import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { generatePDFReport } from '@/lib/pdf-generator'

async function getSession() {
  const cookieStore = await cookies()
  const session = cookieStore.get('session')?.value
  return session ? JSON.parse(session) : null
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session || session.role !== 'admin') {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    const reportData = await request.json()
    
    // Agregar el logo URL
    const reportWithLogo = {
      ...reportData,
      logoUrl: 'https://i.ibb.co/wz8XYtQ/NUEVO-LOGO.png'
    }
    
    // Generar HTML optimizado para PDF
    const htmlContent = generatePDFReport(reportWithLogo)
    
    // Crear respuesta con HTML que se puede imprimir o convertir a PDF
    return new NextResponse(htmlContent, {
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Disposition': `inline; filename="reporte-asistencia-${reportData.date}.html"`
      }
    })
  } catch (error) {
    console.error('Error generando reporte:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
