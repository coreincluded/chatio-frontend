import * as React from 'react'
import { cn } from '@/lib/utils'

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline' | 'success' | 'warning'
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(({ className, variant = 'default', ...props }, ref) => {
  const variants = {
    default: 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 border-transparent',
    secondary: 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border-transparent',
    destructive: 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200 border-transparent',
    outline: 'text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-600',
    success: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 border-transparent',
    warning: 'bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 border-transparent',
  }

  return (
    <div
      ref={ref}
      className={cn('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2', variants[variant], className)}
      {...props}
    />
  )
})
Badge.displayName = 'Badge'

export { Badge }
