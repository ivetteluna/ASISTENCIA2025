'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, Users, Save, BookOpen, CheckCircle, Edit, AlertCircle, RefreshCw } from 'lucide-react'
import { Course } from '@/types/database'

export default function EnrollmentPage() {
  const router = useRouter()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState<{ [key: number]: boolean }>({})
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [editingCourse, setEditingCourse] = useState<number | null>(null)

  useEffect(() => {
    fetchCourses()
  }, [])

  const fetchCourses = async () => {
    try {
      setError('')
      setLoading(true)
      
      console.log('Obteniendo cursos...')
      
      const response = await fetch('/api/courses')
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }
      
      const data = await response.json()
      console.log('Cursos obtenidos:', data.courses)
      
      // Filtrar duplicados en el cliente como medida de seguridad
      const uniqueCourses = data.courses.filter((course: Course, index: number, self: Course[]) => 
        index === self.findIndex(c => c.level === course.level && c.grade === course.grade && c.section === course.section)
      )
      
      console.log('Cursos únicos:', uniqueCourses)
      setCourses(uniqueCourses)
    } catch (error) {
      console.error('Error obteniendo cursos:', error)
      setError('Error al cargar los cursos: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const updateEnrollment = async (courseId: number, matricula_hembras: number, matricula_varones: number) => {
    setSaving(prev => ({ ...prev, [courseId]: true }))
    setError('')
    setMessage('')
    
    try {
      console.log('Enviando datos:', { courseId, matricula_hembras, matricula_varones })
      
      const response = await fetch('/api/courses/enrollment', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          courseId,
          matricula_hembras,
          matricula_varones
        }),
      })

      const data = await response.json()
      console.log('Respuesta del servidor:', data)

      if (response.ok) {
        setMessage('Matrícula actualizada correctamente')
        setEditingCourse(null)
        
        // Actualizar el curso específico en el estado local
        setCourses(prevCourses => 
          prevCourses.map(course => 
            course.id === courseId 
              ? { ...course, matricula_hembras, matricula_varones, updated_at: new Date().toISOString() }
              : course
          )
        )
        
        setTimeout(() => setMessage(''), 3000)
      } else {
        setError(data.error || 'Error al actualizar matrícula')
      }
    } catch (error) {
      console.error('Error de conexión:', error)
      setError('Error de conexión: ' + (error as Error).message)
    } finally {
      setSaving(prev => ({ ...prev, [courseId]: false }))
    }
  }

  const handleSubmit = (e: React.FormEvent, courseId: number) => {
    e.preventDefault()
    const formData = new FormData(e.target as HTMLFormElement)
    const matricula_hembras = parseInt(formData.get('hembras') as string) || 0
    const matricula_varones = parseInt(formData.get('varones') as string) || 0
    
    if (matricula_hembras < 0 || matricula_varones < 0) {
      setError('Los números no pueden ser negativos')
      return
    }
    
    updateEnrollment(courseId, matricula_hembras, matricula_varones)
  }

  const coursesByLevel = courses.reduce((acc, course) => {
    if (!acc[course.level]) {
      acc[course.level] = []
    }
    acc[course.level].push(course)
    return acc
  }, {} as Record<string, Course[]>)

  // Ordenar cursos dentro de cada nivel
  Object.keys(coursesByLevel).forEach(level => {
    coursesByLevel[level].sort((a, b) => {
      if (a.grade !== b.grade) {
        return a.grade.localeCompare(b.grade)
      }
      return a.section.localeCompare(b.section)
    })
  })

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <div className="h-9 w-20 bg-gray-200 rounded animate-pulse"></div>
          <div>
            <div className="h-8 w-64 bg-gray-200 rounded animate-pulse mb-2"></div>
            <div className="h-4 w-48 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </div>
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-32 bg-gray-200 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push('/admin')}
            className="flex items-center space-x-2"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Regresar</span>
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Matrícula por Curso</h1>
            <p className="text-gray-600">Configura el número total de estudiantes por curso</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchCourses}
          disabled={loading}
          className="flex items-center space-x-2"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Actualizar</span>
        </Button>
      </div>

      {/* Mensajes de estado */}
      {message && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Estadísticas generales */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Cursos</p>
                <p className="text-2xl font-bold text-blue-600">{courses.length}</p>
              </div>
              <BookOpen className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Matrícula Total</p>
                <p className="text-2xl font-bold text-green-600">
                  {courses.reduce((sum, course) => sum + (course.matricula_hembras || 0) + (course.matricula_varones || 0), 0)}
                </p>
              </div>
              <Users className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Cursos Configurados</p>
                <p className="text-2xl font-bold text-purple-600">
                  {courses.filter(course => (course.matricula_hembras || 0) + (course.matricula_varones || 0) > 0).length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Cursos por nivel */}
      {Object.keys(coursesByLevel).length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center">
            <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No se encontraron cursos</p>
            <p className="text-gray-400 text-sm mt-2">
              Verifica que los cursos estén configurados correctamente
            </p>
            <Button onClick={fetchCourses} className="mt-4">
              <RefreshCw className="h-4 w-4 mr-2" />
              Recargar Cursos
            </Button>
          </CardContent>
        </Card>
      ) : (
        Object.entries(coursesByLevel).map(([level, levelCourses]) => (
          <Card key={level}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <BookOpen className="h-5 w-5" />
                  <span>{level}</span>
                </div>
                <div className="text-sm text-gray-500">
                  {levelCourses.length} curso{levelCourses.length !== 1 ? 's' : ''}
                </div>
              </CardTitle>
              <CardDescription>
                Configura la matrícula para los cursos de {level.toLowerCase()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {levelCourses.map((course) => {
                  const totalMatricula = (course.matricula_hembras || 0) + (course.matricula_varones || 0)
                  const isConfigured = totalMatricula > 0
                  
                  return (
                    <div key={`${course.level}-${course.grade}-${course.section}`} className={`border rounded-lg p-4 transition-all ${isConfigured ? 'border-green-200 bg-green-50' : 'hover:shadow-sm'}`}>
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h3 className="font-semibold text-lg flex items-center space-x-2">
                            <span>{course.label}</span>
                            {isConfigured && <CheckCircle className="h-4 w-4 text-green-600" />}
                          </h3>
                          <p className="text-sm text-gray-600">
                            Matrícula actual: <span className="font-medium">{totalMatricula} estudiantes</span>
                            {totalMatricula > 0 && (
                              <span className="text-gray-500">
                                {' '}({course.matricula_hembras || 0} hembras, {course.matricula_varones || 0} varones)
                              </span>
                            )}
                          </p>
                          {course.updated_at && (
                            <p className="text-xs text-gray-400">
                              Última actualización: {new Date(course.updated_at).toLocaleString('es-ES')}
                            </p>
                          )}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingCourse(editingCourse === course.id ? null : course.id)}
                          disabled={saving[course.id]}
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          {editingCourse === course.id ? 'Cancelar' : 'Editar'}
                        </Button>
                      </div>

                      {editingCourse === course.id && (
                        <form onSubmit={(e) => handleSubmit(e, course.id)} className="space-y-4">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="space-y-2">
                              <Label htmlFor={`hembras-${course.id}`}>
                                <Users className="h-4 w-4 inline mr-1" />
                                Hembras
                              </Label>
                              <Input
                                id={`hembras-${course.id}`}
                                name="hembras"
                                type="number"
                                min="0"
                                defaultValue={course.matricula_hembras || 0}
                                disabled={saving[course.id]}
                                required
                                className="text-center"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label htmlFor={`varones-${course.id}`}>
                                <Users className="h-4 w-4 inline mr-1" />
                                Varones
                              </Label>
                              <Input
                                id={`varones-${course.id}`}
                                name="varones"
                                type="number"
                                min="0"
                                defaultValue={course.matricula_varones || 0}
                                disabled={saving[course.id]}
                                required
                                className="text-center"
                              />
                            </div>
                            <div className="space-y-2">
                              <Label>&nbsp;</Label>
                              <Button
                                type="submit"
                                disabled={saving[course.id]}
                                className="w-full"
                              >
                                {saving[course.id] ? (
                                  'Guardando...'
                                ) : (
                                  <>
                                    <Save className="h-4 w-4 mr-2" />
                                    Guardar
                                  </>
                                )}
                              </Button>
                            </div>
                          </div>
                        </form>
                      )}
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  )
}
