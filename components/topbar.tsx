'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Bell, Moon, Sun, Settings, Globe, Check } from 'lucide-react'
import { useTranslation, type Locale } from '@/lib/i18n'

interface TopbarProps {
  title: string
}

export function Topbar({ title }: TopbarProps) {
  const [theme, setTheme] = useState('light')
  const [mounted, setMounted] = useState(false)
  const [showLanguageMenu, setShowLanguageMenu] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const { locale, setLocale } = useTranslation()

  useEffect(() => {
    setMounted(true)
    const isDark = document.documentElement.classList.contains('dark')
    setTheme(isDark ? 'dark' : 'light')
  }, [])

  const toggleTheme = () => {
    if (!mounted) return
    const isDark = document.documentElement.classList.contains('dark')
    const newTheme = isDark ? 'light' : 'dark'

    if (newTheme === 'dark') {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
    setTheme(newTheme)
  }

  const handleLanguageChange = (newLocale: Locale) => {
    setLocale(newLocale)
    setShowLanguageMenu(false)
  }

  if (!mounted) return null

  const languages: { code: Locale; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'zh-TW', label: '繁體中文' },
  ]

  return (
    <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 px-6 flex items-center justify-between sticky top-0 z-40">
      <h1 className="text-xl font-semibold text-slate-900 dark:text-white">{title}</h1>

      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setShowNotifications(!showNotifications)}
          className="relative"
        >
          <Bell className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full" />
        </Button>
        {showNotifications && (
          <div className="absolute top-full right-0 mt-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-lg z-50 w-72 p-4">
            <h3 className="font-semibold text-sm text-slate-900 dark:text-white mb-2">Notifications</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">No new notifications</p>
          </div>
        )}

        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
        >
          {theme === 'dark' ? (
            <Sun className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          ) : (
            <Moon className="w-5 h-5 text-slate-600" />
          )}
        </Button>

        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowLanguageMenu(!showLanguageMenu)}
            className="relative"
          >
            <Globe className="w-5 h-5 text-slate-600 dark:text-slate-400" />
          </Button>

          {showLanguageMenu && (
            <div className="absolute top-full right-0 mt-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-lg z-50 min-w-[140px]">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => handleLanguageChange(lang.code)}
                  className="w-full flex items-center justify-between px-4 py-2 text-sm text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-700 first:rounded-t-lg last:rounded-b-lg transition-colors"
                >
                  {lang.label}
                  {locale === lang.code && (
                    <Check className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="w-px h-6 bg-slate-200 dark:bg-slate-700" />

        <Button variant="ghost" size="icon">
          <Settings className="w-5 h-5 text-slate-600 dark:text-slate-400" />
        </Button>
      </div>
    </header>
  )
}
