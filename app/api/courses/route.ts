import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

export async function GET() {
  try {
    console.log('Obteniendo cursos desde la base de datos...')
    
    const { data: courses, error } = await supabase
      .from('courses')
      .select('*')
      .order('level', { ascending: true })
      .order('grade', { ascending: true })
      .order('section', { ascending: true })

    if (error) {
      console.error('Error obteniendo cursos:', error)
      throw error
    }

    console.log('Cursos obtenidos de la BD:', courses?.length)

    // Filtrar duplicados basados en level, grade, section
    const uniqueCourses = courses?.filter((course, index, self) => 
      index === self.findIndex(c => 
        c.level === course.level && 
        c.grade === course.grade && 
        c.section === course.section
      )
    ) || []

    console.log('Cursos únicos después del filtro:', uniqueCourses.length)

    // Asegurar que los campos de matrícula existan
    const coursesWithEnrollment = uniqueCourses.map(course => ({
      ...course,
      matricula_hembras: course.matricula_hembras || 0,
      matricula_varones: course.matricula_varones || 0
    }))

    return NextResponse.json({ courses: coursesWithEnrollment })
  } catch (error) {
    console.error('Error obteniendo cursos:', error)
    return NextResponse.json({ error: 'Error interno: ' + (error as Error).message }, { status: 500 })
  }
}
