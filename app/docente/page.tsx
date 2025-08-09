'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Progress } from '@/components/ui/progress'
import { CalendarDays, Save, CheckCircle, Users, TrendingUp, AlertTriangle, School, Phone, Code } from 'lucide-react'
import { Course, Attendance } from '@/types/database'

interface User {
  id: number
  name: string
  assigned_courses: number[]
}

interface CourseWithEnrollment extends Course {
  matricula_hembras: number
  matricula_varones: number
}

export default function DocentePage() {
  const [user, setUser] = useState<User | null>(null)
  const [courses, setCourses] = useState<CourseWithEnrollment[]>([])
  const [attendance, setAttendance] = useState<{ [key: number]: { hembras: string; varones: string } }>({})
  const [existingAttendance, setExistingAttendance] = useState<{ [key: number]: boolean }>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<{ [key: number]: boolean }>({})
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<{ [key: number]: string }>({})

  useEffect(() => {
    fetchUser()
    fetchCourses()
  }, [])

  useEffect(() => {
    if (user && courses.length > 0) {
      fetchAttendance()
    }
  }, [user, courses, selectedDate])

  const fetchUser = async () => {
    try {
      const response = await fetch('/api/auth/me')
      if (response.ok) {
        const data = await response.json()
        setUser(data.user)
      }
    } catch (error) {
      console.error('Error obteniendo usuario:', error)
    }
  }

  const fetchCourses = async () => {
    try {
      const response = await fetch('/api/courses')
      if (response.ok) {
        const data = await response.json()
        setCourses(data.courses)
      }
    } catch (error) {
      console.error('Error obteniendo cursos:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchAttendance = async () => {
    try {
      const response = await fetch(`/api/attendance?date=${selectedDate}`)
      if (response.ok) {
        const data = await response.json()
        const attendanceMap: { [key: number]: { hembras: string; varones: string } } = {}
        const existingMap: { [key: number]: boolean } = {}
        
        data.attendance.forEach((record: Attendance & { courses: Course }) => {
          attendanceMap[record.course_id] = {
            hembras: record.hembras.toString(),
            varones: record.varones.toString()
          }
          existingMap[record.course_id] = true
        })
        
        setAttendance(attendanceMap)
        setExistingAttendance(existingMap)
      }
    } catch (error) {
      console.error('Error obteniendo asistencia:', error)
    }
  }

  const handleAttendanceChange = (courseId: number, field: 'hembras' | 'varones', value: string) => {
    const course = courses.find(c => c.id === courseId)
    if (!course) return

    // Permitir campo vacío o números válidos
    if (value === '' || /^\d+$/.test(value)) {
      const numValue = value === '' ? 0 : parseInt(value)
      const maxValue = field === 'hembras' ? course.matricula_hembras : course.matricula_varones
      
      // Limpiar error si existe
      if (errors[courseId]) {
        setErrors(prev => {
          const newErrors = { ...prev }
          delete newErrors[courseId]
          return newErrors
        })
      }

      // Validar que no exceda la matrícula
      if (numValue > maxValue) {
        setErrors(prev => ({
          ...prev,
          [courseId]: `No puedes reportar más ${field} que la matrícula (${maxValue})`
        }))
        setTimeout(() => {
          setErrors(prev => {
            const newErrors = { ...prev }
            delete newErrors[courseId]
            return newErrors
          })
        }, 3000)
        return
      }

      setAttendance(prev => ({
        ...prev,
        [courseId]: {
          ...prev[courseId],
          [field]: value
        }
      }))
    }
  }

  const saveAttendance = async (courseId: number) => {
    setSaving(prev => ({ ...prev, [courseId]: true }))
    setMessage('')

    try {
      const attendanceData = attendance[courseId] || { hembras: '', varones: '' }
      const hembras = attendanceData.hembras === '' ? 0 : parseInt(attendanceData.hembras)
      const varones = attendanceData.varones === '' ? 0 : parseInt(attendanceData.varones)
      
      const response = await fetch('/api/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          course_id: courseId,
          date: selectedDate,
          hembras,
          varones
        }),
      })

      if (response.ok) {
        setExistingAttendance(prev => ({ ...prev, [courseId]: true }))
        setMessage('Asistencia guardada correctamente')
        setTimeout(() => setMessage(''), 3000)
      } else {
        const data = await response.json()
        setMessage(data.error || 'Error al guardar asistencia')
      }
    } catch (error) {
      setMessage('Error de conexión')
    } finally {
      setSaving(prev => ({ ...prev, [courseId]: false }))
    }
  }

  const getAttendancePercentage = (current: string, total: number) => {
    if (total === 0) return 0
    const currentNum = current === '' ? 0 : parseInt(current)
    return Math.round((currentNum / total) * 100)
  }

  const assignedCourses = courses.filter(course => 
    user?.assigned_courses.includes(course.id)
  )

  const totalReported = assignedCourses.filter(course => existingAttendance[course.id]).length
  const totalCourses = assignedCourses.length

  if (loading) {
    return (
      <div className="space-y-4 sm:space-y-6">
        <div className="animate-pulse">
          <div className="h-6 sm:h-8 bg-gray-200 rounded w-1/2 sm:w-1/3 mb-2 sm:mb-4"></div>
          <div className="grid gap-3 sm:gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 sm:h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header con logo */}
      <div className="bg-white rounded-lg shadow-sm border p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <img
              src="https://i.ibb.co/wz8XYtQ/NUEVO-LOGO.png"
              alt="Logo del Centro Educativo Carlos Díaz"
              className="h-12 sm:h-16 w-auto object-contain"
            />
            <div className="text-center sm:text-left">
              <h1 className="text-xl sm:text-3xl font-bold text-gray-900">Mis Cursos</h1>
              <p className="text-sm sm:text-base text-gray-600">Reporta la asistencia diaria</p>
              {user && (
                <p className="text-xs sm:text-sm text-blue-600 font-medium mt-1">
                  Docente: {user.name}
                </p>
              )}
            </div>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
            <div className="flex items-center space-x-2">
              <CalendarDays className="h-4 w-4 sm:h-5 sm:w-5 text-gray-500" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="border border-gray-300 rounded-md px-2 py-1 sm:px-3 sm:py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="text-center sm:text-right">
              <p className="text-xs sm:text-sm text-gray-600">
                Reportados: <span className="font-semibold text-green-600">{totalReported}</span> de {totalCourses}
              </p>
              <div className="w-20 sm:w-24 mt-1">
                <Progress value={(totalReported / totalCourses) * 100} className="h-1 sm:h-2" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mensaje de éxito/error */}
      {message && (
        <Alert variant={message.includes('Error') ? 'destructive' : 'default'}>
          <AlertDescription className="text-sm">{message}</AlertDescription>
        </Alert>
      )}

      {/* Cursos asignados */}
      {assignedCourses.length === 0 ? (
        <Card>
          <CardContent className="p-6 sm:p-8 text-center">
            <School className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No tienes cursos asignados</p>
            <p className="text-sm text-gray-400 mt-2">
              Contacta al administrador para que te asigne cursos
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:gap-6">
          {assignedCourses.map((course) => {
            const courseAttendance = attendance[course.id] || { hembras: '', varones: '' }
            const isReported = existingAttendance[course.id]
            const isSaving = saving[course.id]
            const hasError = errors[course.id]
            
            const totalMatricula = course.matricula_hembras + course.matricula_varones
            const hembrasNum = courseAttendance.hembras === '' ? 0 : parseInt(courseAttendance.hembras)
            const varonesNum = courseAttendance.varones === '' ? 0 : parseInt(courseAttendance.varones)
            const totalAttendance = hembrasNum + varonesNum
            
            const percentageHembras = getAttendancePercentage(courseAttendance.hembras, course.matricula_hembras)
            const percentageVarones = getAttendancePercentage(courseAttendance.varones, course.matricula_varones)
            const percentageTotal = getAttendancePercentage(totalAttendance.toString(), totalMatricula)

            return (
              <Card key={course.id} className={`${isReported ? 'border-green-200 bg-green-50' : ''} transition-all duration-200`}>
                <CardHeader className="pb-3 sm:pb-4">
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-2 sm:gap-0">
                    <div className="flex-1">
                      <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                        {course.label}
                        {isReported && (
                          <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                        )}
                      </CardTitle>
                      <CardDescription className="text-sm">{course.level}</CardDescription>
                      <div className="flex flex-wrap gap-2 mt-2">
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          Matrícula: {totalMatricula}
                        </span>
                        {isReported && (
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                            Reportado: {percentageTotal}%
                          </span>
                        )}
                      </div>
                    </div>
                    {isReported && (
                      <span className="text-xs sm:text-sm text-green-600 font-medium bg-green-100 px-2 py-1 rounded">
                        ✓ Reportado
                      </span>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Error message */}
                  {hasError && (
                    <Alert variant="destructive">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription className="text-sm">{hasError}</AlertDescription>
                    </Alert>
                  )}

                  {/* Formulario de asistencia */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
                    {/* Hembras */}
                    <div className="space-y-2">
                      <Label htmlFor={`hembras-${course.id}`} className="text-sm font-medium">
                        <Users className="h-4 w-4 inline mr-1" />
                        Hembras
                      </Label>
                      <Input
                        id={`hembras-${course.id}`}
                        type="number"
                        min="0"
                        max={course.matricula_hembras}
                        value={courseAttendance.hembras}
                        onChange={(e) => handleAttendanceChange(course.id, 'hembras', e.target.value)}
                        disabled={isSaving}
                        className="text-center text-xl sm:text-2xl font-bold h-12 sm:h-14"
                        placeholder="0"
                      />
                      <div className="text-xs text-gray-500 space-y-1">
                        <div>Máx: <span className="font-semibold text-base">{course.matricula_hembras}</span></div>
                        <div className="flex items-center space-x-2">
                          <Progress value={percentageHembras} className="flex-1 h-2" />
                          <span className="font-bold text-pink-600 text-sm">{percentageHembras}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Varones */}
                    <div className="space-y-2">
                      <Label htmlFor={`varones-${course.id}`} className="text-sm font-medium">
                        <Users className="h-4 w-4 inline mr-1" />
                        Varones
                      </Label>
                      <Input
                        id={`varones-${course.id}`}
                        type="number"
                        min="0"
                        max={course.matricula_varones}
                        value={courseAttendance.varones}
                        onChange={(e) => handleAttendanceChange(course.id, 'varones', e.target.value)}
                        disabled={isSaving}
                        className="text-center text-xl sm:text-2xl font-bold h-12 sm:h-14"
                        placeholder="0"
                      />
                      <div className="text-xs text-gray-500 space-y-1">
                        <div>Máx: <span className="font-semibold text-base">{course.matricula_varones}</span></div>
                        <div className="flex items-center space-x-2">
                          <Progress value={percentageVarones} className="flex-1 h-2" />
                          <span className="font-bold text-blue-600 text-sm">{percentageVarones}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Total */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        <TrendingUp className="h-4 w-4 inline mr-1" />
                        Total
                      </Label>
                      <div className="h-12 sm:h-14 flex items-center justify-center bg-gray-50 rounded-md border">
                        <span className="font-bold text-2xl sm:text-3xl text-gray-900">{totalAttendance}</span>
                      </div>
                      <div className="text-xs text-gray-500 space-y-1">
                        <div>de <span className="font-semibold text-base">{totalMatricula}</span></div>
                        <div className="flex items-center space-x-2">
                          <Progress value={percentageTotal} className="flex-1 h-2" />
                          <span className="font-bold text-green-600 text-sm">{percentageTotal}%</span>
                        </div>
                      </div>
                    </div>

                    {/* Botón guardar */}
                    <div className="space-y-2">
                      <Label className="text-sm font-medium opacity-0 hidden sm:block">Acción</Label>
                      <Button
                        onClick={() => saveAttendance(course.id)}
                        disabled={isSaving}
                        className="w-full h-12 sm:h-14 text-base font-semibold"
                        size="sm"
                      >
                        {isSaving ? (
                          'Guardando...'
                        ) : (
                          <>
                            <Save className="h-5 w-5 mr-2" />
                            {isReported ? 'Actualizar' : 'Guardar'}
                          </>
                        )}
                      </Button>
                    </div>
                  </div>

                  {/* Resumen visual en móvil */}
                  <div className="sm:hidden bg-gray-50 rounded-lg p-3">
                    <div className="flex justify-between items-center text-sm">
                      <span className="text-gray-600">Asistencia Total:</span>
                      <span className="font-bold text-lg">
                        {totalAttendance} de {totalMatricula} ({percentageTotal}%)
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Créditos del desarrollador */}
      <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 text-center sm:text-left">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                <Code className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-lg font-bold text-blue-900">
                  Aplicación Creada por Luis Baudilio Luna
                </p>
                <div className="flex items-center justify-center sm:justify-start space-x-2 mt-1">
                  <Phone className="h-4 w-4 text-blue-700" />
                  <p className="text-base font-semibold text-blue-800">
                    Tel: (829) 475-4755
                  </p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
