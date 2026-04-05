'use client'
import { getMyOrgId } from '@/lib/api'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Badge } from '@/components/ui/badge'
import { analyticsApi } from '@/lib/api'
import { MessageSquare, MessageCircle, Clock, Radio } from 'lucide-react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useTranslation } from '@/lib/i18n'

// orgId fetched dynamically via getMyOrgId()

export default function DashboardPage() {
  const [orgId, setOrgId] = useState<number>(0)
  useEffect(() => { getMyOrgId().then(setOrgId) }, [])
  const { t } = useTranslation()
  const [stats, setStats] = useState({
    totalMessages: 0,
    openConversations: 0,
    avgResponseTime: 0,
    activeChannels: 0,
  })
  const [chartData, setChartData] = useState<any[]>([])
  const [channelData, setChannelData] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [overview, messages, channels, responseData] = await Promise.all([
          analyticsApi.getOverview(orgId),
          analyticsApi.getMessages(orgId, '7d'),
          analyticsApi.getChannels(orgId),
          analyticsApi.getResponseTimes(orgId, '7d'),
        ])

        setStats({
          totalMessages: overview.total_messages || 0,
          openConversations: overview.active_conversations || 0,
          avgResponseTime: overview.avg_response_time || 0,
          activeChannels: overview.active_channels || 0,
        })

        // Create combined chart data
        const messageMap = new Map(messages.map((m: any) => [m.day, m.count]))
        const responseMap = new Map(responseData.map((r: any) => [r.day, parseFloat(r.avg_response_time)]))

        // Get all days from both datasets
        const allDays = Array.from(new Set([...messageMap.keys(), ...responseMap.keys()]))
        const combined = allDays.map(day => ({
          date: day,
          messages: messageMap.get(day) || 0,
          avg_response: responseMap.get(day) || 0,
        }))

        setChartData(combined)

        // Transform channel data
        const channels_data = (channels || []).map((ch: any) => ({
          name: ch.channel_name,
          count: ch.conversation_count,
        }))
        setChannelData(channels_data)
      } catch (error) {
        console.error('Failed to load stats:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadStats()
  }, [])

  const statCards = [
    {
      title: t.dashboard.messagestoday,
      value: stats.totalMessages,
      icon: MessageSquare,
      color: 'bg-blue-500',
    },
    {
      title: t.dashboard.openConversations,
      value: stats.openConversations,
      icon: MessageCircle,
      color: 'bg-green-500',
    },
    {
      title: t.dashboard.avgResponseTime,
      value: `${stats.avgResponseTime.toFixed(1)}m`,
      icon: Clock,
      color: 'bg-orange-500',
    },
    {
      title: t.dashboard.activeChannels,
      value: stats.activeChannels,
      icon: Radio,
      color: 'bg-purple-500',
    },
  ]

  return (
    <div className="p-6 space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon
          return (
            <Card key={idx}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">{stat.title}</p>
                    {isLoading ? (
                      <Skeleton className="h-8 w-20 mt-2" />
                    ) : (
                      <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">{stat.value}</p>
                    )}
                  </div>
                  <div className={`${stat.color} p-3 rounded-lg text-white`}>
                    <Icon className="w-6 h-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Messages Trend */}
        <Card>
          <CardHeader>
            <CardTitle>{t.dashboard.messagesOverTime}</CardTitle>
            <CardDescription>{t.dashboard.last7Days}</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-80" />
            ) : chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '6px',
                    }}
                    labelStyle={{ color: '#94a3b8' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="messages"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    dot={{ fill: '#3b82f6', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-80 flex items-center justify-center text-slate-500">No data available</div>
            )}
          </CardContent>
        </Card>

        {/* Response Time Trend */}
        <Card>
          <CardHeader>
            <CardTitle>{t.dashboard.responseTime}</CardTitle>
            <CardDescription>{t.dashboard.avgResponseTimeMin}</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-80" />
            ) : chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="date" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '6px',
                    }}
                    labelStyle={{ color: '#94a3b8' }}
                  />
                  <Bar dataKey="avg_response" fill="#10b981" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-80 flex items-center justify-center text-slate-500">No data available</div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Channel Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>{t.dashboard.channelBreakdown}</CardTitle>
          <CardDescription>{t.dashboard.activeByChannel}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {isLoading ? (
              Array.from({ length: 3 }).map((_, idx) => (
                <Skeleton key={idx} className="h-12" />
              ))
            ) : channelData.length > 0 ? (
              channelData.map(channel => (
                <div key={channel.name} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                  <span className="font-medium text-slate-900 dark:text-white">{channel.name}</span>
                  <Badge variant="secondary">{channel.count} {t.dashboard.conversations}</Badge>
                </div>
              ))
            ) : (
              <div className="text-center text-slate-500 py-8">No channels connected</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
