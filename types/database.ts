export interface User {
  id: number
  role: 'admin' | 'docente'
  name: string
  username: string
  password_hash: string
  plain_password?: string
  whatsapp?: string
  assigned_courses: number[]
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Course {
  id: number
  level: 'Inicial' | 'Primario' | 'Secundario'
  grade: string
  section: string
  label: string
  matricula_hembras: number
  matricula_varones: number
  created_at: string
  updated_at?: string
}

export interface Attendance {
  id: number
  course_id: number
  date: string
  hembras: number
  varones: number
  created_by: number
  created_at: string
  updated_at: string
}

export interface Config {
  id: number
  logo_url: string
  timezone: string
  reminder_hour: number
  reminder_minute: number
  workdays: number[]
  created_at: string
  updated_at: string
}

export interface ReminderLog {
  id: number
  date: string
  user_id: number
  status: 'sent' | 'skipped' | 'failed'
  reason?: string
  provider_response?: string
  created_at: string
}

export interface AttendanceStats {
  course_id: number
  course_label: string
  level: string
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

export interface LevelStats {
  level: string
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

export interface GeneralStats {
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
