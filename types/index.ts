export interface User {
  id: number
  email: string
  username: string
  full_name?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Organization {
  id: number
  name: string
  description?: string
  logo_url?: string
  owner_id: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Channel {
  id: number
  name: string
  channel_type: 'line_oa' | 'facebook_messenger' | 'instagram_dm' | 'twitter_x' | 'linkedin'
  external_channel_id: string
  organization_id: number
  is_active: boolean
  webhook_url?: string
  metadata?: Record<string, any>
  created_at: string
  updated_at: string
}

export interface Conversation {
  id: number
  customer_name?: string
  customer_external_id: string
  subject?: string
  is_active: boolean
  organization_id: number
  channel_id: number
  external_conversation_id: string
  last_message_at?: string
  created_at: string
  updated_at: string
  messages?: Message[]
}

export interface ConversationList {
  id: number
  customer_name?: string
  customer_external_id: string
  subject?: string
  is_active: boolean
  last_message_at?: string
  created_at: string
  updated_at: string
}

export interface Message {
  id: number
  content: string
  sender_id?: string
  sender_name?: string
  conversation_id: number
  channel_id: number
  external_message_id: string
  direction: 'inbound' | 'outbound'
  is_automated: boolean
  automation_id?: number
  metadata?: Record<string, any>
  created_at: string
}

export interface Automation {
  id: number
  name: string
  description?: string
  trigger_type: 'keyword' | 'new_conversation' | 'message_contains'
  trigger_value?: string
  action_type: string
  action_value: string
  priority: number
  organization_id: number
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface Subscription {
  id: number
  tier: 'free' | 'starter' | 'professional' | 'enterprise'
  max_channels: number
  max_conversations: number
  max_automations: number
  organization_id: number
  stripe_customer_id?: string
  stripe_subscription_id?: string
  is_active: boolean
  started_at: string
  renewal_date?: string
  created_at: string
  updated_at: string
}

export interface AuthSession {
  user: User
  access_token: string
  expires_at?: number
}

export interface DashboardStats {
  total_messages_today: number
  open_conversations: number
  avg_response_time: number
  active_channels: number
  messages_trend?: Array<{
    date: string
    count: number
  }>
}

export interface AIReplysuggestions {
  suggestions: string[]
}

export interface ImprovedMessage {
  improved_text: string
}

export interface MessageSummary {
  summary: string
}

export interface IntentDetection {
  intent: 'purchase' | 'support' | 'question' | 'complaint' | 'greeting' | 'other'
}

export interface TranslatedText {
  translated_text: string
}

export interface AutomationTemplate {
  id: string
  name: string
  description: string
  category: string
  trigger_type: string
  action_type: string
  trigger_config?: Record<string, any>
  action_config?: Record<string, any>
  is_active?: boolean
  priority?: number
}
