import bcrypt from 'bcryptjs'
import { supabase } from './supabase'
import { User } from '@/types/database'

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10)
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export async function authenticateUser(username: string, password: string): Promise<User | null> {
  try {
    const { data: user, error } = await supabase
      .from('users')
      .select('*')
      .eq('username', username)
      .eq('is_active', true)
      .single()

    if (error) {
      console.error('Error buscando usuario:', error)
      return null
    }

    if (!user) {
      console.error('Usuario no encontrado')
      return null
    }

    console.log('Usuario encontrado:', user.username)
    
    // Verificar contraseña
    const isValid = await verifyPassword(password, user.password_hash)
    console.log('Contraseña válida:', isValid)
    
    if (!isValid) {
      return null
    }

    return user
  } catch (error) {
    console.error('Error en authenticateUser:', error)
    return null
  }
}

export function isAdmin(user: User): boolean {
  return user.role === 'admin'
}

export function isDocente(user: User): boolean {
  return user.role === 'docente'
}
