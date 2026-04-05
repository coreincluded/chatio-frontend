'use client'

import { useEffect, useState } from 'react'
import { aiApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Sparkles, Copy, Check } from 'lucide-react'
import { cn } from '@/lib/utils'

interface AISuggestionsPanelProps {
  conversationId: number
  orgId: number
  onSelectSuggestion: (text: string) => void
  isOpen?: boolean
}

export function AISuggestionsPanel({
  conversationId,
  orgId,
  onSelectSuggestion,
  isOpen = true,
}: AISuggestionsPanelProps) {
  const [suggestions, setSuggestions] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  useEffect(() => {
    if (!isOpen) return

    const loadSuggestions = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const result = await aiApi.suggestReply(orgId, conversationId)
        setSuggestions(result.suggestions)
      } catch (err) {
        setError('Failed to load suggestions')
        console.error(err)
      } finally {
        setIsLoading(false)
      }
    }

    loadSuggestions()
  }, [conversationId, orgId, isOpen])

  const handleCopySuggestion = (text: string, index: number) => {
    navigator.clipboard.writeText(text)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex(null), 2000)
  }

  if (!isOpen) return null

  return (
    <Card className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border-blue-200 dark:border-blue-800">
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-blue-600 dark:text-blue-400" />
        <h3 className="font-medium text-sm text-slate-900 dark:text-white">
          AI Suggestions
        </h3>
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      )}

      {error && (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      )}

      {!isLoading && !error && suggestions.length === 0 && (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          No suggestions available
        </p>
      )}

      {!isLoading && !error && suggestions.length > 0 && (
        <div className="space-y-2">
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              className="group relative p-3 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-300 dark:hover:border-blue-600 transition-colors"
            >
              <p className="text-sm text-slate-700 dark:text-slate-300 pr-20">
                {suggestion}
              </p>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-7 p-0"
                  onClick={() => handleCopySuggestion(suggestion, index)}
                >
                  {copiedIndex === index ? (
                    <Check className="w-3 h-3 text-green-600" />
                  ) : (
                    <Copy className="w-3 h-3" />
                  )}
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2 text-xs"
                  onClick={() => onSelectSuggestion(suggestion)}
                >
                  Use
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
