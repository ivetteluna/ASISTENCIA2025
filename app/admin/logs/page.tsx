'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ArrowLeft, MessageSquare, Search, Filter, CheckCircle, XCircle, Clock } from 'lucide-react'

interface LogEntry {
  id: number
  date: string
  user_id: number
  user_name: string
  status: 'sent' | 'skipped' | 'failed'
  reason?: string
  provider_response?: string
  created_at: string
}

export default function LogsPage() {
  const router = useRouter()
  const [logs, setLogs] = useState<LogEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  // Datos simulados para demostración
  useEffect(() => {
    const simulatedLogs: LogEntry[] = [
      {
        id: 1,
        date: '2025-01-08',
        user_id: 2,
        user_name: 'María González',
        status: 'sent',
        reason: 'Recordatorio automático - falta reporte Primero A',
        provider_response: 'Mensaje enviado exitosamente',
        created_at: '2025-01-08T08:30:00Z'
      },
      {
        id: 2,
        date: '2025-01-08',
        user_id: 3,
        user_name: 'Carlos Rodríguez',
        status: 'skipped',
        reason: 'Todos los reportes completados',
        created_at: '2025-01-08T08:30:00Z'
      },
      {
        id: 3,
        date: '2025-01-07',
        user_id: 4,
        user_name: 'Ana Martínez',
        status: 'failed',
        reason: 'Recordatorio automático - falta reporte Segundo B',
        provider_response: 'Error: Número de WhatsApp inválido',
        created_at: '2025-01-07T08:30:00Z'
      },
      {
        id: 4,
        date: '2025-01-07',
        user_id: 2,
        user_name: 'María González',
        status: 'sent',
        reason: 'Recordatorio automático - falta reporte Primero A',
        provider_response: 'Mensaje enviado exitosamente',
        created_at: '2025-01-07T08:30:00Z'
      }
    ]
    
    setTimeout(() => {
      setLogs(simulatedLogs)
      setLoading(false)
    }, 1000)
  }, [])

  const filteredLogs = logs.filter(log => {
    const matchesSearch = log.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         log.reason?.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || log.status === statusFilter
    return matchesSearch && matchesStatus
  })

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'sent':
        return <CheckCircle className="h-4 w-4 text-green-600" />
      case 'failed':
        return <XCircle className="h-4 w-4 text-red-600" />
      case 'skipped':
        return <Clock className="h-4 w-4 text-gray-600" />
      default:
        return null
    }
  }

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'sent':
        return <Badge className="bg-green-100 text-green-800">Enviado</Badge>
      case 'failed':
        return <Badge variant="destructive">Fallido</Badge>
      case 'skipped':
        return <Badge variant="secondary">Omitido</Badge>
      default:
        return <Badge variant="outline">{status}</Badge>
    }
  }

  const stats = {
    total: logs.length,
    sent: logs.filter(l => l.status === 'sent').length,
    failed: logs.filter(l => l.status === 'failed').length,
    skipped: logs.filter(l => l.status === 'skipped').length
  }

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
            <h1 className="text-3xl font-bold text-gray-900">Bitácora de Recordatorios</h1>
            <p className="text-gray-600">Historial de recordatorios enviados por WhatsApp</p>
          </div>
        </div>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total</p>
                <p className="text-2xl font-bold">{stats.total}</p>
              </div>
              <MessageSquare className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Enviados</p>
                <p className="text-2xl font-bold text-green-600">{stats.sent}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Fallidos</p>
                <p className="text-2xl font-bold text-red-600">{stats.failed}</p>
              </div>
              <XCircle className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Omitidos</p>
                <p className="text-2xl font-bold text-gray-600">{stats.skipped}</p>
              </div>
              <Clock className="h-8 w-8 text-gray-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filtros */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Filter className="h-5 w-5" />
            <span>Filtros</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="search">Buscar</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Buscar por docente o razón..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="status">Estado</Label>
              <select
                id="status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="all">Todos</option>
                <option value="sent">Enviados</option>
                <option value="failed">Fallidos</option>
                <option value="skipped">Omitidos</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Logs */}
      <Card>
        <CardHeader>
          <CardTitle>Historial de Recordatorios</CardTitle>
          <CardDescription>
            Registro detallado de todos los recordatorios procesados
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-16 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : filteredLogs.length === 0 ? (
            <div className="text-center py-8">
              <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No se encontraron registros</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredLogs.map((log) => (
                <div key={log.id} className="border rounded-lg p-4 hover:bg-gray-50">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      {getStatusIcon(log.status)}
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <h4 className="font-medium text-gray-900">{log.user_name}</h4>
                          {getStatusBadge(log.status)}
                        </div>
                        <p className="text-sm text-gray-600 mb-1">{log.reason}</p>
                        {log.provider_response && (
                          <p className="text-xs text-gray-500">{log.provider_response}</p>
                        )}
                      </div>
                    </div>
                    <div className="text-right text-sm text-gray-500">
                      <p>{new Date(log.created_at).toLocaleDateString('es-ES')}</p>
                      <p>{new Date(log.created_at).toLocaleTimeString('es-ES')}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
