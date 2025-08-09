import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { cookies } from 'next/headers'

async function getSession() {
  const cookieStore = await cookies()
  const session = cookieStore.get('session')?.value
  return session ? JSON.parse(session) : null
}

export async function GET(request: NextRequest) {
  try {
    const session = await getSession()
    if (!session) {
      return NextResponse.json({ error: 'No autorizado' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0]

    // Obtener estadísticas por curso con matrícula
    const { data: courseStats, error: courseError } = await supabase
      .from('attendance')
      .select(`
        course_id,
        hembras,
        varones,
        courses (
          id,
          level,
          grade,
          section,
          label,
          matricula_hembras,
          matricula_varones
        )
      `)
      .eq('date', date)

    if (courseError) throw courseError

    // Obtener todos los cursos para incluir los que no tienen asistencia
    const { data: allCourses, error: coursesError } = await supabase
      .from('courses')
      .select('*')
      .order('level', { ascending: true })
      .order('grade', { ascending: true })
      .order('section', { ascending: true })

    if (coursesError) throw coursesError

    // Procesar estadísticas por curso
    const processedCourseStats = allCourses.map(course => {
      const attendance = courseStats?.find((record: any) => record.course_id === course.id)
      const hembras = attendance?.hembras || 0
      const varones = attendance?.varones || 0
      const total = hembras + varones
      
      const matricula_hembras = course.matricula_hembras || 0
      const matricula_varones = course.matricula_varones || 0
      const matricula_total = matricula_hembras + matricula_varones
      
      return {
        course_id: course.id,
        course_label: course.label,
        level: course.level,
        hembras,
        varones,
        total,
        matricula_hembras,
        matricula_varones,
        matricula_total,
        porcentaje_hembras: matricula_hembras > 0 ? (hembras / matricula_hembras * 100) : 0,
        porcentaje_varones: matricula_varones > 0 ? (varones / matricula_varones * 100) : 0,
        porcentaje_total: matricula_total > 0 ? (total / matricula_total * 100) : 0
      }
    })

    // Calcular estadísticas por nivel
    const levelStats: { [key: string]: any } = {}
    processedCourseStats.forEach(course => {
      if (!levelStats[course.level]) {
        levelStats[course.level] = {
          level: course.level,
          hembras: 0,
          varones: 0,
          total: 0,
          matricula_hembras: 0,
          matricula_varones: 0,
          matricula_total: 0
        }
      }
      
      levelStats[course.level].hembras += course.hembras
      levelStats[course.level].varones += course.varones
      levelStats[course.level].total += course.total
      levelStats[course.level].matricula_hembras += course.matricula_hembras
      levelStats[course.level].matricula_varones += course.matricula_varones
      levelStats[course.level].matricula_total += course.matricula_total
    })

    // Calcular porcentajes por nivel
    const formattedLevelStats = Object.values(levelStats).map((level: any) => ({
      ...level,
      porcentaje_hembras: level.matricula_hembras > 0 ? (level.hembras / level.matricula_hembras * 100) : 0,
      porcentaje_varones: level.matricula_varones > 0 ? (level.varones / level.matricula_varones * 100) : 0,
      porcentaje_total: level.matricula_total > 0 ? (level.total / level.matricula_total * 100) : 0
    }))

    // Calcular estadísticas generales
    const totalStats = formattedLevelStats.reduce((acc, level) => ({
      hembras: acc.hembras + level.hembras,
      varones: acc.varones + level.varones,
      total: acc.total + level.total,
      matricula_hembras: acc.matricula_hembras + level.matricula_hembras,
      matricula_varones: acc.matricula_varones + level.matricula_varones,
      matricula_total: acc.matricula_total + level.matricula_total
    }), {
      hembras: 0,
      varones: 0,
      total: 0,
      matricula_hembras: 0,
      matricula_varones: 0,
      matricula_total: 0
    })

    const generalStats = {
      ...totalStats,
      porcentaje_hembras: totalStats.matricula_hembras > 0 ? (totalStats.hembras / totalStats.matricula_hembras * 100) : 0,
      porcentaje_varones: totalStats.matricula_varones > 0 ? (totalStats.varones / totalStats.matricula_varones * 100) : 0,
      porcentaje_total: totalStats.matricula_total > 0 ? (totalStats.total / totalStats.matricula_total * 100) : 0
    }

    return NextResponse.json({
      courseStats: processedCourseStats,
      levelStats: formattedLevelStats,
      generalStats,
      date
    })
  } catch (error) {
    console.error('Error obteniendo estadísticas:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
