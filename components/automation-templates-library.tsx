'use client'

import { useEffect, useState } from 'react'
import { automationTemplatesApi } from '@/lib/api'
import { AutomationTemplate } from '@/types'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { Zap, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AutomationTemplatesLibraryProps {
  orgId: number
  onInstall: (templateId: string) => Promise<void>
}

const CATEGORY_COLORS: Record<string, string> = {
  greeting: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  scheduling: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  faq: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  sales: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  support: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  quality: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
  routing: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
  prioritization: 'bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400',
}

export function AutomationTemplatesLibrary({
  orgId,
  onInstall,
}: AutomationTemplatesLibraryProps) {
  const [templates, setTemplates] = useState<AutomationTemplate[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [installingId, setInstallingId] = useState<string | null>(null)

  useEffect(() => {
    const loadTemplates = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const result = await automationTemplatesApi.list()
        setTemplates(result)
      } catch (err) {
        setError('Failed to load templates')
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }

    loadTemplates()
  }, [])

  const handleInstall = async (templateId: string) => {
    setInstallingId(templateId)
    try {
      await automationTemplatesApi.install(orgId, templateId)
      await onInstall(templateId)
    } catch (err) {
      console.error(err)
    } finally {
      setInstallingId(null)
    }
  }

  const categories = Array.from(new Set(templates.map((t) => t.category)))
  const filteredTemplates =
    selectedCategory && selectedCategory !== 'all'
      ? templates.filter((t) => t.category === selectedCategory)
      : templates

  return (
    <div className="space-y-6">
      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
        <Button
          variant={selectedCategory === null ? 'default' : 'outline'}
          size="sm"
          onClick={() => setSelectedCategory(null)}
        >
          All
        </Button>
        {categories.map((category) => (
          <Button
            key={category}
            variant={selectedCategory === category ? 'default' : 'outline'}
            size="sm"
            onClick={() => setSelectedCategory(category)}
            className="capitalize"
          >
            {category}
          </Button>
        ))}
      </div>

      {/* Templates Grid */}
      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-48" />
          ))}
        </div>
      )}

      {error && (
        <div className="p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 flex gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-medium text-red-900 dark:text-red-200">{error}</p>
          </div>
        </div>
      )}

      {!isLoading && !error && filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <p className="text-slate-500 dark:text-slate-400">No templates available</p>
        </div>
      )}

      {!isLoading && !error && filteredTemplates.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredTemplates.map((template) => (
            <Card
              key={template.id}
              className="flex flex-col hover:shadow-lg transition-shadow"
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <CardTitle className="text-base">{template.name}</CardTitle>
                    <CardDescription className="mt-1">
                      {template.description}
                    </CardDescription>
                  </div>
                  <Zap className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                </div>
              </CardHeader>
              <CardContent className="flex-1 space-y-4">
                <div className="space-y-2">
                  <div>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Trigger
                    </p>
                    <Badge variant="secondary" className="text-xs capitalize">
                      {template.trigger_type.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Action
                    </p>
                    <Badge variant="secondary" className="text-xs capitalize">
                      {template.action_type.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                      Category
                    </p>
                    <Badge
                      className={cn(
                        'text-xs capitalize',
                        CATEGORY_COLORS[template.category] ||
                          'bg-slate-100 text-slate-800 dark:bg-slate-900/30 dark:text-slate-400'
                      )}
                      variant="outline"
                    >
                      {template.category}
                    </Badge>
                  </div>
                </div>

                <Button
                  onClick={() => handleInstall(template.id)}
                  disabled={installingId === template.id}
                  className="w-full mt-4"
                  size="sm"
                >
                  {installingId === template.id ? 'Installing...' : 'Install Template'}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
