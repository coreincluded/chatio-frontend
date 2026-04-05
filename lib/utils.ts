import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { formatDistanceToNow } from 'date-fns'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatTime(date: string | Date): string {
  return formatDistanceToNow(new Date(date), { addSuffix: true })
}

export function formatDate(date: string | Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: new Date(date).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined,
  })
}

export function getChannelColor(type: string): string {
  switch (type) {
    case 'line_oa':
      return 'text-line-green'
    case 'facebook_messenger':
      return 'text-facebook-blue'
    case 'instagram_dm':
      return 'bg-gradient-to-r from-pink-500 via-red-500 to-purple-500'
    default:
      return 'text-gray-500'
  }
}

export function getChannelName(type: string): string {
  switch (type) {
    case 'line_oa':
      return 'LINE'
    case 'facebook_messenger':
      return 'Facebook'
    case 'instagram_dm':
      return 'Instagram'
    default:
      return 'Unknown'
  }
}

export function truncate(str: string, length: number = 50): string {
  return str.length > length ? `${str.substring(0, length)}...` : str
}

export function generateInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}
