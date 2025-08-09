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

    // Obtener todos los cursos con sus docentes asignados
    const { data: courses, error: coursesError } = await supabase
      .from('courses')
      .select('*')

    if (coursesError) throw coursesError

    // Obtener usuarios docentes con sus cursos asignados
    const { data: teachers, error: teachersError } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'docente')
      .eq('is_active', true)

    if (teachersError) throw teachersError

    // Obtener asistencia reportada para la fecha
    const { data: reportedAttendance, error: attendanceError } = await supabase
      .from('attendance')
      .select('course_id')
      .eq('date', date)

    if (attendanceError) throw attendanceError

    const reportedCourseIds = reportedAttendance.map(a => a.course_id)

    // Encontrar cursos faltantes
    const missingCourses = []

    for (const course of courses) {
      if (!reportedCourseIds.includes(course.id)) {
        // Encontrar el docente asignado a este curso
        const assignedTeacher = teachers.find(teacher => 
          teacher.assigned_courses.includes(course.id)
        )

        if (assignedTeacher) {
          missingCourses.push({
            id: course.id,
            label: course.label,
            level: course.level,
            teacher_name: assignedTeacher.name,
            teacher_whatsapp: assignedTeacher.whatsapp
          })
        }
      }
    }

    return NextResponse.json({ missingCourses })
  } catch (error) {
    console.error('Error obteniendo cursos faltantes:', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
