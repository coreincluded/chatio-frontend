'use client'
import { getMyOrgId } from '@/lib/api'

import { useEffect, useState, useRef } from 'react'
import { conversationsApi, messagesApi, aiApi, teamApi } from '@/lib/api'
import { ConversationList, Message, Conversation } from '@/types'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Avatar } from '@/components/ui/avatar'
import { ChannelIcon } from '@/components/channel-icon'
import { AISuggestionsPanel } from '@/components/ai-suggestions-panel'
import { MessageImproveButton } from '@/components/message-improve-button'
import { IntentBadge } from '@/components/intent-badge'
import { formatTime, truncate, cn } from '@/lib/utils'
import { Send, Search } from 'lucide-react'
import { Channel } from '@/types'
import { channelsApi } from '@/lib/api'
import { useTranslation } from '@/lib/i18n'
import { MessageCircle, Clock, User, Tag, Plus, X, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useToast } from '@/components/ui/use-toast'

// orgId fetched dynamically via getMyOrgId()

interface ContactProfile {
  id: number
  name?: string
  email?: string
  total_messages: number
  first_seen: string
  last_seen: string
  lifecycle_stage: string
  tags: Array<{ id: number; name: string; color: string }>
  notes?: string
}

export default function InboxPage() {
  const [orgId, setOrgId] = useState<number>(0)
  useEffect(() => { getMyOrgId().then(setOrgId) }, [])
  const { t } = useTranslation()
  const { toast } = useToast()
  const [conversations, setConversations] = useState<ConversationList[]>([])
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [channels, setChannels] = useState<Record<number, Channel>>({})
  const [replyText, setReplyText] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [contactProfile, setContactProfile] = useState<ContactProfile | null>(null)
  const [showContactPanel, setShowContactPanel] = useState(false)
  const [teamMembers, setTeamMembers] = useState<any[]>([])
  const [selectedAssignee, setSelectedAssignee] = useState<string>('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // Load conversations and team members
  useEffect(() => {
    const loadConversations = async () => {
      try {
        const [convs, chans, members] = await Promise.all([
          conversationsApi.list(orgId, { activeOnly: true }),
          channelsApi.list(orgId),
          teamApi.listMembers(orgId),
        ])
        setConversations(convs)
        const channelMap = chans.reduce((acc, c) => ({ ...acc, [c.id]: c }), {})
        setChannels(channelMap)
        setTeamMembers(members || [])

        if (convs.length > 0) {
          const firstConv = await conversationsApi.get(orgId, convs[0].id)
          setSelectedConversation(firstConv)
        }
      } catch (error) {
        console.error('Failed to load conversations:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadConversations()
    const interval = setInterval(loadConversations, 30000) // Poll every 30s
    return () => clearInterval(interval)
  }, [])

  // Load messages when conversation changes
  useEffect(() => {
    if (!selectedConversation) return

    const loadMessages = async () => {
      try {
        const msgs = await messagesApi.list(orgId, selectedConversation.id)
        setMessages(msgs.reverse())
        setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
      } catch (error) {
        console.error('Failed to load messages:', error)
      }
    }

    loadMessages()
    const interval = setInterval(loadMessages, 5000) // Poll every 5s
    return () => clearInterval(interval)
  }, [selectedConversation])

  // Load contact profile when conversation changes
  useEffect(() => {
    if (!selectedConversation) {
      setContactProfile(null)
      setShowContactPanel(false)
      return
    }

    // Mock contact profile - in production, fetch from API
    const mockProfile: ContactProfile = {
      id: selectedConversation.id,
      name: selectedConversation.customer_name,
      email: undefined,
      total_messages: messages.length,
      first_seen: selectedConversation.created_at,
      last_seen: selectedConversation.updated_at,
      lifecycle_stage: 'customer',
      tags: [],
      notes: undefined,
    }
    setContactProfile(mockProfile)
    setShowContactPanel(true)
  }, [selectedConversation])

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!replyText.trim() || !selectedConversation) return

    try {
      const newMessage = await messagesApi.send(orgId, selectedConversation.id, replyText)
      setMessages([...messages, newMessage])
      setReplyText('')
      setTimeout(() => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
    } catch (error) {
      console.error('Failed to send message:', error)
    }
  }

  const handleAssignConversation = async (memberId: string) => {
    if (!selectedConversation || !memberId) return

    try {
      await teamApi.assignConversation(orgId, selectedConversation.id, parseInt(memberId))
      setSelectedAssignee(memberId)
      toast({
        title: 'Success',
        description: 'Conversation assigned successfully',
      })
    } catch (error: any) {
      console.error('Failed to assign conversation:', error)
      toast({
        title: 'Error',
        description: error.response?.data?.detail || 'Failed to assign conversation',
        variant: 'destructive',
      })
    }
  }

  const filteredConversations = conversations.filter(
    conv => !searchQuery || conv.customer_name?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const lifecycleColors: Record<string, string> = {
    lead: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    customer: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    vip: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    churned: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  }

  return (
    <div className="flex h-full bg-slate-50 dark:bg-slate-950">
      {/* Conversations List */}
      <div className="w-80 border-r border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex flex-col">
        {/* Search */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-700">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            <Input
              placeholder={t.inbox.searchConversations}
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="space-y-2 p-4">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-20" />
              ))}
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="p-4 text-center text-slate-500 dark:text-slate-400">
              {searchQuery ? t.inbox.noFound : t.inbox.noConversations}
            </div>
          ) : (
            <div className="space-y-1 p-2">
              {filteredConversations.map((conv) => {
                const channel = channels[conv.id] // This would need proper mapping
                return (
                  <button
                    key={conv.id}
                    onClick={() => {
                      conversationsApi.get(orgId, conv.id).then(setSelectedConversation)
                    }}
                    className={cn(
                      'w-full p-3 rounded-lg text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800',
                      selectedConversation?.id === conv.id && 'bg-blue-50 dark:bg-blue-900/30'
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <Avatar initials={conv.customer_name?.substring(0, 2) || 'U'} size="sm" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-slate-900 dark:text-white truncate">
                            {conv.customer_name || 'Unknown'}
                          </p>
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {formatTime(conv.updated_at)}
                        </p>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-700">
        {selectedConversation ? (
          <>
            {/* Chat Header */}
            <div className="h-16 border-b border-slate-200 dark:border-slate-700 px-6 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar initials={selectedConversation.customer_name?.substring(0, 2) || 'U'} />
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">
                    {selectedConversation.customer_name || 'Unknown'}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {channels[selectedConversation.channel_id] && (
                      <span className="flex items-center gap-1">
                        <ChannelIcon type={channels[selectedConversation.channel_id].channel_type} />
                        {channels[selectedConversation.channel_id].name}
                      </span>
                    )}
                  </p>
                </div>
              </div>

              {/* Assign to Team Member */}
              <div className="flex items-center gap-3">
                <Select value={selectedAssignee} onValueChange={handleAssignConversation}>
                  <SelectTrigger className="w-48">
                    <Users className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="Assign to..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">Unassigned</SelectItem>
                    {teamMembers.map(member => (
                      <SelectItem key={member.id} value={member.id.toString()}>
                        {member.user?.full_name || member.user?.username}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.length === 0 ? (
                <div className="flex items-center justify-center h-full text-slate-500 dark:text-slate-400">
                  {t.inbox.noMessages}
                </div>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={cn(
                      'flex gap-3',
                      msg.direction === 'outbound' && 'flex-row-reverse'
                    )}
                  >
                    <Avatar
                      initials={msg.sender_name?.substring(0, 2) || 'U'}
                      size="sm"
                    />
                    <div className="space-y-1.5">
                      <div
                        className={cn(
                          'rounded-lg px-4 py-2 max-w-xs',
                          msg.direction === 'outbound'
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white'
                        )}
                      >
                        <p className="text-sm">{msg.content}</p>
                        <p className={cn(
                          'text-xs mt-1',
                          msg.direction === 'outbound'
                            ? 'text-blue-100'
                            : 'text-slate-500 dark:text-slate-400'
                        )}>
                          {formatTime(msg.created_at)}
                        </p>
                      </div>
                      {msg.direction === 'inbound' && (
                        <div className="px-4">
                          <IntentBadge intent={msg.metadata?.intent || 'other'} />
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* AI Suggestions Panel */}
            {selectedConversation && (
              <div className="px-6 pb-6">
                <AISuggestionsPanel
                  conversationId={selectedConversation.id}
                  orgId={orgId}
                  onSelectSuggestion={(text) => setReplyText(text)}
                  isOpen={true}
                />
              </div>
            )}

            {/* Reply Input */}
            <form onSubmit={handleSendMessage} className="px-6 pb-6 border-t border-slate-200 dark:border-slate-700 pt-6">
              <div className="space-y-2">
                <div className="flex gap-2 items-center">
                  <Input
                    placeholder={t.inbox.typeMessage}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    disabled={false}
                  />
                  <Button type="submit" size="icon" disabled={!replyText.trim()}>
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
                {replyText.trim() && (
                  <div className="flex justify-end">
                    <MessageImproveButton
                      text={replyText}
                      onImprove={(improved) => setReplyText(improved)}
                    />
                  </div>
                )}
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-slate-500 dark:text-slate-400">
            {t.inbox.selectToChat}
          </div>
        )}
      </div>

      {/* Contact Profile Sidebar */}
      {showContactPanel && contactProfile && (
        <div className="w-80 border-l border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 flex flex-col overflow-hidden">
          {/* Header */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <User className="w-4 h-4" />
              Contact Info
            </h3>
            <button
              onClick={() => setShowContactPanel(false)}
              className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Profile header */}
            <div className="text-center">
              <Avatar
                initials={contactProfile.name?.substring(0, 2).toUpperCase() || 'UN'}
                size="lg"
              />
              <h4 className="font-semibold text-slate-900 dark:text-white mt-2">
                {contactProfile.name || 'Unknown'}
              </h4>
              {contactProfile.email && (
                <p className="text-sm text-slate-500 dark:text-slate-400">{contactProfile.email}</p>
              )}
            </div>

            {/* Stats */}
            <Card className="p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <MessageCircle className="w-4 h-4" />
                  Messages
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">{contactProfile.total_messages}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <Clock className="w-4 h-4" />
                  Last Seen
                </span>
                <span className="text-sm text-slate-900 dark:text-white">{formatTime(contactProfile.last_seen)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-slate-600 dark:text-slate-400">Status</span>
                <Badge className={lifecycleColors[contactProfile.lifecycle_stage] || lifecycleColors.lead}>
                  {contactProfile.lifecycle_stage}
                </Badge>
              </div>
            </Card>

            {/* Tags */}
            {contactProfile.tags.length > 0 && (
              <div>
                <h5 className="font-medium text-slate-900 dark:text-white mb-2 text-sm flex items-center gap-2">
                  <Tag className="w-4 h-4" />
                  Tags
                </h5>
                <div className="flex gap-2 flex-wrap">
                  {contactProfile.tags.map((tag) => (
                    <Badge key={tag.id} variant="secondary" className="text-xs">
                      {tag.name}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Add tag button */}
            <Button
              variant="outline"
              size="sm"
              className="w-full gap-2"
              onClick={() => {
                // TODO: Open tag selection dialog
              }}
            >
              <Plus className="w-3 h-3" />
              Add Tag
            </Button>

            {/* Notes */}
            <div>
              <h5 className="font-medium text-slate-900 dark:text-white mb-2 text-sm">Notes</h5>
              <textarea
                placeholder="Add notes about this contact..."
                defaultValue={contactProfile.notes || ''}
                className="w-full p-2 text-sm border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={4}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
