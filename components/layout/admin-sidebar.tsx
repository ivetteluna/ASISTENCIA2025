'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { LayoutDashboard, Users, FileText, Settings, MessageSquare, Menu, X, ChevronRight, BookOpen } from 'lucide-react'
import { Button } from '@/components/ui/button'

const navigation = [
  { 
    name: 'Dashboard', 
    href: '/admin', 
    icon: LayoutDashboard,
    description: 'Resumen general'
  },
  { 
    name: 'Usuarios', 
    href: '/admin/users', 
    icon: Users,
    description: 'Gestionar docentes'
  },
  { 
    name: 'Matrícula', 
    href: '/admin/enrollment', 
    icon: BookOpen,
    description: 'Configurar matrícula por curso'
  },
  { 
    name: 'Reportes', 
    href: '/admin/reports', 
    icon: FileText,
    description: 'Estadísticas y exportes'
  },
  { 
    name: 'Configuración', 
    href: '/admin/config', 
    icon: Settings,
    description: 'Ajustes del sistema'
  },
  { 
    name: 'Bitácora', 
    href: '/admin/logs', 
    icon: MessageSquare,
    description: 'Historial de recordatorios'
  },
]

export function AdminSidebar() {
  const pathname = usePathname()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setSidebarOpen(true)}
          className="fixed top-4 left-4 z-40 bg-white shadow-md"
        >
          <Menu className="h-6 w-6" />
        </Button>
      </div>

      {/* Sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-gray-600 bg-opacity-75 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-slate-900 to-slate-800 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:inset-0 shadow-xl',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between h-16 px-6 bg-slate-800 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <LayoutDashboard className="h-5 w-5 text-white" />
            </div>
            <span className="text-white font-bold text-lg">Panel Admin</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-white hover:bg-slate-700"
          >
            <X className="h-5 w-5" />
          </Button>
        </div>
        
        {/* Navigation */}
        <nav className="mt-6 px-4">
          <div className="space-y-2">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    'group flex items-center justify-between px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 hover:scale-105',
                    isActive
                      ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                      : 'text-slate-300 hover:bg-slate-700 hover:text-white'
                  )}
                  onClick={() => setSidebarOpen(false)}
                >
                  <div className="flex items-center">
                    <item.icon
                      className={cn(
                        'mr-3 h-5 w-5 flex-shrink-0 transition-colors',
                        isActive ? 'text-white' : 'text-slate-400 group-hover:text-white'
                      )}
                    />
                    <div>
                      <div className="font-medium">{item.name}</div>
                      <div className={cn(
                        'text-xs transition-colors',
                        isActive ? 'text-blue-100' : 'text-slate-500 group-hover:text-slate-300'
                      )}>
                        {item.description}
                      </div>
                    </div>
                  </div>
                  <ChevronRight className={cn(
                    'h-4 w-4 transition-transform',
                    isActive ? 'text-white rotate-90' : 'text-slate-500 group-hover:text-white group-hover:translate-x-1'
                  )} />
                </Link>
              )
            })}
          </div>
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-700">
          <div className="text-center">
            <p className="text-xs text-slate-400">Sistema de Asistencia v1.0</p>
            <p className="text-xs text-slate-500 mt-1">Centro Educativo Carlos Díaz</p>
          </div>
        </div>
      </div>
    </>
  )
}
