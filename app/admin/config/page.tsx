'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, Settings, Save, Image, Clock, MessageSquare } from 'lucide-react'

export default function ConfigPage() {
  const router = useRouter()
  const [config, setConfig] = useState({
    logo_url: 'https://i.ibb.co/wz8XYtQ/NUEVO-LOGO.png',
    timezone: 'America/Santo_Domingo',
    reminder_hour: 8,
    reminder_minute: 30,
    workdays: [1, 2, 3, 4, 5], // Lunes a Viernes
    whatsapp_enabled: true,
    email_notifications: false
  })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleSave = async () => {
    setLoading(true)
    setMessage('')
    
    try {
      // Simulación de guardado
      await new Promise(resolve => setTimeout(resolve, 1000))
      setMessage('Configuración guardada correctamente')
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      setMessage('Error al guardar la configuración')
    } finally {
      setLoading(false)
    }
  }

  const handleWorkdayChange = (day: number, checked: boolean) => {
    setConfig(prev => ({
      ...prev,
      workdays: checked 
        ? [...prev.workdays, day].sort()
        : prev.workdays.filter(d => d !== day)
    }))
  }

  const weekdays = [
    { value: 1, label: 'Lunes' },
    { value: 2, label: 'Martes' },
    { value: 3, label: 'Miércoles' },
    { value: 4, label: 'Jueves' },
    { value: 5, label: 'Viernes' },
    { value: 6, label: 'Sábado' },
    { value: 0, label: 'Domingo' }
  ]

  return (
    <div className="space-y-6">
      {/* Header con botón regresar */}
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
            <h1 className="text-3xl font-bold text-gray-900">Configuración</h1>
            <p className="text-gray-600">Ajusta la configuración del sistema</p>
          </div>
        </div>
        <Button onClick={handleSave} disabled={loading}>
          <Save className="h-4 w-4 mr-2" />
          {loading ? 'Guardando...' : 'Guardar Cambios'}
        </Button>
      </div>

      {/* Mensaje de estado */}
      {message && (
        <Alert variant={message.includes('Error') ? 'destructive' : 'default'}>
          <AlertDescription>{message}</AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Configuración General */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Settings className="h-5 w-5" />
              <span>Configuración General</span>
            </CardTitle>
            <CardDescription>
              Ajustes básicos del sistema
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="logo_url">URL del Logo Institucional</Label>
              <Input
                id="logo_url"
                value={config.logo_url}
                onChange={(e) => setConfig(prev => ({ ...prev, logo_url: e.target.value }))}
                placeholder="https://ejemplo.com/logo.png"
              />
              <div className="flex items-center space-x-2 mt-2">
                <Image className="h-4 w-4" />
                <span className="text-sm text-gray-600">Vista previa:</span>
                <img 
                  src={config.logo_url || "/placeholder.svg"} 
                  alt="Logo preview" 
                  className="h-8 w-auto object-contain"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone">Zona Horaria</Label>
              <Input
                id="timezone"
                value={config.timezone}
                onChange={(e) => setConfig(prev => ({ ...prev, timezone: e.target.value }))}
                placeholder="America/Santo_Domingo"
              />
            </div>
          </CardContent>
        </Card>

        {/* Configuración de Recordatorios */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <span>Recordatorios WhatsApp</span>
            </CardTitle>
            <CardDescription>
              Configuración de recordatorios automáticos
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="whatsapp_enabled">Habilitar Recordatorios</Label>
                <p className="text-sm text-gray-600">
                  Enviar recordatorios automáticos por WhatsApp
                </p>
              </div>
              <Switch
                id="whatsapp_enabled"
                checked={config.whatsapp_enabled}
                onCheckedChange={(checked) => setConfig(prev => ({ ...prev, whatsapp_enabled: checked }))}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="reminder_hour">Hora</Label>
                <Input
                  id="reminder_hour"
                  type="number"
                  min="0"
                  max="23"
                  value={config.reminder_hour}
                  onChange={(e) => setConfig(prev => ({ ...prev, reminder_hour: parseInt(e.target.value) }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reminder_minute">Minutos</Label>
                <Input
                  id="reminder_minute"
                  type="number"
                  min="0"
                  max="59"
                  value={config.reminder_minute}
                  onChange={(e) => setConfig(prev => ({ ...prev, reminder_minute: parseInt(e.target.value) }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Días Laborales</Label>
              <div className="grid grid-cols-2 gap-2">
                {weekdays.map((day) => (
                  <div key={day.value} className="flex items-center space-x-2">
                    <Switch
                      id={`day-${day.value}`}
                      checked={config.workdays.includes(day.value)}
                      onCheckedChange={(checked) => handleWorkdayChange(day.value, checked)}
                    />
                    <Label htmlFor={`day-${day.value}`} className="text-sm">
                      {day.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Configuración de Notificaciones */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Clock className="h-5 w-5" />
              <span>Notificaciones</span>
            </CardTitle>
            <CardDescription>
              Configuración de notificaciones del sistema
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label htmlFor="email_notifications">Notificaciones por Email</Label>
                <p className="text-sm text-gray-600">
                  Recibir notificaciones por correo electrónico
                </p>
              </div>
              <Switch
                id="email_notifications"
                checked={config.email_notifications}
                onCheckedChange={(checked) => setConfig(prev => ({ ...prev, email_notifications: checked }))}
              />
            </div>
          </CardContent>
        </Card>

        {/* Información del Sistema */}
        <Card>
          <CardHeader>
            <CardTitle>Información del Sistema</CardTitle>
            <CardDescription>
              Detalles técnicos del sistema
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm font-medium">Versión:</span>
              <span className="text-sm text-gray-600">1.0.0</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Base de Datos:</span>
              <span className="text-sm text-gray-600">Supabase PostgreSQL</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium">Última Actualización:</span>
              <span className="text-sm text-gray-600">
                {new Date().toLocaleDateString('es-ES')}
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
