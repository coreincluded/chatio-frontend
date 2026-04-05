import axios from 'axios'
import { AuthSession, User, Channel, Conversation, ConversationList, Message, Automation, DashboardStats } from '@/types'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Add token to requests if available
apiClient.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('auth_token') : null
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Auth APIs
export const authApi = {
  register: async (email: string, username: string, password: string, fullName?: string) => {
    const response = await apiClient.post('/api/v1/auth/register', {
      email,
      username,
      password,
      full_name: fullName,
    })
    return response.data as User
  },

  login: async (email: string, password: string) => {
    const response = await apiClient.post('/api/v1/auth/login', {
      email, password,
    })
    const token = response.data.access_token
    localStorage.setItem('auth_token', token)
    return token
  },

  me: async () => {
    const response = await apiClient.get('/api/v1/auth/me')
    return response.data as User
  },

  logout: () => {
    localStorage.removeItem('auth_token')
  },
}

// Conversations APIs
export const conversationsApi = {
  list: async (orgId: number, options?: { channelId?: number; activeOnly?: boolean; limit?: number; offset?: number }) => {
    const response = await apiClient.get(`/api/v1/messages/conversations`, {
      params: {
        org_id: orgId,
        channel_id: options?.channelId,
        active_only: options?.activeOnly ?? true,
        limit: options?.limit ?? 50,
        offset: options?.offset ?? 0,
      },
    })
    return response.data as ConversationList[]
  },

  get: async (orgId: number, conversationId: number) => {
    const response = await apiClient.get(`/api/v1/messages/conversations/${conversationId}`, {
      params: { org_id: orgId },
    })
    return response.data as Conversation
  },

  create: async (orgId: number, data: { channel_id: number; external_conversation_id: string; customer_name?: string; customer_external_id: string; subject?: string }) => {
    const response = await apiClient.post('/api/v1/messages/conversations', data, {
      params: { org_id: orgId },
    })
    return response.data as Conversation
  },

  update: async (orgId: number, conversationId: number, data: { subject?: string; is_active?: boolean }) => {
    const response = await apiClient.patch(`/api/v1/messages/conversations/${conversationId}`, data, {
      params: { org_id: orgId },
    })
    return response.data as Conversation
  },
}

// Messages APIs
export const messagesApi = {
  list: async (orgId: number, conversationId: number, options?: { limit?: number; offset?: number }) => {
    const response = await apiClient.get(`/api/v1/messages/${conversationId}`, {
      params: {
        org_id: orgId,
        limit: options?.limit ?? 50,
        offset: options?.offset ?? 0,
      },
    })
    return response.data as Message[]
  },

  get: async (orgId: number, conversationId: number, messageId: number) => {
    const response = await apiClient.get(`/api/v1/messages/${conversationId}/${messageId}`, {
      params: { org_id: orgId },
    })
    return response.data as Message
  },

  send: async (orgId: number, conversationId: number, content: string) => {
    const response = await apiClient.post(`/api/v1/messages/${conversationId}`, { content }, {
      params: { org_id: orgId },
    })
    return response.data as Message
  },

  processAutomation: async (orgId: number, conversationId: number) => {
    const response = await apiClient.post(`/api/v1/messages/${conversationId}/process-automation`, null, {
      params: { org_id: orgId },
    })
    return response.data
  },
}

// Channels APIs
export const channelsApi = {
  list: async (orgId: number) => {
    const response = await apiClient.get('/api/v1/channels', {
      params: { org_id: orgId },
    })
    return response.data as Channel[]
  },

  get: async (orgId: number, channelId: number) => {
    const response = await apiClient.get(`/api/v1/channels/${channelId}`, {
      params: { org_id: orgId },
    })
    return response.data as Channel
  },

  create: async (orgId: number, data: { name: string; channel_type: string; external_channel_id: string; access_token: string }) => {
    const response = await apiClient.post('/api/v1/channels', data, {
      params: { org_id: orgId },
    })
    return response.data as Channel
  },

  update: async (orgId: number, channelId: number, data: { name?: string; access_token?: string; is_active?: boolean; webhook_url?: string }) => {
    const response = await apiClient.patch(`/api/v1/channels/${channelId}`, data, {
      params: { org_id: orgId },
    })
    return response.data as Channel
  },
}

// Automations APIs
export const automationsApi = {
  list: async (orgId: number, options?: { activeOnly?: boolean; limit?: number; offset?: number }) => {
    const response = await apiClient.get('/api/v1/automations', {
      params: {
        org_id: orgId,
        active_only: options?.activeOnly ?? true,
        limit: options?.limit ?? 100,
        offset: options?.offset ?? 0,
      },
    })
    return response.data as Automation[]
  },

  get: async (orgId: number, automationId: number) => {
    const response = await apiClient.get(`/api/v1/automations/${automationId}`, {
      params: { org_id: orgId },
    })
    return response.data as Automation
  },

  create: async (orgId: number, data: { name: string; description?: string; trigger_type: string; trigger_value?: string; action_type: string; action_value: string; priority?: number }) => {
    const response = await apiClient.post('/api/v1/automations', data, {
      params: { org_id: orgId },
    })
    return response.data as Automation
  },

  update: async (orgId: number, automationId: number, data: Partial<{ name: string; description: string; trigger_type: string; trigger_value: string; action_type: string; action_value: string; priority: number; is_active: boolean }>) => {
    const response = await apiClient.patch(`/api/v1/automations/${automationId}`, data, {
      params: { org_id: orgId },
    })
    return response.data as Automation
  },

  delete: async (orgId: number, automationId: number) => {
    await apiClient.delete(`/api/v1/automations/${automationId}`, {
      params: { org_id: orgId },
    })
  },
}

// AI APIs
export const aiApi = {
  suggestReply: async (orgId: number, conversationId: number): Promise<{ suggestions: string[] }> => {
    const response = await apiClient.post('/api/v1/ai/suggest-reply', {
      conversation_id: conversationId,
      org_id: orgId,
    })
    return response.data
  },

  improveMessage: async (text: string, tone: string = 'professional'): Promise<{ improved_text: string }> => {
    const response = await apiClient.post('/api/v1/ai/improve-message', {
      text,
      tone,
    })
    return response.data
  },

  summarizeConversation: async (orgId: number, conversationId: number): Promise<{ summary: string }> => {
    const response = await apiClient.post('/api/v1/ai/summarize', {
      conversation_id: conversationId,
      org_id: orgId,
    })
    return response.data
  },

  detectIntent: async (messageText: string): Promise<{ intent: string }> => {
    const response = await apiClient.post('/api/v1/ai/detect-intent', {
      message_text: messageText,
    })
    return response.data
  },

  translate: async (text: string, targetLanguage: string): Promise<{ translated_text: string }> => {
    const response = await apiClient.post('/api/v1/ai/translate', {
      text,
      target_language: targetLanguage,
    })
    return response.data
  },
}

// Automation Templates APIs
export const automationTemplatesApi = {
  list: async () => {
    const response = await apiClient.get('/api/v1/automation-templates')
    return response.data
  },

  get: async (templateId: string) => {
    const response = await apiClient.get(`/api/v1/automation-templates/${templateId}`)
    return response.data
  },

  install: async (orgId: number, templateId: string) => {
    const response = await apiClient.post(`/api/v1/automation-templates/${templateId}/install`, null, {
      params: { org_id: orgId },
    })
    return response.data
  },

  getCategories: async () => {
    const response = await apiClient.get('/api/v1/automation-templates/categories')
    return response.data
  },
}

// Analytics APIs
export const analyticsApi = {
  getOverview: async (orgId: number) => {
    const response = await apiClient.get('/api/v1/analytics/overview', {
      params: { org_id: orgId },
    })
    return response.data
  },

  getMessages: async (orgId: number, period: string = '7d') => {
    const response = await apiClient.get('/api/v1/analytics/messages', {
      params: { org_id: orgId, period },
    })
    return response.data
  },

  getChannels: async (orgId: number) => {
    const response = await apiClient.get('/api/v1/analytics/channels', {
      params: { org_id: orgId },
    })
    return response.data
  },

  getResponseTimes: async (orgId: number, period: string = '7d') => {
    const response = await apiClient.get('/api/v1/analytics/response-times', {
      params: { org_id: orgId, period },
    })
    return response.data
  },

  getAutomations: async (orgId: number) => {
    const response = await apiClient.get('/api/v1/analytics/automations', {
      params: { org_id: orgId },
    })
    return response.data
  },

  getContacts: async (orgId: number, period: string = '30d') => {
    const response = await apiClient.get('/api/v1/analytics/contacts', {
      params: { org_id: orgId, period },
    })
    return response.data
  },

  export: async (orgId: number, format: string = 'json', period: string = '30d') => {
    const response = await apiClient.get('/api/v1/analytics/export', {
      params: { org_id: orgId, format, period },
      responseType: format === 'csv' ? 'blob' : 'json',
    })
    return response.data
  },
}

// Team APIs
export const teamApi = {
  listMembers: async (orgId: number) => {
    const response = await apiClient.get('/api/v1/team/members', {
      params: { org_id: orgId },
    })
    return response.data
  },

  invite: async (orgId: number, email: string, role: string = 'agent') => {
    const response = await apiClient.post('/api/v1/team/invite', { email, role }, {
      params: { org_id: orgId },
    })
    return response.data
  },

  updateRole: async (orgId: number, memberId: number, role: string) => {
    const response = await apiClient.put(`/api/v1/team/members/${memberId}/role`, { role }, {
      params: { org_id: orgId },
    })
    return response.data
  },

  removeMember: async (orgId: number, memberId: number) => {
    await apiClient.delete(`/api/v1/team/members/${memberId}`, {
      params: { org_id: orgId },
    })
  },

  assignConversation: async (orgId: number, conversationId: number, teamMemberId: number) => {
    const response = await apiClient.post(`/api/v1/team/conversations/${conversationId}/assign`, { team_member_id: teamMemberId }, {
      params: { org_id: orgId },
    })
    return response.data
  },

  getAssignedConversations: async (orgId: number) => {
    const response = await apiClient.get('/api/v1/team/conversations/assigned', {
      params: { org_id: orgId },
    })
    return response.data
  },
}

// Contacts APIs
export const contactsApi = {
  list: async (orgId: number, skip: number = 0, limit: number = 20, search?: string) => {
    const response = await apiClient.get('/api/v1/contacts', {
      params: { org_id: orgId, skip, limit, search },
    })
    return response.data
  },

  get: async (orgId: number, contactId: number) => {
    const response = await apiClient.get(`/api/v1/contacts/${contactId}`, {
      params: { org_id: orgId },
    })
    return response.data
  },

  update: async (orgId: number, contactId: number, data: any) => {
    const response = await apiClient.put(`/api/v1/contacts/${contactId}`, data, {
      params: { org_id: orgId },
    })
    return response.data
  },

  listTags: async (orgId: number) => {
    const response = await apiClient.get('/api/v1/contacts/tags/list', {
      params: { org_id: orgId },
    })
    return response.data
  },

  createTag: async (orgId: number, name: string, color: string) => {
    const response = await apiClient.post('/api/v1/contacts/tags', { name, color }, {
      params: { org_id: orgId },
    })
    return response.data
  },

  addTag: async (orgId: number, contactId: number, tagId: number) => {
    const response = await apiClient.post(`/api/v1/contacts/${contactId}/tags/${tagId}`, {}, {
      params: { org_id: orgId },
    })
    return response.data
  },

  removeTag: async (orgId: number, contactId: number, tagId: number) => {
    await apiClient.delete(`/api/v1/contacts/${contactId}/tags/${tagId}`, {
      params: { org_id: orgId },
    })
  },
}

// Integrations APIs
export const integrationsApi = {
  list: async (orgId: number) => {
    const response = await apiClient.get('/api/v1/integrations', {
      params: { org_id: orgId },
    })
    return response.data
  },

  connect: async (orgId: number, provider: string, config: any) => {
    const response = await apiClient.post(`/api/v1/integrations/${provider}/connect`, config, {
      params: { org_id: orgId },
    })
    return response.data
  },

  disconnect: async (orgId: number, provider: string) => {
    await apiClient.delete(`/api/v1/integrations/${provider}/disconnect`, {
      params: { org_id: orgId },
    })
  },

  sync: async (orgId: number, provider: string) => {
    const response = await apiClient.get(`/api/v1/integrations/${provider}/sync`, {
      params: { org_id: orgId },
    })
    return response.data
  },
}

// Appointments APIs
export const appointmentsApi = {
  list: async (orgId: number, startDate?: string, endDate?: string, status?: string) => {
    const response = await apiClient.get('/api/v1/appointments', {
      params: { org_id: orgId, start_date: startDate, end_date: endDate, status },
    })
    return response.data
  },

  create: async (orgId: number, data: any) => {
    const response = await apiClient.post('/api/v1/appointments', data, {
      params: { org_id: orgId },
    })
    return response.data
  },

  update: async (orgId: number, appointmentId: number, data: any) => {
    const response = await apiClient.put(`/api/v1/appointments/${appointmentId}`, data, {
      params: { org_id: orgId },
    })
    return response.data
  },

  delete: async (orgId: number, appointmentId: number) => {
    await apiClient.delete(`/api/v1/appointments/${appointmentId}`, {
      params: { org_id: orgId },
    })
  },

  getAvailableSlots: async (orgId: number, date: string, durationMinutes?: number) => {
    const response = await apiClient.get('/api/v1/appointments/available-slots', {
      params: { org_id: orgId, date, duration_minutes: durationMinutes },
    })
    return response.data
  },

  sendReminder: async (orgId: number, appointmentId: number) => {
    const response = await apiClient.post(`/api/v1/appointments/${appointmentId}/remind`, {}, {
      params: { org_id: orgId },
    })
    return response.data
  },

  getBusinessHours: async (orgId: number) => {
    const response = await apiClient.get('/api/v1/appointments/business-hours', {
      params: { org_id: orgId },
    })
    return response.data
  },

  updateBusinessHours: async (orgId: number, hours: any) => {
    const response = await apiClient.put('/api/v1/appointments/business-hours', hours, {
      params: { org_id: orgId },
    })
    return response.data
  },
}

// Helper to get current user's organization ID
export async function getMyOrgId(): Promise<number> {
  const cached = typeof window !== 'undefined' ? sessionStorage.getItem('org_id') : null
  if (cached) return parseInt(cached)
  const response = await apiClient.get('/api/v1/auth/me')
  const orgId = response.data.organization_id
  if (typeof window !== 'undefined' && orgId) {
    sessionStorage.setItem('org_id', String(orgId))
  }
  return orgId
}
