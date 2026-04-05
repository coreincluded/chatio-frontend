'use client'

import { useEffect, useState } from 'react'
import { authApi } from '@/lib/api'
import { User } from '@/types'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { AlertCircle, Copy, RefreshCw } from 'lucide-react'
import { useTranslation } from '@/lib/i18n'

export default function SettingsPage() {
  const { t } = useTranslation()
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
  })
  const [translationSettings, setTranslationSettings] = useState({
    auto_translate_incoming: false,
    auto_translate_outgoing: false,
    default_language: 'en',
    supported_languages: ['en', 'ja', 'zh-tw'],
  })

  useEffect(() => {
    const loadUser = async () => {
      try {
        const currentUser = await authApi.me()
        setUser(currentUser)
        setFormData({
          full_name: currentUser.full_name || '',
          email: currentUser.email,
        })
      } catch (error) {
        console.error('Failed to load user:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadUser()
  }, [])

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSaving(true)

    try {
      // In a real app, you'd have an updateProfile API
      setMessage(t.settings.success)
      setTimeout(() => setMessage(''), 3000)
    } catch (error) {
      setMessage(t.settings.failed)
    } finally {
      setIsSaving(false)
    }
  }

  const handleCopyApiKey = (key: string) => {
    navigator.clipboard.writeText(key)
    setMessage(t.settings.copied)
    setTimeout(() => setMessage(''), 2000)
  }

  const mockApiKey = 'sk_live_' + Math.random().toString(36).substring(2, 15)

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.settings.title}</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">{t.settings.subtitle}</p>
      </div>

      {message && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg text-sm text-green-800 dark:text-green-200">
          {message}
        </div>
      )}

      {/* Profile Settings */}
      <Card>
        <CardHeader>
          <CardTitle>{t.settings.profile.title}</CardTitle>
          <CardDescription>{t.settings.profile.subtitle}</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              <Skeleton className="h-10" />
              <Skeleton className="h-10" />
            </div>
          ) : (
            <form onSubmit={handleSaveProfile} className="space-y-4 max-w-md">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.settings.profile.email}</label>
                <Input
                  type="email"
                  value={formData.email}
                  disabled
                  className="opacity-60"
                />
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.settings.profile.emailCannotChange}</p>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.settings.profile.fullName}</label>
                <Input
                  type="text"
                  value={formData.full_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                  placeholder={t.settings.profile.fullNamePlaceholder}
                />
              </div>

              <Button type="submit" isLoading={isSaving}>
                {t.settings.profile.save}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      {/* Organization Settings */}
      <Card>
        <CardHeader>
          <CardTitle>{t.settings.organization.title}</CardTitle>
          <CardDescription>{t.settings.organization.subtitle}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">{t.settings.organization.name}</p>
              <p className="text-lg font-semibold text-slate-900 dark:text-white">My Organization</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">{t.settings.organization.plan}</p>
              <Badge variant="default">{t.settings.organization.professional}</Badge>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">{t.settings.organization.members}</p>
              <p className="text-lg font-semibold text-slate-900 dark:text-white">1</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">{t.settings.organization.created}</p>
              <p className="text-lg font-semibold text-slate-900 dark:text-white">Jan 15, 2024</p>
            </div>
          </div>
          <Button variant="outline">{t.settings.organization.edit}</Button>
        </CardContent>
      </Card>

      {/* API Keys */}
      <Card>
        <CardHeader>
          <CardTitle>{t.settings.apiKeys.title}</CardTitle>
          <CardDescription>{t.settings.apiKeys.subtitle}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.settings.apiKeys.liveKey}</p>
              <Badge>{t.settings.apiKeys.active}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-sm font-mono text-slate-900 dark:text-white bg-white dark:bg-slate-950 p-2 rounded overflow-x-auto">
                {mockApiKey}
              </code>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleCopyApiKey(mockApiKey)}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              {t.settings.apiKeys.useFor}
            </p>
          </div>

          <Button variant="outline" className="gap-2">
            <RefreshCw className="w-4 h-4" />
            {t.settings.apiKeys.generateNew}
          </Button>
        </CardContent>
      </Card>

      {/* Subscription */}
      <Card>
        <CardHeader>
          <CardTitle>{t.settings.subscription.title}</CardTitle>
          <CardDescription>{t.settings.subscription.subtitle}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">{t.settings.subscription.currentPlan}</p>
              <p className="text-lg font-semibold text-slate-900 dark:text-white">{t.settings.organization.professional}</p>
            </div>
            <div>
              <p className="text-sm text-slate-600 dark:text-slate-400">{t.settings.subscription.renewalDate}</p>
              <p className="text-lg font-semibold text-slate-900 dark:text-white">Feb 15, 2025</p>
            </div>
          </div>

          <div className="space-y-2 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-slate-700 dark:text-slate-300">{t.settings.subscription.maxChannels}</span>
              <span className="font-semibold text-slate-900 dark:text-white">{t.settings.subscription.unlimited}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-700 dark:text-slate-300">{t.settings.subscription.maxConversations}</span>
              <span className="font-semibold text-slate-900 dark:text-white">{t.settings.subscription.unlimited}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-700 dark:text-slate-300">{t.settings.subscription.maxAutomations}</span>
              <span className="font-semibold text-slate-900 dark:text-white">{t.settings.subscription.unlimited}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <Button variant="outline">{t.settings.subscription.manage}</Button>
            <Button variant="outline" className="text-red-600 dark:text-red-400">
              {t.settings.subscription.cancel}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Translation Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Translation Settings</CardTitle>
          <CardDescription>Configure automatic translation for messages</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <label className="font-medium text-slate-900 dark:text-white">
                  Auto-translate Incoming Messages
                </label>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Automatically translate customer messages for agents
                </p>
              </div>
              <input
                type="checkbox"
                checked={translationSettings.auto_translate_incoming}
                onChange={(e) =>
                  setTranslationSettings({
                    ...translationSettings,
                    auto_translate_incoming: e.target.checked,
                  })
                }
                className="w-5 h-5 rounded border-slate-300 text-blue-600"
              />
            </div>

            <div className="border-t border-slate-200 dark:border-slate-700 pt-4" />

            <div className="flex items-center justify-between">
              <div>
                <label className="font-medium text-slate-900 dark:text-white">
                  Auto-translate Outgoing Replies
                </label>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Automatically translate agent replies to customer language
                </p>
              </div>
              <input
                type="checkbox"
                checked={translationSettings.auto_translate_outgoing}
                onChange={(e) =>
                  setTranslationSettings({
                    ...translationSettings,
                    auto_translate_outgoing: e.target.checked,
                  })
                }
                className="w-5 h-5 rounded border-slate-300 text-blue-600"
              />
            </div>

            <div className="border-t border-slate-200 dark:border-slate-700 pt-4" />

            <div>
              <label className="block font-medium text-slate-900 dark:text-white mb-2">
                Default Agent Language
              </label>
              <select
                value={translationSettings.default_language}
                onChange={(e) =>
                  setTranslationSettings({
                    ...translationSettings,
                    default_language: e.target.value,
                  })
                }
                className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
              >
                <option value="en">English</option>
                <option value="ja">Japanese</option>
                <option value="zh-tw">Traditional Chinese</option>
                <option value="zh-cn">Simplified Chinese</option>
                <option value="ko">Korean</option>
                <option value="th">Thai</option>
                <option value="vi">Vietnamese</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
                <option value="de">German</option>
              </select>
            </div>

            <div className="border-t border-slate-200 dark:border-slate-700 pt-4" />

            <div>
              <label className="block font-medium text-slate-900 dark:text-white mb-2">
                Auto-detect Languages
              </label>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                Select which languages to auto-detect in incoming messages
              </p>
              <div className="space-y-2">
                {['English', 'Japanese', 'Traditional Chinese', 'Simplified Chinese', 'Korean', 'Thai', 'Vietnamese', 'Spanish', 'French', 'German'].map(lang => (
                  <label key={lang} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" defaultChecked className="w-4 h-4 rounded" />
                    <span className="text-sm text-slate-700 dark:text-slate-300">{lang}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <Button className="w-full bg-blue-600 hover:bg-blue-700 text-white mt-4">
            Save Translation Settings
          </Button>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-200 dark:border-red-900">
        <CardHeader>
          <CardTitle className="text-red-600 dark:text-red-400">{t.settings.dangerZone.title}</CardTitle>
          <CardDescription>{t.settings.dangerZone.subtitle}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button variant="destructive">{t.settings.dangerZone.deleteAccount}</Button>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            {t.settings.dangerZone.deleteWarning}
          </p>
        </CardContent>
      </Card>
    </div>
  )
}
