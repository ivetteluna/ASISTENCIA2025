'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Plus, Edit, Trash2, Phone, Eye, EyeOff, Copy, MessageCircle, User, BookOpen, CheckCircle, Key, Shield } from 'lucide-react'
import { User as UserType, Course } from '@/types/database'
import { UserDialog } from './user-dialog'

export default function UsersPage() {
  const [users, setUsers] = useState<UserType[]>([])
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingUser, setEditingUser] = useState<UserType | null>(null)
  const [showPasswords, setShowPasswords] = useState<{ [key: number]: boolean }>({})
  const [message, setMessage] = useState('')

  useEffect(() => {
    fetchUsers()
    fetchCourses()
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users')
      if (response.ok) {
        const data = await response.json()
        setUsers(data.users.filter((u: UserType) => u.role === 'docente'))
      }
    } catch (error) {
      console.error('Error obteniendo usuarios:', error)
    } finally {
      setLoading(false)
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
    }
  }

  const handleDelete = async (userId: number) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este usuario?')) {
      return
    }

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        fetchUsers()
        setMessage('Usuario eliminado correctamente')
        setTimeout(() => setMessage(''), 3000)
      }
    } catch (error) {
      console.error('Error eliminando usuario:', error)
      setMessage('Error al eliminar usuario')
    }
  }

  const getCourseLabels = (courseIds: number[]) => {
    return courseIds
      .map(id => courses.find(c => c.id === id)?.label)
      .filter(Boolean)
  }

  const togglePasswordVisibility = (userId: number) => {
    setShowPasswords(prev => ({
      ...prev,
      [userId]: !prev[userId]
    }))
  }

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text)
    setMessage(`${type} copiado al portapapeles`)
    setTimeout(() => setMessage(''), 2000)
  }

  const openWhatsApp = (phoneNumber: string, userName: string, username: string, password: string) => {
    if (!phoneNumber) return
    
    // Limpiar el número de teléfono
    const cleanNumber = phoneNumber.replace(/\D/g, '')
    
    // Mensaje con credenciales
    const message = `Hola ${userName}, te saludo desde el Centro Educativo Carlos Díaz. 

🎓 *Acceso al Sistema de Asistencia Escolar*

📱 *Tus credenciales de acceso son:*
👤 Usuario: ${username}
🔑 Contraseña: ${password}

🌐 Ingresa al sistema para reportar la asistencia diaria de tus cursos.

¡Cualquier duda, no dudes en contactarnos!`
    
    // Crear URL de WhatsApp
    const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`
    
    // Abrir en nueva ventana
    window.open(whatsappUrl, '_blank')
  }

  const copyCredentials = (username: string, password: string) => {
    const credentials = `Usuario: ${username}\nContraseña: ${password}`
    navigator.clipboard.writeText(credentials)
    setMessage('Credenciales copiadas al portapapeles')
    setTimeout(() => setMessage(''), 2000)
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Usuarios Docentes</h1>
          <Button disabled>
            <Plus className="h-4 w-4 mr-2" />
            Nuevo Docente
          </Button>
        </div>
        <div className="grid gap-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Usuarios Docentes</h1>
          <p className="text-gray-600">Gestiona los docentes del sistema</p>
        </div>
        <Button onClick={() => {
          setEditingUser(null)
          setDialogOpen(true)
        }} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="h-4 w-4 mr-2" />
          Nuevo Docente
        </Button>
      </div>

      {/* Mensaje de estado */}
      {message && (
        <Alert variant={message.includes('Error') ? 'destructive' : 'default'}>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      <div className="grid gap-6">
        {users.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <User className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">No hay docentes registrados</p>
              <p className="text-gray-400 text-sm mt-2">
                Crea el primer docente para comenzar
              </p>
            </CardContent>
          </Card>
        ) : (
          users.map((user) => {
            const assignedCourseLabels = getCourseLabels(user.assigned_courses)
            const displayPassword = user.plain_password || user.password_hash
            
            return (
              <Card key={user.id} className="hover:shadow-lg transition-shadow duration-200 border-l-4 border-l-blue-500">
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-start space-x-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center">
                        <User className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <CardTitle className="flex items-center gap-3 text-xl">
                          {user.name}
                          {!user.is_active && (
                            <Badge variant="secondary">Inactivo</Badge>
                          )}
                          {user.is_active && (
                            <Badge className="bg-green-100 text-green-800">Activo</Badge>
                          )}
                        </CardTitle>
                        <CardDescription className="text-base mt-1">
                          @{user.username}
                        </CardDescription>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingUser(user)
                          setDialogOpen(true)
                        }}
                        className="hover:bg-blue-50"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(user.id)}
                        className="hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Credenciales */}
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-gray-900 flex items-center">
                        <Shield className="h-4 w-4 mr-2 text-blue-600" />
                        Credenciales de Acceso
                      </h4>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyCredentials(user.username, displayPassword)}
                        className="text-xs"
                      >
                        <Copy className="h-3 w-3 mr-1" />
                        Copiar Todo
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium text-gray-600 flex items-center">
                          <User className="h-3 w-3 mr-1" />
                          Usuario:
                        </label>
                        <div className="flex items-center space-x-2 mt-1">
                          <code className="bg-white px-3 py-2 rounded border text-sm font-mono flex-1 border-blue-200">
                            {user.username}
                          </code>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(user.username, 'Usuario')}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-600 flex items-center">
                          <Key className="h-3 w-3 mr-1" />
                          Contraseña:
                        </label>
                        <div className="flex items-center space-x-2 mt-1">
                          <code className="bg-white px-3 py-2 rounded border text-sm font-mono flex-1 border-blue-200">
                            {showPasswords[user.id] ? displayPassword : '••••••••'}
                          </code>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => togglePasswordVisibility(user.id)}
                          >
                            {showPasswords[user.id] ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(displayPassword, 'Contraseña')}
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* WhatsApp */}
                  {user.whatsapp && (
                    <div className="flex items-center justify-between p-4 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center">
                          <Phone className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <p className="font-medium text-green-900">WhatsApp</p>
                          <p className="text-sm text-green-700 font-mono">{user.whatsapp}</p>
                        </div>
                      </div>
                      <Button
                        onClick={() => openWhatsApp(user.whatsapp!, user.name, user.username, displayPassword)}
                        className="bg-green-600 hover:bg-green-700 text-white shadow-md"
                        size="sm"
                      >
                        <MessageCircle className="h-4 w-4 mr-2" />
                        Enviar Credenciales
                      </Button>
                    </div>
                  )}

                  {/* Cursos asignados */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center">
                      <BookOpen className="h-4 w-4 mr-2" />
                      Cursos Asignados ({user.assigned_courses.length})
                    </h4>
                    {assignedCourseLabels.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {assignedCourseLabels.map((courseLabel, index) => (
                          <Badge key={index} variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                            {courseLabel}
                          </Badge>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-gray-500 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                        <BookOpen className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                        <p className="text-sm">Sin cursos asignados</p>
                        <p className="text-xs text-gray-400 mt-1">Edita el usuario para asignar cursos</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>

      <UserDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        user={editingUser}
        courses={courses}
        onSuccess={() => {
          fetchUsers()
          setDialogOpen(false)
          setEditingUser(null)
          setMessage('Usuario guardado correctamente')
          setTimeout(() => setMessage(''), 3000)
        }}
      />
    </div>
  )
}
