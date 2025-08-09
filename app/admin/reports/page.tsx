'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Badge } from '@/components/ui/badge'
import { ArrowLeft, Download, FileText, BarChart3, Calendar, AlertCircle, Users, TrendingUp, Printer } from 'lucide-react'

interface CourseStats {
  course_id: number
  course_label: string
  level: string
  grade: string
  section: string
  hembras: number
  varones: number
  total: number
  matricula_hembras: number
  matricula_varones: number
  matricula_total: number
  porcentaje_hembras: number
  porcentaje_varones: number
  porcentaje_total: number
}

interface GradeStats {
  grade: string
  sections: CourseStats[]
  total_hembras: number
  total_varones: number
  total_estudiantes: number
  total_matricula_hembras: number
  total_matricula_varones: number
  total_matricula: number
  porcentaje_hembras: number
  porcentaje_varones: number
  porcentaje_total: number
}

interface LevelStats {
  level: string
  grades: GradeStats[]
  total_hembras: number
  total_varones: number
  total_estudiantes: number
  total_matricula_hembras: number
  total_matricula_varones: number
  total_matricula: number
  porcentaje_hembras: number
  porcentaje_varones: number
  porcentaje_total: number
}

interface ReportStats {
  levels: LevelStats[]
  general_totals: {
    total_hembras: number
    total_varones: number
    total_estudiantes: number
    total_matricula_hembras: number
    total_matricula_varones: number
    total_matricula: number
    porcentaje_hembras: number
    porcentaje_varones: number
    porcentaje_total: number
  }
  date: string
}

export default function ReportsPage() {
  const router = useRouter()
  const [stats, setStats] = useState<ReportStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [dateFrom, setDateFrom] = useState(new Date().toISOString().split('T')[0])
  const [dateTo, setDateTo] = useState(new Date().toISOString().split('T')[0])
  const [reportType, setReportType] = useState('daily')
  const [generatingPDF, setGeneratingPDF] = useState(false)

  // Función auxiliar para comparación segura de strings
  const safeStringCompare = (a: any, b: any): number => {
    const strA = String(a || '')
    const strB = String(b || '')
    return strA.localeCompare(strB)
  }

  const fetchStats = async () => {
    setLoading(true)
    setError('')
    
    try {
      console.log('Obteniendo estadísticas para:', dateFrom)
      
      const response = await fetch(`/api/attendance/stats?date=${dateFrom}`)
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }
      
      const data = await response.json()
      console.log('Datos recibidos:', data)
      
      // Usar directamente los datos del API sin filtrar tanto
      if (data && data.courseStats && data.courseStats.length > 0) {
        const processedStats = processStatsData(data, dateFrom)
        setStats(processedStats)
      } else {
        // Si no hay datos, crear estructura vacía pero válida
        setStats({
          levels: [],
          general_totals: {
            total_hembras: 0,
            total_varones: 0,
            total_estudiantes: 0,
            total_matricula_hembras: 0,
            total_matricula_varones: 0,
            total_matricula: 0,
            porcentaje_hembras: 0,
            porcentaje_varones: 0,
            porcentaje_total: 0
          },
          date: dateFrom
        })
      }
      
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error)
      setError('Error al cargar las estadísticas: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  const processStatsData = (data: any, date: string): ReportStats => {
    const courseStats: CourseStats[] = data.courseStats || []
  
    console.log('Procesando', courseStats.length, 'cursos')
  
    // Solo filtrar cursos que realmente no tienen datos básicos
    const validCourseStats = courseStats.filter(course => 
      course && course.course_id && course.course_label
    )

    console.log('Cursos válidos:', validCourseStats.length)
  
    // Agrupar por nivel
    const levelGroups: { [key: string]: CourseStats[] } = {}
    validCourseStats.forEach(course => {
      const level = course.level || 'Sin Nivel'
      if (!levelGroups[level]) {
        levelGroups[level] = []
      }
      levelGroups[level].push(course)
    })

    const levels: LevelStats[] = Object.entries(levelGroups).map(([levelName, courses]) => {
      // Agrupar por grado dentro del nivel
      const gradeGroups: { [key: string]: CourseStats[] } = {}
      courses.forEach(course => {
        const grade = String(course.grade || 'Sin Grado')
        if (!gradeGroups[grade]) {
          gradeGroups[grade] = []
        }
        gradeGroups[grade].push(course)
      })

      const grades: GradeStats[] = Object.entries(gradeGroups).map(([gradeName, sections]) => {
        // Ordenar secciones de forma segura
        const sortedSections = sections.sort((a, b) => safeStringCompare(a.section, b.section))
        
        const gradeStats: GradeStats = {
          grade: gradeName,
          sections: sortedSections,
          total_hembras: sections.reduce((sum, s) => sum + (s.hembras || 0), 0),
          total_varones: sections.reduce((sum, s) => sum + (s.varones || 0), 0),
          total_estudiantes: sections.reduce((sum, s) => sum + (s.total || 0), 0),
          total_matricula_hembras: sections.reduce((sum, s) => sum + (s.matricula_hembras || 0), 0),
          total_matricula_varones: sections.reduce((sum, s) => sum + (s.matricula_varones || 0), 0),
          total_matricula: sections.reduce((sum, s) => sum + (s.matricula_total || 0), 0),
          porcentaje_hembras: 0,
          porcentaje_varones: 0,
          porcentaje_total: 0
        }

        // Calcular porcentajes del grado
        gradeStats.porcentaje_hembras = gradeStats.total_matricula_hembras > 0 
          ? (gradeStats.total_hembras / gradeStats.total_matricula_hembras) * 100 
          : 0
        gradeStats.porcentaje_varones = gradeStats.total_matricula_varones > 0 
          ? (gradeStats.total_varones / gradeStats.total_matricula_varones) * 100 
          : 0
        gradeStats.porcentaje_total = gradeStats.total_matricula > 0 
          ? (gradeStats.total_estudiantes / gradeStats.total_matricula) * 100 
          : 0

        return gradeStats
      })

      // Ordenar grados de forma segura
      grades.sort((a, b) => {
        const gradeOrder = ['Kinder', 'PP', 'Primero', 'Segundo', 'Tercero', 'Cuarto', 'Quinto', 'Sexto']
        const aIndex = gradeOrder.indexOf(a.grade)
        const bIndex = gradeOrder.indexOf(b.grade)
        
        if (aIndex !== -1 && bIndex !== -1) {
          return aIndex - bIndex
        }
        
        return safeStringCompare(a.grade, b.grade)
      })

      const levelStats: LevelStats = {
        level: levelName,
        grades,
        total_hembras: grades.reduce((sum, g) => sum + g.total_hembras, 0),
        total_varones: grades.reduce((sum, g) => sum + g.total_varones, 0),
        total_estudiantes: grades.reduce((sum, g) => sum + g.total_estudiantes, 0),
        total_matricula_hembras: grades.reduce((sum, g) => sum + g.total_matricula_hembras, 0),
        total_matricula_varones: grades.reduce((sum, g) => sum + g.total_matricula_varones, 0),
        total_matricula: grades.reduce((sum, g) => sum + g.total_matricula, 0),
        porcentaje_hembras: 0,
        porcentaje_varones: 0,
        porcentaje_total: 0
      }

      // Calcular porcentajes del nivel
      levelStats.porcentaje_hembras = levelStats.total_matricula_hembras > 0 
        ? (levelStats.total_hembras / levelStats.total_matricula_hembras) * 100 
        : 0
      levelStats.porcentaje_varones = levelStats.total_matricula_varones > 0 
        ? (levelStats.total_varones / levelStats.total_matricula_varones) * 100 
        : 0
      levelStats.porcentaje_total = levelStats.total_matricula > 0 
        ? (levelStats.total_estudiantes / levelStats.total_matricula) * 100 
        : 0

      return levelStats
    })

    // Ordenar niveles de forma segura
    const levelOrder = ['Inicial', 'Primario', 'Secundario']
    levels.sort((a, b) => {
      const aIndex = levelOrder.indexOf(a.level)
      const bIndex = levelOrder.indexOf(b.level)
      
      if (aIndex !== -1 && bIndex !== -1) {
        return aIndex - bIndex
      }
      
      return safeStringCompare(a.level, b.level)
    })

    // Calcular totales generales
    const general_totals = {
      total_hembras: levels.reduce((sum, l) => sum + l.total_hembras, 0),
      total_varones: levels.reduce((sum, l) => sum + l.total_varones, 0),
      total_estudiantes: levels.reduce((sum, l) => sum + l.total_estudiantes, 0),
      total_matricula_hembras: levels.reduce((sum, l) => sum + l.total_matricula_hembras, 0),
      total_matricula_varones: levels.reduce((sum, l) => sum + l.total_matricula_varones, 0),
      total_matricula: levels.reduce((sum, l) => sum + l.total_matricula, 0),
      porcentaje_hembras: 0,
      porcentaje_varones: 0,
      porcentaje_total: 0
    }

    general_totals.porcentaje_hembras = general_totals.total_matricula_hembras > 0 
      ? (general_totals.total_hembras / general_totals.total_matricula_hembras) * 100 
      : 0
    general_totals.porcentaje_varones = general_totals.total_matricula_varones > 0 
      ? (general_totals.total_varones / general_totals.total_matricula_varones) * 100 
      : 0
    general_totals.porcentaje_total = general_totals.total_matricula > 0 
      ? (general_totals.total_estudiantes / general_totals.total_matricula) * 100 
      : 0

    return {
      levels,
      general_totals,
      date
    }
  }

  useEffect(() => {
    fetchStats()
  }, [dateFrom])

  const handleExportPDF = async () => {
    if (!stats) {
      setError('No hay datos para exportar')
      return
    }

    setGeneratingPDF(true)

    try {
      const response = await fetch('/api/reports/pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(stats),
      })

      if (response.ok) {
        const htmlContent = await response.text()
        
        // Crear una nueva ventana con el contenido HTML
        const printWindow = window.open('', '_blank')
        if (printWindow) {
          printWindow.document.write(htmlContent)
          printWindow.document.close()
          
          // Esperar a que se cargue y luego mostrar el diálogo de impresión
          printWindow.onload = () => {
            setTimeout(() => {
              printWindow.print()
            }, 500)
          }
        }
      } else {
        setError('Error al generar el reporte PDF')
      }
    } catch (error) {
      setError('Error al exportar PDF: ' + (error as Error).message)
    } finally {
      setGeneratingPDF(false)
    }
  }

  const handleExportCSV = () => {
    if (!stats) {
      setError('No hay datos para exportar')
      return
    }

    try {
      let csvContent = "Nivel,Grado,Sección,Hembras,% Hembras,Varones,% Varones,Total,% Total,Matrícula Hembras,Matrícula Varones,Matrícula Total\n"
      
      stats.levels.forEach(level => {
        level.grades.forEach(grade => {
          grade.sections.forEach(section => {
            csvContent += `"${section.level}","${section.grade}","${section.section}",${section.hembras},${section.porcentaje_hembras.toFixed(1)},${section.varones},${section.porcentaje_varones.toFixed(1)},${section.total},${section.porcentaje_total.toFixed(1)},${section.matricula_hembras},${section.matricula_varones},${section.matricula_total}\n`
          })
        })
      })

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.style.display = 'none'
      a.href = url
      a.download = `reporte-asistencia-${dateFrom}.csv`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      setError('Error al exportar CSV: ' + (error as Error).message)
    }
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
            <h1 className="text-3xl font-bold text-gray-900">Reportes de Asistencia</h1>
            <p className="text-gray-600">Reporte detallado por niveles y grados</p>
          </div>
        </div>
      </div>

      {/* Mensajes de error */}
      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Calendar className="h-5 w-5" />
            <span>Filtros de Reporte</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="reportType">Tipo de Reporte</Label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Diario</SelectItem>
                  <SelectItem value="weekly">Semanal</SelectItem>
                  <SelectItem value="monthly">Mensual</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="dateFrom">Fecha</Label>
              <Input
                id="dateFrom"
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>&nbsp;</Label>
              <Button onClick={fetchStats} disabled={loading} className="w-full">
                {loading ? 'Generando...' : 'Generar Reporte'}
              </Button>
            </div>
            <div className="space-y-2">
              <Label>&nbsp;</Label>
              <div className="flex space-x-2">
                <Button 
                  onClick={handleExportPDF} 
                  variant="outline" 
                  disabled={!stats || loading || generatingPDF} 
                  className="flex-1"
                >
                  {generatingPDF ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-1"></div>
                      PDF
                    </>
                  ) : (
                    <>
                      <Printer className="h-4 w-4 mr-1" />
                      PDF
                    </>
                  )}
                </Button>
                <Button onClick={handleExportCSV} variant="outline" disabled={!stats || loading} className="flex-1">
                  <Download className="h-4 w-4 mr-1" />
                  CSV
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reporte */}
      {loading && (
        <Card>
          <CardContent className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Generando reporte...</p>
          </CardContent>
        </Card>
      )}

      {stats && !loading && (
        <div className="space-y-6">
          {/* Resumen General */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <BarChart3 className="h-5 w-5" />
                <span>Resumen General - {new Date(stats.date).toLocaleDateString('es-ES')}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-pink-50 rounded-lg p-4 border border-pink-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-pink-800">Total Hembras</p>
                      <p className="text-2xl font-bold text-pink-600">{stats.general_totals.total_hembras}</p>
                      <p className="text-xs text-pink-600">
                        {stats.general_totals.porcentaje_hembras.toFixed(1)}% de {stats.general_totals.total_matricula_hembras}
                      </p>
                    </div>
                    <Users className="h-8 w-8 text-pink-600" />
                  </div>
                </div>
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-blue-800">Total Varones</p>
                      <p className="text-2xl font-bold text-blue-600">{stats.general_totals.total_varones}</p>
                      <p className="text-xs text-blue-600">
                        {stats.general_totals.porcentaje_varones.toFixed(1)}% de {stats.general_totals.total_matricula_varones}
                      </p>
                    </div>
                    <Users className="h-8 w-8 text-blue-600" />
                  </div>
                </div>
                <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-green-800">Total General</p>
                      <p className="text-2xl font-bold text-green-600">{stats.general_totals.total_estudiantes}</p>
                      <p className="text-xs text-green-600">
                        {stats.general_totals.porcentaje_total.toFixed(1)}% de {stats.general_totals.total_matricula}
                      </p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-green-600" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Reporte por Niveles con colores */}
          {stats.levels.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No hay datos de asistencia para esta fecha</p>
                <p className="text-gray-400 text-sm mt-2">
                  Selecciona una fecha diferente o verifica que los docentes hayan reportado asistencia
                </p>
              </CardContent>
            </Card>
          ) : (
            stats.levels.map((level, index) => {
              // Colores por nivel
              const levelColors = {
                'Inicial': {
                  bg: 'bg-blue-50',
                  border: 'border-blue-200',
                  text: 'text-blue-800',
                  accent: 'bg-blue-600'
                },
                'Primario': {
                  bg: 'bg-green-50',
                  border: 'border-green-200', 
                  text: 'text-green-800',
                  accent: 'bg-green-600'
                },
                'Secundario': {
                  bg: 'bg-purple-50',
                  border: 'border-purple-200',
                  text: 'text-purple-800', 
                  accent: 'bg-purple-600'
                }
              }
              
              const colors = levelColors[level.level as keyof typeof levelColors] || {
                bg: 'bg-gray-50',
                border: 'border-gray-200',
                text: 'text-gray-800',
                accent: 'bg-gray-600'
              }
              
              return (
                <Card key={level.level} className={`${colors.border} ${colors.bg}`}>
                  <CardHeader className={`${colors.bg} border-b ${colors.border}`}>
                    <CardTitle className={`text-xl ${colors.text} flex items-center space-x-2`}>
                      <div className={`w-4 h-4 rounded-full ${colors.accent}`}></div>
                      <span>{level.level}</span>
                    </CardTitle>
                    <CardDescription>
                      <div className="flex flex-wrap gap-4 text-sm">
                        <span className="bg-pink-100 text-pink-800 px-2 py-1 rounded">
                          Hembras: <strong>{level.total_hembras}</strong> ({level.porcentaje_hembras.toFixed(1)}%)
                        </span>
                        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          Varones: <strong>{level.total_varones}</strong> ({level.porcentaje_varones.toFixed(1)}%)
                        </span>
                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
                          Total: <strong>{level.total_estudiantes}</strong> ({level.porcentaje_total.toFixed(1)}%)
                        </span>
                      </div>
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-6">
                    <div className="space-y-6">
                      {level.grades.map((grade) => (
                        <div key={grade.grade} className="border rounded-lg p-4 bg-white">
                          <div className="flex justify-between items-center mb-4">
                            <h4 className="font-semibold text-lg">{grade.grade}</h4>
                            <div className="flex space-x-2 text-sm">
                              <Badge className="bg-pink-100 text-pink-800">
                                H: {grade.total_hembras} ({grade.porcentaje_hembras.toFixed(1)}%)
                              </Badge>
                              <Badge className="bg-blue-100 text-blue-800">
                                V: {grade.total_varones} ({grade.porcentaje_varones.toFixed(1)}%)
                              </Badge>
                              <Badge className="bg-green-100 text-green-800">
                                Total: {grade.total_estudiantes} ({grade.porcentaje_total.toFixed(1)}%)
                              </Badge>
                            </div>
                          </div>
                          
                          <div className="grid gap-3">
                            {grade.sections.map((section) => (
                              <div key={section.course_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border">
                                <div>
                                  <h5 className="font-medium text-gray-900">{section.course_label}</h5>
                                  <p className="text-xs text-gray-600">
                                    Matrícula: {section.matricula_hembras}H + {section.matricula_varones}V = {section.matricula_total}
                                  </p>
                                </div>
                                <div className="flex space-x-6 text-sm">
                                  <div className="text-center">
                                    <div className="font-bold text-lg text-pink-600">{section.hembras}</div>
                                    <div className="text-xs text-pink-500 font-medium">{section.porcentaje_hembras.toFixed(1)}%</div>
                                    <div className="text-xs text-gray-500">Hembras</div>
                                  </div>
                                  <div className="text-center">
                                    <div className="font-bold text-lg text-blue-600">{section.varones}</div>
                                    <div className="text-xs text-blue-500 font-medium">{section.porcentaje_varones.toFixed(1)}%</div>
                                    <div className="text-xs text-gray-500">Varones</div>
                                  </div>
                                  <div className="text-center">
                                    <div className="font-bold text-lg text-green-600">{section.total}</div>
                                    <div className="text-xs text-green-500 font-medium">{section.porcentaje_total.toFixed(1)}%</div>
                                    <div className="text-xs text-gray-500">Total</div>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )
            })
          )}
        </div>
      )}
    </div>
  )
}
