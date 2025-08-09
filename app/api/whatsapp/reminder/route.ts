import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { WhatsAppService } from '@/lib/whatsapp-service'
import { cookies } from 'next/headers'

async function getSession() {
  const cookieStore = await cookies()
  const session = cookieStore.get('session')?.value
  return session ? JSON.parse(session) : null
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    const { courseId, teacherWhatsapp, teacherName, courseLabel, date } = await request.json()

    if (!teacherWhatsapp) {
      return NextResponse.json({ error: 'Número de WhatsApp no disponible' }, { status: 400 })
    }

    // Crear mensaje de recordatorio
    const message = `🎓 *Recordatorio - Centro Educativo Carlos Díaz*

Hola ${teacherName},

Te recordamos que aún no has reportado la asistencia para:

📚 *Curso:* ${courseLabel}
📅 *Fecha:* ${new Date(date).toLocaleDateString('es-ES')}

Por favor, ingresa al sistema y reporta la asistencia lo antes posible.

🌐 Accede al sistema: ${process.env.NEXT_PUBLIC_SITE_URL || 'https://tu-sistema.com'}

¡Gracias por tu colaboración!`

    // Enviar mensaje de WhatsApp
    const whatsappResult = await WhatsAppService.send(teacherWhatsapp, message)

    // Registrar el log del recordatorio
    const logStatus = whatsappResult.success ? 'sent' : 'failed'
    const logReason = `Recordatorio automático - falta reporte ${courseLabel}`
    const providerResponse = whatsappResult.success 
      ? `Mensaje enviado exitosamente. ID: ${whatsappResult.messageId}`
      : `Error: ${whatsappResult.error}`

    // Obtener el ID del usuario docente
    const { data: teacher } = await supabase
      .from('users')
      .select('id')
      .eq('whatsapp', teacherWhatsapp)
      .single()

    if (teacher) {
      await supabase
        .from('reminder_logs')
        .insert({
          date,
          user_id: teacher.id,
          status: logStatus,
          reason: logReason,
          provider_response: providerResponse
        })
    }

    return NextResponse.json({ 
      success: whatsappResult.success,
      message: whatsappResult.success ? 'Recordatorio enviado' : 'Error al enviar recordatorio'
    })
  } catch (error) {
    console.error('Error enviando recordatorio:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
