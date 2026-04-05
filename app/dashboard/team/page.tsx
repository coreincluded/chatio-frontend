'use client'
import { getMyOrgId } from '@/lib/api'

import { useEffect, useState } from 'react'
import { teamApi } from '@/lib/api'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'
import { Trash2, Plus } from 'lucide-react'
import { useToast } from '@/components/ui/use-toast'

// orgId fetched dynamically via getMyOrgId()

export default function TeamPage() {
  const [orgId, setOrgId] = useState<number>(0)
  useEffect(() => { getMyOrgId().then(setOrgId) }, [])
  const { toast } = useToast()
  const [members, setMembers] = useState<any[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [inviteEmail, setInviteEmail] = useState('')
  const [inviteRole, setInviteRole] = useState('agent')
  const [isInviting, setIsInviting] = useState(false)
  const [editingRole, setEditingRole] = useState<{ memberId: number; role: string } | null>(null)

  const loadMembers = async () => {
    try {
      setIsLoading(true)
      const data = await teamApi.listMembers(orgId)
      setMembers(data || [])
    } catch (error) {
      console.error('Failed to load team members:', error)
      toast({
        title: 'Error',
        description: 'Failed to load team members',
        variant: 'destructive',
      })
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadMembers()
  }, [])

  const handleInvite = async () => {
    if (!inviteEmail) {
      toast({
        title: 'Error',
        description: 'Please enter an email address',
        variant: 'destructive',
      })
      return
    }

    try {
      setIsInviting(true)
      await teamApi.invite(orgId, inviteEmail, inviteRole)
      toast({
        title: 'Success',
        description: `Invitation sent to ${inviteEmail}`,
      })
      setInviteEmail('')
      setInviteRole('agent')
      setIsDialogOpen(false)
      loadMembers()
    } catch (error: any) {
      console.error('Failed to invite member:', error)
      toast({
        title: 'Error',
        description: error.response?.data?.detail || 'Failed to invite member',
        variant: 'destructive',
      })
    } finally {
      setIsInviting(false)
    }
  }

  const handleRoleChange = async (memberId: number, newRole: string) => {
    try {
      await teamApi.updateRole(orgId, memberId, newRole)
      toast({
        title: 'Success',
        description: 'Role updated successfully',
      })
      loadMembers()
      setEditingRole(null)
    } catch (error: any) {
      console.error('Failed to update role:', error)
      toast({
        title: 'Error',
        description: error.response?.data?.detail || 'Failed to update role',
        variant: 'destructive',
      })
    }
  }

  const handleRemove = async (memberId: number) => {
    if (!confirm('Are you sure you want to remove this team member?')) return

    try {
      await teamApi.removeMember(orgId, memberId)
      toast({
        title: 'Success',
        description: 'Team member removed',
      })
      loadMembers()
    } catch (error: any) {
      console.error('Failed to remove member:', error)
      toast({
        title: 'Error',
        description: error.response?.data?.detail || 'Failed to remove member',
        variant: 'destructive',
      })
    }
  }

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'agent':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'viewer':
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Team Management</h1>
          <p className="text-slate-600 dark:text-slate-400 mt-1">Manage your team members and their roles</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Invite Member
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invite Team Member</DialogTitle>
              <DialogDescription>Send an invitation to add a new team member</DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-900 dark:text-white">Email Address</label>
                <Input
                  type="email"
                  placeholder="member@example.com"
                  value={inviteEmail}
                  onChange={e => setInviteEmail(e.target.value)}
                  disabled={isInviting}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-900 dark:text-white">Role</label>
                <Select value={inviteRole} onValueChange={setInviteRole} disabled={isInviting}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="agent">Agent</SelectItem>
                    <SelectItem value="viewer">Viewer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={isInviting}
              >
                Cancel
              </Button>
              <Button
                onClick={handleInvite}
                disabled={isInviting || !inviteEmail}
              >
                {isInviting ? 'Inviting...' : 'Send Invitation'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Team Members List */}
      <Card>
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
          <CardDescription>View and manage your team</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, idx) => (
                <Skeleton key={idx} className="h-16" />
              ))}
            </div>
          ) : members.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700">
                    <th className="px-4 py-3 text-left text-sm font-medium text-slate-600 dark:text-slate-400">Name</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-slate-600 dark:text-slate-400">Email</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-slate-600 dark:text-slate-400">Role</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-slate-600 dark:text-slate-400">Status</th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-slate-600 dark:text-slate-400">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {members.map(member => (
                    <tr
                      key={member.id}
                      className="border-b border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm font-medium text-slate-900 dark:text-white">
                        {member.user?.full_name || member.user?.username || 'Unknown'}
                      </td>
                      <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                        {member.user?.email}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {editingRole?.memberId === member.id ? (
                          <Select
                            value={editingRole?.role || ''}
                            onValueChange={role =>
                              setEditingRole({ memberId: member.id, role })
                            }
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="agent">Agent</SelectItem>
                              <SelectItem value="viewer">Viewer</SelectItem>
                            </SelectContent>
                          </Select>
                        ) : (
                          <Badge className={getRoleColor(member.role)}>
                            {member.role.charAt(0).toUpperCase() + member.role.slice(1)}
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <Badge variant="outline">
                          {member.accepted_at ? 'Accepted' : 'Pending'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-right space-x-2">
                        {editingRole?.memberId === member.id ? (
                          <>
                            <Button
                              size="sm"
                              variant="default"
                              onClick={() =>
                                handleRoleChange(member.id, editingRole?.role || '')
                              }
                            >
                              Save
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setEditingRole(null)}
                            >
                              Cancel
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                setEditingRole({ memberId: member.id, role: member.role })
                              }
                            >
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRemove(member.id)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-500">
              <p>No team members yet. Invite someone to get started!</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Role Descriptions */}
      <Card>
        <CardHeader>
          <CardTitle>Role Permissions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Admin</h3>
              <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
                <li>Manage team members</li>
                <li>View all conversations</li>
                <li>Manage automations</li>
                <li>Access analytics</li>
                <li>Configure settings</li>
              </ul>
            </div>
            <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Agent</h3>
              <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
                <li>View assigned conversations</li>
                <li>Reply to messages</li>
                <li>View analytics</li>
                <li>Manage own profile</li>
              </ul>
            </div>
            <div className="border border-slate-200 dark:border-slate-700 rounded-lg p-4">
              <h3 className="font-semibold text-slate-900 dark:text-white mb-2">Viewer</h3>
              <ul className="text-sm text-slate-600 dark:text-slate-400 space-y-1">
                <li>View conversations</li>
                <li>View analytics</li>
                <li>Read-only access</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
