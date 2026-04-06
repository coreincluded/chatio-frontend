'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { authApi, apiClient } from '@/lib/api'
import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { useTranslation } from '@/lib/i18n'

type Mode = 'login' | 'forgot' | 'reset'

function LoginPageInner() {
  const router = useRouter()
  const { t } = useTranslation()
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [resetToken, setResetToken] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const searchParams = useSearchParams()

  useEffect(() => {
    const tokenFromUrl = searchParams.get('reset_token')
    if (tokenFromUrl) {
      setResetToken(tokenFromUrl)
      setMode('reset')
    }
  }, [searchParams])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setIsLoading(true)
    try {
      await authApi.login(email, password)
      router.push('/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.detail || t.auth.login.invalidCredentials)
    } finally { setIsLoading(false) }
  }

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setSuccess(''); setIsLoading(true)
    try {
      const r = await apiClient.post('/api/v1/auth/forgot-password', { email })
      if (r.data.reset_token) {
        setResetToken(r.data.reset_token)
        setMode('reset')
        setSuccess('Reset token generated. Enter your new password.')
      } else {
        setError('No account found with that email.')
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Something went wrong.')
    } finally { setIsLoading(false) }
  }

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(''); setSuccess(''); setIsLoading(true)
    try {
      await apiClient.post('/api/v1/auth/reset-password', {
        token: resetToken, new_password: newPassword,
      })
      setSuccess('Password reset! You can now log in.')
      setPassword('')
      setMode('login')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Reset failed.')
    } finally { setIsLoading(false) }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-2">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
              C
            </div>
            <span className="font-bold text-2xl text-slate-900 dark:text-white">Chatio</span>
          </div>
          <CardTitle>
            {mode === 'login' ? t.auth.login.title : mode === 'forgot' ? 'Forgot Password' : 'Reset Password'}
          </CardTitle>
          <CardDescription>
            {mode === 'login' ? t.auth.login.description : mode === 'forgot' ? 'Enter your email to get a reset token' : 'Enter your new password'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {(error || success) && (
            <div className={`flex gap-3 p-3 mb-4 ${error ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800' : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'} border rounded-lg`}>
              {error ? <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" /> : <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />}
              <p className={`text-sm ${error ? 'text-red-800 dark:text-red-200' : 'text-green-800 dark:text-green-200'}`}>{error || success}</p>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.auth.login.email}</label>
                <Input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.auth.login.password}</label>
                <Input type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} disabled={isLoading} required />
              </div>
              <Button type="submit" className="w-full" isLoading={isLoading} disabled={isLoading}>
                {isLoading ? t.auth.login.signingIn : t.auth.login.signIn}
              </Button>
              <button type="button" onClick={() => { setMode('forgot'); setError(''); setSuccess('') }}
                className="w-full text-center text-sm text-blue-600 dark:text-blue-400 hover:underline mt-2">
                Forgot password?
              </button>
            </form>
          )}

          {mode === 'forgot' && (
            <form onSubmit={handleForgot} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Email</label>
                <Input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} disabled={isLoading} required />
              </div>
              <Button type="submit" className="w-full" isLoading={isLoading} disabled={isLoading}>
                Send Reset Link
              </Button>
              <button type="button" onClick={() => { setMode('login'); setError(''); setSuccess('') }}
                className="w-full text-center text-sm text-slate-600 dark:text-slate-400 hover:underline mt-2">
                Back to login
              </button>
            </form>
          )}

          {mode === 'reset' && (
            <form onSubmit={handleReset} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">New Password</label>
                <Input type="password" placeholder="Enter new password (min 6 chars)" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} minLength={6} disabled={isLoading} required />
              </div>
              <Button type="submit" className="w-full" isLoading={isLoading} disabled={isLoading}>
                Reset Password
              </Button>
              <button type="button" onClick={() => { setMode('login'); setError(''); setSuccess('') }}
                className="w-full text-center text-sm text-slate-600 dark:text-slate-400 hover:underline mt-2">
                Back to login
              </button>
            </form>
          )}

          {mode === 'login' && (
            <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-6">
              {t.auth.login.noAccount}{' '}
              <Link href="/auth/register" className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
                {t.auth.login.signUp}
              </Link>
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}


export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <LoginPageInner />
    </Suspense>
  )
}
