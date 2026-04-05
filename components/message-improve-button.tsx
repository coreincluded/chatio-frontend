'use client'

import { useState } from 'react'
import { aiApi } from '@/lib/api'
import { Button } from '@/components/ui/button'
import { Sparkles, Loader2 } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'

interface MessageImproveButtonProps {
  text: string
  onImprove: (improvedText: string) => void
}

export function MessageImproveButton({ text, onImprove }: MessageImproveButtonProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleImprove = async (tone: 'professional' | 'casual' | 'friendly') => {
    setIsLoading(true)
    setError(null)
    try {
      const result = await aiApi.improveMessage(text, tone)
      onImprove(result.improved_text)
    } catch (err) {
      setError('Failed to improve message')
      console.error(err)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-2 text-xs gap-1"
          disabled={isLoading || !text.trim()}
        >
          {isLoading ? (
            <Loader2 className="w-3 h-3 animate-spin" />
          ) : (
            <Sparkles className="w-3 h-3" />
          )}
          Improve
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem onClick={() => handleImprove('professional')}>
          Professional Tone
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleImprove('casual')}>
          Casual Tone
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleImprove('friendly')}>
          Friendly Tone
        </DropdownMenuItem>
        {error && (
          <>
            <DropdownMenuSeparator />
            <div className="px-2 py-1 text-xs text-red-600">{error}</div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
