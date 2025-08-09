'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { MessageCircle, Clock, AlertTriangle, X, Send } from 'lucide-react'

interface MissingCourse {
  id: number
  label: string
  level: string
  teacher_name: string
  teacher_whatsapp: string
}

interface MissingCoursesAlertProps {
  date: string
}

export function MissingCoursesAlert({ date }: MissingCoursesAlertProps) {
  const [missingCourses, setMissingCourses] = useState<MissingCourse[]>([])
  const [currentTime, setCurrentTime] = useState(new Date())
  const [sending, setSending] = useState<{ [key: number]: boolean }>({})
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 60000) // Actualizar cada minuto

    fetchMissingCourses()
    
    return () => clearInterval(timer)
  }, [date])

  const fetchMissingCourses = async () => {
    try {
      const response = await fetch(`/api/attendance/missing?date=${date}`)
      if (response.ok) {
        const data = await response.json()
        setMissingCourses(data.missingCourses || [])
      }
    } catch (error) {
      console.error('Error obteniendo cursos faltantes:', error)
    }
  }

  const sendWhatsAppReminder = async (course: MissingCourse) => {
    if (!course.teacher_whatsapp) return

    setSending(prev => ({ ...prev, [course.id]: true }))

    try {
      const response = await fetch('/api/whatsapp/reminder', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          courseId: course.id,
          teacherWhatsapp: course.teacher_whatsapp,
          teacherName: course.teacher_name,
          courseLabel: course.label,
          date
        }),
      })

      if (response.ok) {
        // Remover el curso de la lista después de enviar recordatorio
        setMissingCourses(prev => prev.filter(c => c.id !== course.id))
      }
    } catch (error) {
      console.error('Error enviando recordatorio:', error)
    } finally {
      setSending(prev => ({ ...prev, [course.id]: false }))
    }
  }

  // Verificar si es hora de mostrar la alerta (después de 8:30 AM)
  const currentHour = currentTime.getHours()
  const currentMinute = currentTime.getMinutes()
  const isAfter830 = currentHour > 8 || (currentHour === 8 && currentMinute >= 30)
  const isAfter1000 = currentHour >= 10

  // No mostrar si es antes de 8:30 AM, después de 10:00 AM, o si fue descartada
  if (!isAfter830 || isAfter1000 || dismissed || missingCourses.length === 0) {
    return null
  }

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Inicial': return 'bg-blue-100 text-blue-800'
      case 'Primario': return 'bg-green-100 text-green-800'
      case 'Secundario': return 'bg-purple-100 text-purple-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <Alert className="border-orange-200 bg-orange-50">
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="h-5 w-5 text-orange-600" />
          <div>
            <h4 className="font-semibold text-orange-800">
              Cursos Pendientes de Reporte
            </h4>
            <p className="text-sm text-orange-700">
              {missingCourses.length} curso{missingCourses.length !== 1 ? 's' : ''} sin reportar asistencia
            </p>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setDismissed(true)}
          className="text-orange-600 hover:text-orange-800"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="mt-4 space-y-3">
        {missingCourses.map((course) => (
          <div key={course.id} className="flex items-center justify-between p-3 bg-white rounded-lg border border-orange-200">
            <div className="flex items-center space-x-3">
              <Badge className={getLevelColor(course.level)}>
                {course.level}
              </Badge>
              <div>
                <p className="font-medium text-gray-900">{course.label}</p>
                <p className="text-sm text-gray-600">
                  Docente: {course.teacher_name}
                </p>
              </div>
            </div>
            
            {course.teacher_whatsapp ? (
              <Button
                onClick={() => sendWhatsAppReminder(course)}
                disabled={sending[course.id]}
                size="sm"
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                {sending[course.id] ? (
                  <>
                    <Clock className="h-4 w-4 mr-2 animate-spin" />
                    Enviando...
                  </>
                ) : (
                  <>
                    <MessageCircle className="h-4 w-4 mr-2" />
                    Recordar
                  </>
                )}
              </Button>
            ) : (
              <Badge variant="secondary" className="text-xs">
                Sin WhatsApp
              </Badge>
            )}
          </div>
        ))}
      </div>

      <div className="mt-4 text-xs text-orange-600">
        <Clock className="h-3 w-3 inline mr-1" />
        Esta alerta desaparecerá automáticamente a las 10:00 AM
      </div>
    </Alert>
  )
}
