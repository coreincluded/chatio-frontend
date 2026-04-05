'use client'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

type Intent = 'purchase' | 'support' | 'question' | 'complaint' | 'greeting' | 'other'

interface IntentBadgeProps {
  intent: Intent
  className?: string
}

const INTENT_COLORS: Record<Intent, { bg: string; text: string; label: string }> = {
  purchase: {
    bg: 'bg-green-100 dark:bg-green-900/30',
    text: 'text-green-700 dark:text-green-400',
    label: 'Purchase',
  },
  support: {
    bg: 'bg-blue-100 dark:bg-blue-900/30',
    text: 'text-blue-700 dark:text-blue-400',
    label: 'Support',
  },
  question: {
    bg: 'bg-purple-100 dark:bg-purple-900/30',
    text: 'text-purple-700 dark:text-purple-400',
    label: 'Question',
  },
  complaint: {
    bg: 'bg-red-100 dark:bg-red-900/30',
    text: 'text-red-700 dark:text-red-400',
    label: 'Complaint',
  },
  greeting: {
    bg: 'bg-yellow-100 dark:bg-yellow-900/30',
    text: 'text-yellow-700 dark:text-yellow-400',
    label: 'Greeting',
  },
  other: {
    bg: 'bg-slate-100 dark:bg-slate-900/30',
    text: 'text-slate-700 dark:text-slate-400',
    label: 'Other',
  },
}

export function IntentBadge({ intent, className }: IntentBadgeProps) {
  const config = INTENT_COLORS[intent]

  return (
    <Badge
      className={cn(config.bg, config.text, 'text-xs font-medium', className)}
      variant="outline"
    >
      {config.label}
    </Badge>
  )
}
