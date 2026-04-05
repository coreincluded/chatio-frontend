'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { en } from './locales/en'
import { zhTW } from './locales/zh-TW'

export type Locale = 'en' | 'zh-TW'

interface I18nContextType {
  locale: Locale
  setLocale: (locale: Locale) => void
  t: typeof en
}

const I18nContext = createContext<I18nContextType | undefined>(undefined)

const translations: Record<Locale, typeof en> = {
  en,
  'zh-TW': zhTW,
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('en')

  // Initialize locale from localStorage on mount
  useEffect(() => {
    const savedLocale = localStorage.getItem('locale') as Locale | null
    if (savedLocale && savedLocale in translations) {
      setLocaleState(savedLocale)
    }
  }, [])

  const setLocale = (newLocale: Locale) => {
    setLocaleState(newLocale)
    localStorage.setItem('locale', newLocale)
    document.documentElement.lang = newLocale === 'zh-TW' ? 'zh-TW' : 'en'
  }

  return (
    <I18nContext.Provider value={{ locale, setLocale, t: translations[locale] }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useTranslation() {
  const context = useContext(I18nContext)
  if (!context) {
    throw new Error('useTranslation must be used within I18nProvider')
  }
  return context
}
