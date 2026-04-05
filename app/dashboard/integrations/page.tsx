'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { apiClient } from '@/lib/api'
import { X, AlertCircle, Check } from 'lucide-react'

interface Integration {
  provider: string
  name: string
  description: string
  icon: string
  status: 'connected' | 'disconnected'
  is_active: boolean
}

interface IntegrationConfig {
  api_key?: string
  webhook_url?: string
  access_token?: string
  refresh_token?: string
  shop_domain?: string
}

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<Integration[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedIntegration, setSelectedIntegration] = useState<string | null>(null)
  const [configData, setConfigData] = useState<IntegrationConfig>({})
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    fetchIntegrations()
  }, [])

  const fetchIntegrations = async () => {
    try {
      setLoading(true)
      const response = await apiClient.get('/api/v1/integrations')
      setIntegrations(response.data)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch integrations')
    } finally {
      setLoading(false)
    }
  }

  const handleConnect = async () => {
    if (!selectedIntegration) return

    try {
      setError(null)
      setSuccess(null)
      const response = await apiClient.post(
        `/api/v1/integrations/${selectedIntegration}/connect`,
        configData
      )
      setSuccess(`${selectedIntegration} connected successfully`)
      setSelectedIntegration(null)
      setConfigData({})
      fetchIntegrations()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to connect integration')
    }
  }

  const handleDisconnect = async (provider: string) => {
    if (!window.confirm(`Disconnect ${provider}?`)) return

    try {
      setError(null)
      setSuccess(null)
      await apiClient.delete(`/api/v1/integrations/${provider}/disconnect`)
      setSuccess(`${provider} disconnected successfully`)
      fetchIntegrations()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to disconnect integration')
    }
  }

  const getConfigFields = (provider: string) => {
    switch (provider) {
      case 'zapier':
        return ['webhook_url']
      case 'hubspot':
        return ['api_key']
      case 'shopify':
        return ['api_key', 'shop_domain']
      case 'google_calendar':
        return ['access_token']
      default:
        return []
    }
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Loading integrations...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
          Integrations
        </h1>
        <p className="text-slate-600 dark:text-slate-400">
          Connect third-party services to enhance your Chatio experience
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
          </div>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-gap-3">
          <Check className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-800 dark:text-green-200">{success}</p>
        </div>
      )}

      {selectedIntegration ? (
        <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6 max-w-md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
              Connect {integrations.find(i => i.provider === selectedIntegration)?.name}
            </h2>
            <button
              onClick={() => setSelectedIntegration(null)}
              className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-4 mb-6">
            {getConfigFields(selectedIntegration).map((field) => (
              <div key={field}>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1 capitalize">
                  {field.replace('_', ' ')}
                </label>
                <input
                  type={field === 'api_key' || field === 'access_token' ? 'password' : 'text'}
                  placeholder={`Enter your ${field.replace('_', ' ')}`}
                  value={(configData as any)[field] || ''}
                  onChange={(e) =>
                    setConfigData({
                      ...configData,
                      [field]: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white placeholder-slate-500 dark:placeholder-slate-400"
                />
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <Button
              onClick={handleConnect}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              Connect
            </Button>
            <Button
              onClick={() => setSelectedIntegration(null)}
              variant="outline"
              className="flex-1"
            >
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {integrations.map((integration) => (
            <div
              key={integration.provider}
              className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6 hover:border-slate-300 dark:hover:border-slate-600 transition-colors"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="text-3xl">{integration.icon}</div>
                {integration.is_active && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-green-100 dark:bg-green-900/30 rounded-full">
                    <div className="w-2 h-2 bg-green-600 rounded-full" />
                    <span className="text-xs font-medium text-green-700 dark:text-green-400">
                      Active
                    </span>
                  </div>
                )}
              </div>

              <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
                {integration.name}
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                {integration.description}
              </p>

              <div className="flex gap-2">
                {integration.status === 'connected' ? (
                  <>
                    <Button
                      onClick={() => setSelectedIntegration(integration.provider)}
                      variant="outline"
                      className="flex-1 text-sm"
                    >
                      Reconfigure
                    </Button>
                    <Button
                      onClick={() => handleDisconnect(integration.provider)}
                      className="flex-1 text-sm bg-red-600 hover:bg-red-700 text-white"
                    >
                      Disconnect
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={() => setSelectedIntegration(integration.provider)}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    Connect
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
