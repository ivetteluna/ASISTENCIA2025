'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CalendarDays, Users, TrendingUp, School } from 'lucide-react'
import { AttendanceStats, LevelStats } from '@/types/database'
import { MissingCoursesAlert } from '@/components/missing-courses-alert'

interface DashboardStats {
  courseStats: AttendanceStats[]
  levelStats: LevelStats[]
  generalStats: {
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
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])

  useEffect(() => {
    fetchStats()
  }, [selectedDate])

  const fetchStats = async () => {
    try {
      setLoading(true)
      setError('')
      
      console.log('Obteniendo estadísticas para:', selectedDate)
      
      const response = await fetch(`/api/attendance/stats?date=${selectedDate}`)
      
      if (!response.ok) {
        throw new Error(`Error ${response.status}: ${response.statusText}`)
      }
      
      const data = await response.json()
      console.log('Estadísticas recibidas:', data)
      
      setStats(data)
    } catch (error) {
      console.error('Error obteniendo estadísticas:', error)
      setError('Error al cargar las estadísticas: ' + (error as Error).message)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="h-8 bg-gray-200 rounded w-32 mb-2 animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded w-48 animate-pulse"></div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="h-5 w-5 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-10 w-32 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="h-4 bg-gray-200 rounded w-24 mb-2 animate-pulse"></div>
                    <div className="h-8 bg-gray-200 rounded w-16 animate-pulse"></div>
                  </div>
                  <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600">Resumen de asistencia diaria</p>
          </div>
          <div className="flex items-center space-x-2">
            <CalendarDays className="h-5 w-5 text-gray-500" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        <Card>
          <CardContent className="p-8 text-center">
            <div className="text-red-600 mb-4">⚠️</div>
            <p className="text-red-600 font-medium">{error}</p>
            <button 
              onClick={fetchStats}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Reintentar
            </button>
          </CardContent>
        </Card>
      </div>
    )
  }

  // Valores por defecto si no hay datos
  const safeStats = {
    generalStats: {
      hembras: 0,
      varones: 0,
      total: 0,
      matricula_hembras: 0,
      matricula_varones: 0,
      matricula_total: 0,
      porcentaje_hembras: 0,
      porcentaje_varones: 0,
      porcentaje_total: 0,
      ...stats?.generalStats
    },
    levelStats: stats?.levelStats || [],
    courseStats: stats?.courseStats || []
  }

  return (
    <div className="space-y-6">
      {/* Header con selector de fecha */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Resumen de asistencia diaria</p>
        </div>
        <div className="flex items-center space-x-2">
          <CalendarDays className="h-5 w-5 text-gray-500" />
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </div>

      {/* Alerta de cursos faltantes */}
      <MissingCoursesAlert date={selectedDate} />

      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Estudiantes</p>
                <p className="text-3xl font-bold text-gray-900">
                  {safeStats.generalStats.total}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {safeStats.generalStats.porcentaje_total.toFixed(1)}% de {safeStats.generalStats.matricula_total}
                </p>
              </div>
              <School className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Hembras</p>
                <p className="text-3xl font-bold text-pink-600">
                  {safeStats.generalStats.hembras}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {safeStats.generalStats.porcentaje_hembras.toFixed(1)}% de {safeStats.generalStats.matricula_hembras}
                </p>
              </div>
              <Users className="h-8 w-8 text-pink-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Varones</p>
                <p className="text-3xl font-bold text-blue-600">
                  {safeStats.generalStats.varones}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {safeStats.generalStats.porcentaje_varones.toFixed(1)}% de {safeStats.generalStats.matricula_varones}
                </p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Cursos Reportados</p>
                <p className="text-3xl font-bold text-green-600">
                  {safeStats.courseStats.filter(course => course.total > 0).length}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  de {safeStats.courseStats.length} cursos
                </p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Estadísticas por nivel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Asistencia por Nivel</CardTitle>
            <CardDescription>Distribución de estudiantes por nivel educativo</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {safeStats.levelStats.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No hay datos de asistencia para esta fecha
                </p>
              ) : (
                safeStats.levelStats.map((level) => (
                  <div key={level.level} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h3 className="font-semibold text-gray-900">{level.level}</h3>
                      <p className="text-sm text-gray-600">
                        {level.hembras} hembras, {level.varones} varones
                      </p>
                      <p className="text-xs text-gray-500">
                        Matrícula: {level.matricula_total} estudiantes
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">{level.total}</p>
                      <Badge variant="secondary">
                        {level.porcentaje_total.toFixed(1)}%
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Asistencia por Curso</CardTitle>
            <CardDescription>Detalle de asistencia por curso reportado</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {safeStats.courseStats.length === 0 ? (
                <p className="text-gray-500 text-center py-8">
                  No hay reportes de asistencia para esta fecha
                </p>
              ) : (
                safeStats.courseStats
                  .filter(course => course.total > 0) // Solo mostrar cursos con asistencia
                  .map((course) => (
                    <div key={course.course_id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <h4 className="font-medium text-gray-900">{course.course_label}</h4>
                        <p className="text-sm text-gray-600">{course.level}</p>
                        <p className="text-xs text-gray-500">
                          Matrícula: {course.matricula_total}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">{course.total}</p>
                        <p className="text-xs text-gray-500">
                          {course.hembras}H / {course.varones}V
                        </p>
                        <Badge variant="outline" className="text-xs">
                          {course.porcentaje_total.toFixed(1)}%
                        </Badge>
                      </div>
                    </div>
                  ))
              )}
              
              {safeStats.courseStats.filter(course => course.total > 0).length === 0 && 
               safeStats.courseStats.length > 0 && (
                <p className="text-gray-500 text-center py-8">
                  No hay reportes de asistencia para esta fecha.<br/>
                  <span className="text-sm">Los docentes aún no han reportado asistencia.</span>
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
