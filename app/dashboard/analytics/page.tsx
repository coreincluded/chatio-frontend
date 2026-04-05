'use client'
import { getMyOrgId } from '@/lib/api'

import { useEffect, useState } from 'react'
import { analyticsApi } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Button } from '@/components/ui/button'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import { useTranslation } from '@/lib/i18n'
import { Download } from 'lucide-react'

// orgId fetched dynamically via getMyOrgId()

export default function AnalyticsPage() {
  const [orgId, setOrgId] = useState<number>(0)
  useEffect(() => { getMyOrgId().then(setOrgId) }, [])
  const { t } = useTranslation()
  const [channelData, setChannelData] = useState<any[]>([])
  const [messagesTrend, setMessagesTrend] = useState<any[]>([])
  const [responseTimeTrend, setResponseTimeTrend] = useState<any[]>([])
  const [period, setPeriod] = useState('7d')
  const [isLoading, setIsLoading] = useState(true)
  const [isExporting, setIsExporting] = useState(false)
  const [stats, setStats] = useState({
    totalMessages: 0,
    totalConversations: 0,
    avgResponseTime: 0,
    activeConversations: 0,
  })

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6']

  const loadAnalytics = async (selectedPeriod: string = '7d') => {
    try {
      setIsLoading(true)
      const [overview, messages, channels, responseData] = await Promise.all([
        analyticsApi.getOverview(orgId),
        analyticsApi.getMessages(orgId, selectedPeriod),
        analyticsApi.getChannels(orgId),
        analyticsApi.getResponseTimes(orgId, selectedPeriod),
      ])

      setStats({
        totalMessages: overview.total_messages || 0,
        totalConversations: overview.total_conversations || 0,
        avgResponseTime: overview.avg_response_time || 0,
        activeConversations: overview.active_conversations || 0,
      })

      setMessagesTrend(messages || [])
      setResponseTimeTrend(responseData || [])

      // Transform channel data for pie chart
      const channelBreakdown = (channels || []).map((ch: any) => ({
        name: ch.channel_name,
        conversations: ch.conversation_count,
        messages: ch.message_count,
      }))
      setChannelData(channelBreakdown)
    } catch (error) {
      console.error('Failed to load analytics:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadAnalytics(period)
  }, [period])

  const handleExport = async (format: 'json' | 'csv') => {
    try {
      setIsExporting(true)
      const data = await analyticsApi.export(orgId, format, period)

      if (format === 'csv') {
        // Create blob and download
        const blob = new Blob([data.content], { type: 'text/csv' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = data.filename
        a.click()
        window.URL.revokeObjectURL(url)
      } else {
        // Download JSON
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `analytics_${orgId}_${period}.json`
        a.click()
        window.URL.revokeObjectURL(url)
      }
    } catch (error) {
      console.error('Failed to export analytics:', error)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.analytics.title}</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">{t.analytics.subtitle}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleExport('csv')}
            disabled={isExporting}
          >
            <Download className="w-4 h-4 mr-2" />
            CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleExport('json')}
            disabled={isExporting}
          >
            <Download className="w-4 h-4 mr-2" />
            JSON
          </Button>
        </div>
      </div>

      {/* Period Selector */}
      <div className="flex gap-2">
        {['7d', '30d', '90d'].map(p => (
          <Button
            key={p}
            variant={period === p ? 'default' : 'outline'}
            size="sm"
            onClick={() => setPeriod(p)}
          >
            {p === '7d' ? 'Last 7 days' : p === '30d' ? 'Last 30 days' : 'Last 90 days'}
          </Button>
        ))}
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: t.analytics.totalMessages, value: stats.totalMessages, format: (v: number) => v.toString() },
          { label: t.analytics.totalConversations, value: stats.totalConversations, format: (v: number) => v.toString() },
          { label: 'Active Conversations', value: stats.activeConversations, format: (v: number) => v.toString() },
          { label: t.analytics.avgResponseTime, value: stats.avgResponseTime, format: (v: number) => `${v.toFixed(1)}m` },
        ].map((metric, idx) => (
          <Card key={idx}>
            <CardContent className="p-6">
              <p className="text-sm text-slate-600 dark:text-slate-400 font-medium">{metric.label}</p>
              {isLoading ? (
                <Skeleton className="h-8 w-24 mt-2" />
              ) : (
                <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                  {metric.format(metric.value)}
                </p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Messages Over Time */}
        <Card>
          <CardHeader>
            <CardTitle>{t.analytics.messagesOverTime}</CardTitle>
            <CardDescription>Message volume by day</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-80" />
            ) : messagesTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={messagesTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" stroke="#94a3b8" />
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
                    dataKey="count"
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
            <CardTitle>{t.analytics.responseTimeTrend}</CardTitle>
            <CardDescription>Average response time by day</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-80" />
            ) : responseTimeTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={responseTimeTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="day" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      border: '1px solid #475569',
                      borderRadius: '6px',
                    }}
                    labelStyle={{ color: '#94a3b8' }}
                  />
                  <Bar dataKey="avg_response_time" fill="#10b981" radius={[8, 8, 0, 0]} />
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
          <CardTitle>{t.analytics.conversationsByChannel}</CardTitle>
          <CardDescription>{t.analytics.distribution}</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <Skeleton className="h-80" />
          ) : channelData.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={channelData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, conversations }) => `${name}: ${conversations}`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="conversations"
                  >
                    {channelData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>

              <div className="space-y-3">
                {channelData.map((channel, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                      />
                      <div>
                        <span className="font-medium text-slate-900 dark:text-white block">{channel.name}</span>
                        <span className="text-sm text-slate-500 dark:text-slate-400">{channel.messages} messages</span>
                      </div>
                    </div>
                    <Badge variant="secondary">{channel.conversations} conversations</Badge>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="h-80 flex items-center justify-center text-slate-500">No channel data available</div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
