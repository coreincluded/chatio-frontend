'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Sidebar } from '@/components/sidebar'
import { Topbar } from '@/components/topbar'
import { authApi } from '@/lib/api'
import { useTranslation } from '@/lib/i18n'
import { User } from '@/types'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const pathname = usePathname()
  const { t } = useTranslation()
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [pageTitle, setPageTitle] = useState('Dashboard')

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const currentUser = await authApi.me()
        setUser(currentUser)
      } catch (error) {
        router.push('/auth/login')
      } finally {
        setIsLoading(false)
      }
    }

    checkAuth()
  }, [router])

  useEffect(() => {
    const getTitleFromPathname = () => {
      if (pathname === '/dashboard' || pathname === '/dashboard/') {
        return t.nav.dashboard
      }
      if (pathname.startsWith('/dashboard/inbox')) {
        return t.nav.inbox
      }
      if (pathname.startsWith('/dashboard/contacts')) {
        return 'Contacts'
      }
      if (pathname.startsWith('/dashboard/channels')) {
        return t.nav.channels
      }
      if (pathname.startsWith('/dashboard/automations')) {
        return t.nav.automations
      }
      if (pathname.startsWith('/dashboard/analytics')) {
        return t.nav.analytics
      }
      if (pathname.startsWith('/dashboard/settings')) {
        return t.nav.settings
      }
      if (pathname.startsWith('/dashboard/appointments')) {
        return 'Appointments'
      }
      if (pathname.startsWith('/dashboard/integrations')) {
        return 'Integrations'
      }
      return t.nav.dashboard
    }

    setPageTitle(getTitleFromPathname())
  }, [pathname, t])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600 dark:text-slate-400">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950">
      <Sidebar user={user} orgName="My Organization" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar title={pageTitle} />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
