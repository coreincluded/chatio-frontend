'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Avatar } from '@/components/ui/avatar'
import {
  MessageSquare,
  Zap,
  Settings,
  BarChart3,
  LayoutGrid,
  LogOut,
  ChevronDown,
  Users,
  Plug,
  Calendar,
} from 'lucide-react'
import { useState } from 'react'
import { User } from '@/types'
import { authApi } from '@/lib/api'
import { useTranslation } from '@/lib/i18n'

interface SidebarProps {
  user: User | null
  orgName: string
}

export function Sidebar({ user, orgName }: SidebarProps) {
  const pathname = usePathname()
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const { t } = useTranslation()

  const handleLogout = () => {
    authApi.logout()
    router.push('/auth/login')
  }

  const navItems = [
    {
      label: t.nav.inbox,
      href: '/dashboard/inbox',
      icon: MessageSquare,
    },
    {
      label: 'Contacts',
      href: '/dashboard/contacts',
      icon: Users,
    },
    {
      label: t.nav.automations,
      href: '/dashboard/automations',
      icon: Zap,
    },
    {
      label: 'Appointments',
      href: '/dashboard/appointments',
      icon: Calendar,
    },
    {
      label: t.nav.channels,
      href: '/dashboard/channels',
      icon: LayoutGrid,
    },
    {
      label: 'Integrations',
      href: '/dashboard/integrations',
      icon: Plug,
    },
    {
      label: t.nav.analytics,
      href: '/dashboard/analytics',
      icon: BarChart3,
    },
    {
      label: 'Team',
      href: '/dashboard/team',
      icon: Users,
    },
    {
      label: t.nav.settings,
      href: '/dashboard/settings',
      icon: Settings,
    },
  ]

  return (
    <aside className="w-64 bg-slate-50 dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700 flex flex-col h-screen sticky top-0">
      {/* Logo Section */}
      <div className="p-6 border-b border-slate-200 dark:border-slate-700">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">
            C
          </div>
          <div>
            <div className="font-bold text-sm text-slate-900 dark:text-white">Chatio</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{orgName}</div>
          </div>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-4 space-y-2">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/')
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-4 py-2 rounded-lg font-medium text-sm transition-colors',
                isActive
                  ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-200'
                  : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
              )}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </Link>
          )
        })}
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-700 space-y-3">
        <div className="relative">
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <Avatar
              initials={user?.full_name ? user.full_name.substring(0, 2).toUpperCase() : user?.username.substring(0, 2).toUpperCase()}
              size="sm"
            />
            <div className="text-left flex-1 min-w-0">
              <div className="text-sm font-medium text-slate-900 dark:text-white truncate">
                {user?.full_name || user?.username}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {user?.email}
              </div>
            </div>
            <ChevronDown className={cn('w-4 h-4 text-slate-500 transition-transform', isOpen && 'rotate-180')} />
          </button>

          {isOpen && (
            <div className="absolute bottom-full left-0 right-0 mb-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-lg z-10">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg"
              >
                <LogOut className="w-4 h-4" />
                {t.nav.logout}
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
