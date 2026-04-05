'use client'
import { getMyOrgId } from '@/lib/api'

import { useEffect, useState } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar } from '@/components/ui/avatar'
import { Skeleton } from '@/components/ui/skeleton'
import { useTranslation } from '@/lib/i18n'
import { Search, Tag, Users, Plus, X } from 'lucide-react'
import { useState as useStateCallback } from 'react'
import { cn, formatTime } from '@/lib/utils'

// orgId fetched dynamically via getMyOrgId()

interface Contact {
  id: number
  name?: string
  email?: string
  avatar_url?: string
  tags: Tag[]
  last_seen: string
  total_messages: number
  lifecycle_stage: string
  organization_id: number
}

interface Tag {
  id: number
  name: string
  color: string
}

interface Segment {
  id: number
  name: string
  description?: string
}

export default function ContactsPage() {
  const [orgId, setOrgId] = useState<number>(0)
  useEffect(() => { getMyOrgId().then(setOrgId) }, [])
  const { t } = useTranslation()
  const [contacts, setContacts] = useState<Contact[]>([])
  const [selectedContact, setSelectedContact] = useState<Contact | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [tags, setTags] = useState<Tag[]>([])
  const [segments, setSegments] = useState<Segment[]>([])
  const [selectedTag, setSelectedTag] = useState<number | null>(null)
  const [selectedSegment, setSelectedSegment] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showTagDialog, setShowTagDialog] = useState(false)
  const [showSegmentDialog, setShowSegmentDialog] = useState(false)
  const [newTagName, setNewTagName] = useState('')
  const [newTagColor, setNewTagColor] = useState('gray')
  const [newSegmentName, setNewSegmentName] = useState('')
  const [newSegmentDescription, setNewSegmentDescription] = useState('')

  // Load contacts and tags
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true)
        // TODO: Implement API calls
        // const [contactsList, tagsList, segmentsList] = await Promise.all([
        //   contactsApi.list(orgId, { tag_id: selectedTag, segment: selectedSegment, search: searchQuery }),
        //   contactsApi.listTags(orgId),
        //   contactsApi.listSegments(orgId),
        // ])
        // setContacts(contactsList)
        // setTags(tagsList)
        // setSegments(segmentsList)

        // Mock data for now
        setContacts([
          {
            id: 1,
            name: 'John Doe',
            email: 'john@example.com',
            avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
            tags: [],
            last_seen: new Date().toISOString(),
            total_messages: 42,
            lifecycle_stage: 'customer',
            organization_id: 1,
          },
          {
            id: 2,
            name: 'Jane Smith',
            email: 'jane@example.com',
            avatar_url: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jane',
            tags: [],
            last_seen: new Date().toISOString(),
            total_messages: 15,
            lifecycle_stage: 'lead',
            organization_id: 1,
          },
        ])
        setTags([
          { id: 1, name: 'Premium', color: 'blue' },
          { id: 2, name: 'Support', color: 'green' },
        ])
      } catch (error) {
        console.error('Failed to load contacts:', error)
      } finally {
        setIsLoading(false)
      }
    }

    loadData()
  }, [selectedTag, selectedSegment, searchQuery])

  const handleCreateTag = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTagName.trim()) return

    try {
      // TODO: Implement API call
      // const newTag = await contactsApi.createTag(orgId, {
      //   name: newTagName,
      //   color: newTagColor,
      // })
      // setTags([...tags, newTag])

      const newTag = { id: tags.length + 1, name: newTagName, color: newTagColor }
      setTags([...tags, newTag])
      setNewTagName('')
      setShowTagDialog(false)
    } catch (error) {
      console.error('Failed to create tag:', error)
    }
  }

  const handleCreateSegment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newSegmentName.trim()) return

    try {
      // TODO: Implement API call
      // const newSegment = await contactsApi.createSegment(orgId, {
      //   name: newSegmentName,
      //   description: newSegmentDescription,
      //   filter_config: {},
      // })
      // setSegments([...segments, newSegment])

      const newSegment = { id: segments.length + 1, name: newSegmentName, description: newSegmentDescription }
      setSegments([...segments, newSegment])
      setNewSegmentName('')
      setShowSegmentDialog(false)
    } catch (error) {
      console.error('Failed to create segment:', error)
    }
  }

  const filteredContacts = contacts.filter(
    (contact) =>
      (!searchQuery || contact.name?.toLowerCase().includes(searchQuery.toLowerCase())) &&
      (!selectedTag || contact.tags.some((t) => t.id === selectedTag))
  )

  const lifecycleColors: Record<string, string> = {
    lead: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    customer: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    vip: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
    churned: 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200',
  }

  return (
    <div className="flex h-full gap-4 p-6 bg-slate-50 dark:bg-slate-950">
      {/* Main content */}
      <div className="flex-1 flex flex-col gap-4">
        {/* Header and controls */}
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Contacts</h1>
            <div className="flex gap-2">
              <Button
                onClick={() => setShowTagDialog(true)}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <Tag className="w-4 h-4" />
                Create Tag
              </Button>
              <Button
                onClick={() => setShowSegmentDialog(true)}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <Users className="w-4 h-4" />
                Create Segment
              </Button>
            </div>
          </div>

          {/* Search and filters */}
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search contacts..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>

          {/* Tag filters */}
          {tags.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              <span className="text-sm font-medium text-slate-600 dark:text-slate-400 self-center">Tags:</span>
              {tags.map((tag) => (
                <button
                  key={tag.id}
                  onClick={() => setSelectedTag(selectedTag === tag.id ? null : tag.id)}
                  className={cn(
                    'px-3 py-1 rounded-full text-sm transition-all',
                    selectedTag === tag.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-300 dark:hover:bg-slate-600'
                  )}
                >
                  {tag.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Contacts list */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 rounded-lg" />
              ))}
            </div>
          ) : filteredContacts.length === 0 ? (
            <Card className="p-8 text-center">
              <Users className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-2" />
              <p className="text-slate-600 dark:text-slate-400">No contacts found</p>
            </Card>
          ) : (
            <div className="space-y-2">
              {filteredContacts.map((contact) => (
                <Card
                  key={contact.id}
                  onClick={() => setSelectedContact(contact)}
                  className={cn(
                    'p-4 cursor-pointer transition-colors',
                    selectedContact?.id === contact.id
                      ? 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800'
                      : 'hover:bg-slate-100 dark:hover:bg-slate-900'
                  )}
                >
                  <div className="flex items-center gap-4">
                    <Avatar
                      initials={contact.name?.substring(0, 2).toUpperCase() || 'UN'}
                      size="md"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-slate-900 dark:text-white truncate">
                        {contact.name || 'Unknown'}
                      </div>
                      <div className="text-sm text-slate-500 dark:text-slate-400 truncate">
                        {contact.email || 'No email'}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={lifecycleColors[contact.lifecycle_stage] || lifecycleColors.lead}>
                        {contact.lifecycle_stage}
                      </Badge>
                      <div className="text-right min-w-max">
                        <div className="text-sm font-medium text-slate-900 dark:text-white">
                          {contact.total_messages}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">messages</div>
                      </div>
                    </div>
                  </div>

                  {/* Tags */}
                  {contact.tags.length > 0 && (
                    <div className="flex gap-2 mt-3 flex-wrap">
                      {contact.tags.map((tag) => (
                        <Badge key={tag.id} variant="secondary" className="text-xs">
                          {tag.name}
                        </Badge>
                      ))}
                    </div>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right sidebar - Contact detail */}
      {selectedContact && (
        <div className="w-80 border-l border-slate-200 dark:border-slate-700 pl-4 overflow-y-auto">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900 dark:text-white">Contact Details</h2>
            <button
              onClick={() => setSelectedContact(null)}
              className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Profile */}
            <div className="text-center">
              <Avatar
                initials={selectedContact.name?.substring(0, 2).toUpperCase() || 'UN'}
                size="lg"
              />
              <h3 className="font-semibold text-slate-900 dark:text-white mt-2">
                {selectedContact.name || 'Unknown'}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400">{selectedContact.email}</p>
            </div>

            {/* Stats */}
            <Card className="p-3 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600 dark:text-slate-400">Messages</span>
                <span className="font-semibold text-slate-900 dark:text-white">{selectedContact.total_messages}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-600 dark:text-slate-400">Status</span>
                <Badge className={lifecycleColors[selectedContact.lifecycle_stage] || lifecycleColors.lead}>
                  {selectedContact.lifecycle_stage}
                </Badge>
              </div>
            </Card>

            {/* Tags management */}
            <div>
              <h4 className="font-medium text-slate-900 dark:text-white mb-2 text-sm">Tags</h4>
              <div className="flex gap-2 flex-wrap mb-2">
                {selectedContact.tags.map((tag) => (
                  <Badge key={tag.id} variant="secondary" className="text-xs">
                    {tag.name}
                  </Badge>
                ))}
              </div>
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
            </div>

            {/* Notes */}
            <div>
              <h4 className="font-medium text-slate-900 dark:text-white mb-2 text-sm">Notes</h4>
              <textarea
                placeholder="Add notes about this contact..."
                className="w-full p-2 text-sm border border-slate-200 dark:border-slate-700 rounded bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={4}
              />
            </div>
          </div>
        </div>
      )}

      {/* Create Tag Dialog */}
      {showTagDialog && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <Card className="w-96 p-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Create New Tag</h3>
            <form onSubmit={handleCreateTag} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Tag Name
                </label>
                <Input
                  value={newTagName}
                  onChange={(e) => setNewTagName(e.target.value)}
                  placeholder="e.g., Premium, Support"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Color
                </label>
                <div className="flex gap-2">
                  {['gray', 'red', 'blue', 'green', 'yellow', 'purple'].map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNewTagColor(color)}
                      className={cn(
                        'w-8 h-8 rounded-full border-2',
                        newTagColor === color ? 'border-slate-900 dark:border-white' : 'border-slate-200 dark:border-slate-700'
                      )}
                      style={{
                        backgroundColor: {
                          gray: '#d1d5db',
                          red: '#ef4444',
                          blue: '#3b82f6',
                          green: '#10b981',
                          yellow: '#eab308',
                          purple: '#a855f7',
                        }[color],
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowTagDialog(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Create</Button>
              </div>
            </form>
          </Card>
        </div>
      )}

      {/* Create Segment Dialog */}
      {showSegmentDialog && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <Card className="w-96 p-6">
            <h3 className="font-semibold text-slate-900 dark:text-white mb-4">Create New Segment</h3>
            <form onSubmit={handleCreateSegment} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Segment Name
                </label>
                <Input
                  value={newSegmentName}
                  onChange={(e) => setNewSegmentName(e.target.value)}
                  placeholder="e.g., High-Value Customers"
                  autoFocus
                />
              </div>

              <div>
                <label className="text-sm font-medium text-slate-700 dark:text-slate-300 block mb-1">
                  Description
                </label>
                <Input
                  value={newSegmentDescription}
                  onChange={(e) => setNewSegmentDescription(e.target.value)}
                  placeholder="Optional description"
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowSegmentDialog(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Create</Button>
              </div>
            </form>
          </Card>
        </div>
      )}
    </div>
  )
}
