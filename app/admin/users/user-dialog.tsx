'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { User, Course } from '@/types/database'

interface UserDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  user: User | null
  courses: Course[]
  onSuccess: () => void
}

export function UserDialog({ open, onOpenChange, user, courses, onSuccess }: UserDialogProps) {
  const [formData, setFormData] = useState({
    name: '',
    username: '',
    password: '',
    whatsapp: '',
    assigned_courses: [] as number[],
    is_active: true
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name,
        username: user.username,
        password: '',
        whatsapp: user.whatsapp || '',
        assigned_courses: user.assigned_courses,
        is_active: user.is_active
      })
    } else {
      setFormData({
        name: '',
        username: '',
        password: '',
        whatsapp: '',
        assigned_courses: [],
        is_active: true
      })
    }
    setError('')
  }, [user, open])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const url = user ? `/api/users/${user.id}` : '/api/users'
      const method = user ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      const data = await response.json()

      if (response.ok) {
        onSuccess()
      } else {
        setError(data.error || 'Error al guardar usuario')
      }
    } catch (error) {
      setError('Error de conexión')
    } finally {
      setLoading(false)
    }
  }

  const handleCourseChange = (courseId: number, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      assigned_courses: checked
        ? [...prev.assigned_courses, courseId]
        : prev.assigned_courses.filter(id => id !== courseId)
    }))
  }

  const coursesByLevel = courses.reduce((acc, course) => {
    if (!acc[course.level]) {
      acc[course.level] = []
    }
    acc[course.level].push(course)
    return acc
  }, {} as Record<string, Course[]>)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {user ? 'Editar Docente' : 'Nuevo Docente'}
          </DialogTitle>
          <DialogDescription>
            {user ? 'Modifica los datos del docente' : 'Ingresa los datos del nuevo docente'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Nombre completo</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                required
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="username">Usuario</Label>
              <Input
                id="username"
                value={formData.username}
                onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                required
                disabled={loading}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="password">
                {user ? 'Nueva contraseña (opcional)' : 'Contraseña'}
              </Label>
              <Input
                id="password"
                type="password"
                value={formData.password}
                onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                required={!user}
                disabled={loading}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="whatsapp">WhatsApp (opcional)</Label>
              <Input
                id="whatsapp"
                value={formData.whatsapp}
                onChange={(e) => setFormData(prev => ({ ...prev, whatsapp: e.target.value }))}
                placeholder="Ej: +1809XXXXXXX"
                disabled={loading}
              />
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Switch
              id="is_active"
              checked={formData.is_active}
              onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
              disabled={loading}
            />
            <Label htmlFor="is_active">Usuario activo</Label>
          </div>

          <div className="space-y-3">
            <Label>Cursos asignados</Label>
            <div className="space-y-4 max-h-60 overflow-y-auto border rounded-lg p-4">
              {Object.entries(coursesByLevel).map(([level, levelCourses]) => (
                <div key={level}>
                  <h4 className="font-medium text-sm text-gray-700 mb-2">{level}</h4>
                  <div className="grid grid-cols-2 gap-2">
                    {levelCourses.map((course) => (
                      <div key={course.id} className="flex items-center space-x-2">
                        <Checkbox
                          id={`course-${course.id}`}
                          checked={formData.assigned_courses.includes(course.id)}
                          onCheckedChange={(checked) => handleCourseChange(course.id, checked as boolean)}
                          disabled={loading}
                        />
                        <Label htmlFor={`course-${course.id}`} className="text-sm">
                          {course.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Guardando...' : (user ? 'Actualizar' : 'Crear')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
