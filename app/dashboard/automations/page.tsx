'use client'
import { getMyOrgId } from '@/lib/api'

import { useEffect, useState } from 'react'
import { automationsApi } from '@/lib/api'
import { Automation } from '@/types'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogBody, DialogFooter } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { AutomationTemplatesLibrary } from '@/components/automation-templates-library'
import { AlertCircle, Plus, Edit2, Trash2 } from 'lucide-react'
import { useTranslation } from '@/lib/i18n'

// orgId fetched dynamically via getMyOrgId()

export default function AutomationsPage() {
  const [orgId, setOrgId] = useState<number>(0)
  useEffect(() => { getMyOrgId().then(setOrgId) }, [])
  const { t } = useTranslation()

  const TRIGGER_TYPES = [
    { id: 'keyword', label: t.automations.dialog.keywordMatch },
    { id: 'new_conversation', label: t.automations.dialog.newConversation },
    { id: 'message_contains', label: t.automations.dialog.messageContains },
  ]
  const [automations, setAutomations] = useState<Automation[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [showDialog, setShowDialog] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    trigger_type: 'keyword',
    trigger_value: '',
    action_type: 'reply',
    action_value: '',
    priority: 0,
  })
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    loadAutomations()
  }, [])

  const loadAutomations = async () => {
    try {
      const data = await automationsApi.list(orgId)
      setAutomations(data)
    } catch (error) {
      console.error('Failed to load automations:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleOpenDialog = (automation?: Automation) => {
    if (automation) {
      setEditingId(automation.id)
      setFormData({
        name: automation.name,
        description: automation.description || '',
        trigger_type: automation.trigger_type,
        trigger_value: automation.trigger_value || '',
        action_type: automation.action_type,
        action_value: automation.action_value,
        priority: automation.priority,
      })
    } else {
      setEditingId(null)
      setFormData({
        name: '',
        description: '',
        trigger_type: 'keyword',
        trigger_value: '',
        action_type: 'reply',
        action_value: '',
        priority: 0,
      })
    }
    setShowDialog(true)
  }

  const handleSaveAutomation = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!formData.name || !formData.action_value) {
      setError(t.automations.dialog.fillRequired)
      return
    }

    setIsSaving(true)
    try {
      if (editingId) {
        await automationsApi.update(orgId, editingId, formData)
      } else {
        await automationsApi.create(orgId, formData)
      }
      setShowDialog(false)
      await loadAutomations()
    } catch (err: any) {
      setError(err.response?.data?.detail || t.automations.dialog.failed)
    } finally {
      setIsSaving(false)
    }
  }

  const handleDeleteAutomation = async (id: number) => {
    if (confirm(t.automations.deleteConfirm)) {
      try {
        await automationsApi.delete(orgId, id)
        await loadAutomations()
      } catch (error) {
        console.error('Failed to delete automation:', error)
      }
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">{t.automations.title}</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">{t.automations.subtitle}</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="gap-2">
          <Plus className="w-4 h-4" />
          {t.automations.create}
        </Button>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="automations" className="w-full">
        <TabsList>
          <TabsTrigger value="automations">Active Automations</TabsTrigger>
          <TabsTrigger value="templates">Template Library</TabsTrigger>
        </TabsList>

        {/* Automations Tab */}
        <TabsContent value="automations" className="space-y-4">
      {/* Automations List */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : automations.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-slate-600 dark:text-slate-400 mb-4">{t.automations.noAutomations}</p>
            <Button onClick={() => handleOpenDialog()}>{t.automations.createFirst}</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {automations.map((automation) => {
            const trigger = TRIGGER_TYPES.find(t => t.id === automation.trigger_type)
            return (
              <Card key={automation.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="font-semibold text-slate-900 dark:text-white">{automation.name}</h3>
                        <Badge variant={automation.is_active ? 'success' : 'secondary'}>
                          {automation.is_active ? t.automations.active : t.automations.inactive}
                        </Badge>
                      </div>
                      {automation.description && (
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">{automation.description}</p>
                      )}
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-slate-500 dark:text-slate-400 text-xs">{t.automations.trigger}</p>
                          <p className="text-slate-900 dark:text-white font-medium">
                            {trigger?.label}
                            {automation.trigger_value && ` - "${automation.trigger_value}"`}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500 dark:text-slate-400 text-xs">{t.automations.action}</p>
                          <p className="text-slate-900 dark:text-white font-medium">
                            {automation.action_type === 'reply' ? t.automations.dialog.sendReply : t.automations.dialog.customAction}
                          </p>
                        </div>
                      </div>
                      {automation.action_value && (
                        <div className="mt-3 p-3 bg-slate-100 dark:bg-slate-800 rounded-lg text-sm text-slate-700 dark:text-slate-300">
                          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{t.automations.response}:</p>
                          <p className="italic">{automation.action_value}</p>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenDialog(automation)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-red-600 dark:text-red-400"
                        onClick={() => handleDeleteAutomation(automation.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
        </TabsContent>

        {/* Templates Tab */}
        <TabsContent value="templates" className="space-y-4">
          <AutomationTemplatesLibrary
            orgId={orgId}
            onInstall={async (templateId) => {
              await loadAutomations()
            }}
          />
        </TabsContent>
      </Tabs>

      {/* Create/Edit Automation Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingId ? t.automations.dialog.edit : t.automations.dialog.create}
            </DialogTitle>
          </DialogHeader>

          <DialogBody>
            {error && (
              <div className="flex gap-3 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg mb-4">
                <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
              </div>
            )}

            <form onSubmit={handleSaveAutomation} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.automations.dialog.name} *</label>
                <Input
                  placeholder={t.automations.dialog.namePlaceholder}
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.automations.dialog.description}</label>
                <Input
                  placeholder={t.automations.dialog.descriptionPlaceholder}
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.automations.dialog.triggerType} *</label>
                <select
                  value={formData.trigger_type}
                  onChange={(e) => setFormData(prev => ({ ...prev, trigger_type: e.target.value }))}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-50"
                >
                  {TRIGGER_TYPES.map(t => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
              </div>

              {formData.trigger_type !== 'new_conversation' && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.automations.dialog.triggerValue}</label>
                  <Input
                    placeholder={t.automations.dialog.triggerPlaceholder}
                    value={formData.trigger_value}
                    onChange={(e) => setFormData(prev => ({ ...prev, trigger_value: e.target.value }))}
                  />
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.automations.dialog.responseMessage} *</label>
                <textarea
                  placeholder={t.automations.dialog.responsePlaceholder}
                  value={formData.action_value}
                  onChange={(e) => setFormData(prev => ({ ...prev, action_value: e.target.value }))}
                  required
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-md bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-50 font-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 disabled:opacity-50"
                  rows={3}
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">{t.automations.dialog.priority}</label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={formData.priority}
                  onChange={(e) => setFormData(prev => ({ ...prev, priority: parseInt(e.target.value) }))}
                />
                <p className="text-xs text-slate-500 dark:text-slate-400">{t.automations.dialog.priorityHint}</p>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setShowDialog(false)}>
                  {t.automations.dialog.cancel}
                </Button>
                <Button type="submit" isLoading={isSaving}>
                  {editingId ? t.automations.dialog.update : t.automations.dialog.create} Automation
                </Button>
              </DialogFooter>
            </form>
          </DialogBody>
        </DialogContent>
      </Dialog>
    </div>
  )
}
