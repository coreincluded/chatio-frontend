"use client"

import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { channelsApi, apiClient, getMyOrgId } from '@/lib/api'
import { Channel } from '@/types'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { ChannelIcon } from '@/components/channel-icon'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Plus, Check, ArrowRight, Loader2, AlertCircle, PartyPopper } from 'lucide-react'
import { useTranslation } from '@/lib/i18n'

// orgId is now fetched dynamically from auth

// Channel definitions — only OAuth-ready channels shown to users
const CHANNELS = [
  {
    id: 'line_oa',
    name: 'LINE Official Account',
    shortName: 'LINE OA',
    oauthRoute: 'line',
    icon: '🟢',
    color: '#06C755',
    bgColor: 'bg-green-50 dark:bg-green-900/20',
    borderColor: 'border-green-200 dark:border-green-800',
    description: 'Receive and reply to messages from your LINE Official Account.',
    connectLabel: 'Connect LINE',
    popular: true,
  },
  {
    id: 'facebook_messenger',
    name: 'Facebook Messenger',
    shortName: 'Messenger',
    oauthRoute: 'facebook',
    icon: '🔵',
    color: '#1877F2',
    bgColor: 'bg-blue-50 dark:bg-blue-900/20',
    borderColor: 'border-blue-200 dark:border-blue-800',
    description: 'Manage conversations from your Facebook Page inbox.',
    connectLabel: 'Connect Facebook',
    note: 'Also enables Instagram DM if your Page has a linked Instagram Business account.',
    popular: true,
  },
  {
    id: 'instagram_dm',
    name: 'Instagram DM',
    shortName: 'Instagram',
    oauthRoute: 'facebook',
    icon: '📸',
    color: '#E4405F',
    bgColor: 'bg-pink-50 dark:bg-pink-900/20',
    borderColor: 'border-pink-200 dark:border-pink-800',
    description: 'Respond to Instagram Direct Messages from your business account.',
    connectLabel: 'Connect Instagram',
    note: 'Requires a Facebook Page linked to your Instagram Business account.',
    popular: false,
  },
  {
    id: 'twitter_x',
    name: 'X (Twitter)',
    shortName: 'X',
    oauthRoute: 'twitter',
    icon: '✖️',
    color: '#000000',
    bgColor: 'bg-slate-50 dark:bg-slate-800/50',
    borderColor: 'border-slate-200 dark:border-slate-700',
    description: 'Handle direct messages and replies on X.',
    connectLabel: 'Connect X',
    popular: false,
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    shortName: 'LinkedIn',
    oauthRoute: 'linkedin',
    icon: '💼',
    color: '#0A66C2',
    bgColor: 'bg-sky-50 dark:bg-sky-900/20',
    borderColor: 'border-sky-200 dark:border-sky-800',
    description: 'Manage professional messages from your LinkedIn Company Page.',
    connectLabel: 'Connect LinkedIn',
    popular: false,
  },
]

type OAuthStatus = Record<string, { configured: boolean; name: string }>

export default function ChannelsPage() {
  const { t } = useTranslation()
  const searchParams = useSearchParams()

  const [channels, setChannels] = useState<any[]>([])
  const [oauthStatus, setOauthStatus] = useState<OAuthStatus>({})
  const [isLoading, setIsLoading] = useState(true)
  const [settingsChannel, setSettingsChannel] = useState<any>(null)
  const [showDialog, setShowDialog] = useState(false)
  const [connectingId, setConnectingId] = useState<string | null>(null)
  const [successChannel, setSuccessChannel] = useState<string | null>(null)
  const [error, setError] = useState('')

  // Check URL params for post-OAuth success/failure
  useEffect(() => {
    const connected = searchParams.get('connected')
    const status = searchParams.get('status')
    if (connected && (status === 'success' || status === 'updated')) {
      setSuccessChannel(connected)
      setTimeout(() => setSuccessChannel(null), 5000)
    }
  }, [searchParams])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const myOrgId = await getMyOrgId()
      const [channelData, statusData] = await Promise.all([
        channelsApi.list(myOrgId),
        apiClient.get('/api/v1/oauth/status').then(r => r.data).catch(() => ({})),
      ])
      setChannels(channelData)
      setOauthStatus(statusData)
    } catch (err) {
      console.error('Failed to load channels:', err)
    } finally {
      setIsLoading(false)
    }
  }

  const handleConnect = async (channel: typeof CHANNELS[0]) => {
    setConnectingId(channel.id)
    setError('')
    try {
      const response = await apiClient.get(`/api/v1/oauth/${channel.oauthRoute}/authorize?org_id=${await getMyOrgId()}`)
      if (response.data?.authorize_url) {
        window.location.href = response.data.authorize_url
      }
    } catch (err: any) {
      const detail = err.response?.data?.detail || ''
      // Never show developer messages to users
      if (detail.includes('environment variables') || detail.includes('not configured')) {
        setError(`${channel.shortName} is not available yet. We're working on enabling this channel — check back soon!`)
      } else {
        setError(`Could not connect to ${channel.shortName}. Please try again.`)
      }
      setConnectingId(null)
    }
  }

  const isChannelConnected = (channelId: string) => {
    return channels.some(c => c.channel_type === channelId && c.is_active)
  }

  const getConnectedChannel = (channelId: string) => {
    return channels.find(c => c.channel_type === channelId)
  }

  // All channels are shown as connectable — errors are handled gracefully on click
  const availableChannels = CHANNELS
  const comingSoonChannels: typeof CHANNELS = []
  const connectedChannels = channels.filter(c => c.is_active)

  return (
    <div className="p-6 space-y-8 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.channels.title}</h1>
        <p className="text-slate-600 dark:text-slate-400 mt-1">{t.channels.subtitle}</p>
      </div>

      {/* Success Banner */}
      {successChannel && (
        <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl animate-in fade-in slide-in-from-top-2">
          <PartyPopper className="w-5 h-5 text-green-600" />
          <p className="text-sm font-medium text-green-800 dark:text-green-200">
            Channel connected successfully! You can now receive and reply to messages.
          </p>
        </div>
      )}

      {/* Error Banner */}
      {error && (
        <div className="flex items-center gap-3 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl">
          <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
          <p className="text-sm text-amber-800 dark:text-amber-200">{error}</p>
          <button onClick={() => setError('')} className="ml-auto text-amber-600 hover:text-amber-800 text-sm font-medium">
            Dismiss
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => <Skeleton key={i} className="h-40 rounded-xl" />)}
        </div>
      ) : (
        <>
          {/* Connected Channels */}
          {connectedChannels.length > 0 && (
            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Active Channels ({connectedChannels.length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {connectedChannels.map((channel) => {
                  const config = CHANNELS.find(c => c.id === channel.channel_type)
                  return (
                    <Card key={channel.id} className="border-2 border-green-200 dark:border-green-800 bg-green-50/30 dark:bg-green-900/10">
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-11 h-11 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center shadow-sm border border-slate-100 dark:border-slate-700">
                              <ChannelIcon type={channel.channel_type} />
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white">{channel.name}</p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">{config?.name || channel.channel_type}</p>
                            </div>
                          </div>
                          <Badge variant="success" className="gap-1">
                            <Check className="w-3 h-3" />
                            Connected
                          </Badge>
                        </div>
                        <div className="mt-4 flex gap-2">
                          <Button variant="outline" size="sm" className="text-xs" onClick={() => setSettingsChannel(channel)}>
                            Settings
                          </Button>
                          <Button variant="ghost" size="sm" className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50">
                            Disconnect
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            </div>
          )}

          {/* Available to Connect */}
          <div className="space-y-4">
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              {connectedChannels.length > 0 ? 'Add More Channels' : 'Connect Your First Channel'}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Click to connect — you'll be asked to sign in and authorize Chatio. Takes about 30 seconds.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Show available channels */}
              {availableChannels
                .filter(c => !isChannelConnected(c.id))
                .map((channel) => (
                <button
                  key={channel.id}
                  onClick={() => handleConnect(channel)}
                  disabled={connectingId === channel.id}
                  className={`group relative text-left p-5 rounded-xl border-2 ${channel.borderColor} ${channel.bgColor} hover:shadow-md transition-all duration-200 disabled:opacity-70`}
                >
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center shadow-sm border border-slate-100 dark:border-slate-700">
                      <ChannelIcon type={channel.id as 'line_oa' | 'facebook_messenger' | 'instagram_dm' | 'twitter_x' | 'linkedin'} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-slate-900 dark:text-white">{channel.name}</p>
                        {channel.popular && (
                          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600 bg-blue-100 dark:bg-blue-900/40 dark:text-blue-300 px-1.5 py-0.5 rounded">
                            Popular
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{channel.description}</p>
                      {channel.note && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 italic">{channel.note}</p>
                      )}
                    </div>
                    <div className="flex-shrink-0 mt-1">
                      {connectingId === channel.id ? (
                        <Loader2 className="w-5 h-5 text-slate-400 animate-spin" />
                      ) : (
                        <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-slate-600 group-hover:translate-x-0.5 transition-all" />
                      )}
                    </div>
                  </div>
                </button>
              ))}

              {/* Coming Soon channels */}
              {comingSoonChannels.map((channel) => (
                <div
                  key={channel.id}
                  className="relative text-left p-5 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/30 opacity-60"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-11 h-11 bg-white dark:bg-slate-800 rounded-xl flex items-center justify-center shadow-sm border border-slate-100 dark:border-slate-700">
                      <ChannelIcon type={channel.id as 'line_oa' | 'facebook_messenger' | 'instagram_dm' | 'twitter_x' | 'linkedin'} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-slate-900 dark:text-white">{channel.name}</p>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-200 dark:bg-slate-700 dark:text-slate-400 px-1.5 py-0.5 rounded">
                          Coming Soon
                        </span>
                      </div>
                      <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{channel.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* If ALL channels are available and none connected, show empty state */}
          {connectedChannels.length === 0 && availableChannels.length === 0 && (
            <Card className="border-2 border-dashed">
              <CardContent className="p-12 text-center">
                <p className="text-slate-600 dark:text-slate-400 mb-2">No channels available yet.</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">Channels will appear here once they're ready to connect.</p>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  )
}
