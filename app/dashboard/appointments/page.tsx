'use client'

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { apiClient } from '@/lib/api'
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  X,
  Clock,
  AlertCircle,
  Check,
} from 'lucide-react'

interface Appointment {
  id: number
  title: string
  description?: string
  start_time: string
  end_time: string
  timezone: string
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  contact_id?: number
}

interface BusinessHours {
  day_of_week: number
  open_time: string
  close_time: string
  is_closed: boolean
}

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [businessHours, setBusinessHours] = useState<BusinessHours[]>([])
  const [currentDate, setCurrentDate] = useState(new Date())
  const [loading, setLoading] = useState(true)
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [showBusinessHoursDialog, setShowBusinessHoursDialog] = useState(false)
  const [newAppointment, setNewAppointment] = useState({
    title: '',
    description: '',
    start_time: '',
    end_time: '',
  })
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    fetchData()
  }, [currentDate])

  const fetchData = async () => {
    try {
      setLoading(true)
      const startDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
      const endDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)

      const [appointmentsRes, hoursRes] = await Promise.all([
        apiClient.get('/api/v1/appointments', {
          params: {
            start_date: startDate.toISOString().split('T')[0],
            end_date: endDate.toISOString().split('T')[0],
          },
        }),
        apiClient.get('/api/v1/appointments/business-hours'),
      ])

      setAppointments(appointmentsRes.data)
      setBusinessHours(hoursRes.data)
    } catch (err: any) {
      setError(err.message || 'Failed to fetch appointments')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateAppointment = async () => {
    try {
      setError(null)
      setSuccess(null)

      if (!newAppointment.title || !newAppointment.start_time || !newAppointment.end_time) {
        setError('Please fill in all required fields')
        return
      }

      await apiClient.post('/api/v1/appointments', {
        title: newAppointment.title,
        description: newAppointment.description,
        start_time: new Date(newAppointment.start_time).toISOString(),
        end_time: new Date(newAppointment.end_time).toISOString(),
      })

      setSuccess('Appointment created successfully')
      setShowCreateDialog(false)
      setNewAppointment({ title: '', description: '', start_time: '', end_time: '' })
      fetchData()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to create appointment')
    }
  }

  const handleUpdateBusinessHours = async () => {
    try {
      setError(null)
      setSuccess(null)

      await apiClient.put('/api/v1/appointments/business-hours', businessHours)
      setSuccess('Business hours updated successfully')
      setShowBusinessHoursDialog(false)
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update business hours')
    }
  }

  const handleCancelAppointment = async (id: number) => {
    if (!window.confirm('Cancel this appointment?')) return

    try {
      setError(null)
      setSuccess(null)
      await apiClient.delete(`/api/v1/appointments/${id}`)
      setSuccess('Appointment cancelled')
      fetchData()
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to cancel appointment')
    }
  }

  const daysInMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  const firstDayOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay()

  const days = Array.from({ length: daysInMonth(currentDate) }, (_, i) => i + 1)
  const startingDayIndex = firstDayOfMonth(currentDate)
  const emptyDays = Array.from({ length: startingDayIndex }, (_, i) => null)

  const dayLabels = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  const getAppointmentsForDay = (day: number) => {
    return appointments.filter(apt => {
      const aptDate = new Date(apt.start_time)
      return (
        aptDate.getDate() === day &&
        aptDate.getMonth() === currentDate.getMonth() &&
        aptDate.getFullYear() === currentDate.getFullYear()
      )
    })
  }

  const getDayLabel = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day)
    return date.toLocaleDateString('en-US', { weekday: 'short' })
  }

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-600">Loading appointments...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 max-w-7xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Appointments
          </h1>
          <p className="text-slate-600 dark:text-slate-400">
            Manage appointments and business hours
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            onClick={() => setShowBusinessHoursDialog(true)}
            variant="outline"
          >
            Business Hours
          </Button>
          <Button
            onClick={() => setShowCreateDialog(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white"
          >
            New Appointment
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg flex items-gap-3">
          <Check className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-green-800 dark:text-green-200">{success}</p>
        </div>
      )}

      {/* Calendar */}
      <div className="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6 mb-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
            {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1))}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => setCurrentDate(new Date())}
              className="px-3 py-1 text-sm hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
            >
              Today
            </button>
            <button
              onClick={() => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1))}
              className="p-2 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Day headers */}
        <div className="grid grid-cols-7 gap-2 mb-2">
          {dayLabels.map(day => (
            <div key={day} className="text-center font-medium text-slate-600 dark:text-slate-400 text-sm py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar grid */}
        <div className="grid grid-cols-7 gap-2">
          {emptyDays.map((_, i) => (
            <div key={`empty-${i}`} className="aspect-square" />
          ))}
          {days.map(day => {
            const dayAppointments = getAppointmentsForDay(day)
            const isToday = new Date().toDateString() === new Date(currentDate.getFullYear(), currentDate.getMonth(), day).toDateString()
            return (
              <div
                key={day}
                className={`aspect-square p-2 rounded-lg border ${
                  isToday
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-700/30'
                }`}
              >
                <div className="font-medium text-sm text-slate-900 dark:text-white mb-1">
                  {day}
                </div>
                <div className="space-y-1 overflow-y-auto max-h-[100px]">
                  {dayAppointments.slice(0, 2).map(apt => (
                    <div
                      key={apt.id}
                      className="text-xs bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-200 px-2 py-1 rounded truncate"
                    >
                      {apt.title}
                    </div>
                  ))}
                  {dayAppointments.length > 2 && (
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      +{dayAppointments.length - 2} more
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Create Appointment Dialog */}
      {showCreateDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                New Appointment
              </h2>
              <button
                onClick={() => setShowCreateDialog(false)}
                className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  placeholder="Appointment title"
                  value={newAppointment.title}
                  onChange={(e) => setNewAppointment({ ...newAppointment, title: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Description
                </label>
                <textarea
                  placeholder="Appointment details"
                  value={newAppointment.description}
                  onChange={(e) => setNewAppointment({ ...newAppointment, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                  rows={2}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Start Time *
                </label>
                <input
                  type="datetime-local"
                  value={newAppointment.start_time}
                  onChange={(e) => setNewAppointment({ ...newAppointment, start_time: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                  End Time *
                </label>
                <input
                  type="datetime-local"
                  value={newAppointment.end_time}
                  onChange={(e) => setNewAppointment({ ...newAppointment, end_time: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleCreateAppointment}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Create
              </Button>
              <Button
                onClick={() => setShowCreateDialog(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Business Hours Dialog */}
      {showBusinessHoursDialog && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-800 rounded-lg p-6 w-full max-w-md">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                Business Hours
              </h2>
              <button
                onClick={() => setShowBusinessHoursDialog(false)}
                className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 mb-6 max-h-96 overflow-y-auto">
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map((day, index) => {
                const hours = businessHours.find(h => h.day_of_week === index)
                return (
                  <div key={day} className="flex items-center gap-3">
                    <label className="w-24 text-sm font-medium text-slate-700 dark:text-slate-300">
                      {day}
                    </label>
                    <input
                      type="time"
                      value={hours?.open_time || '09:00'}
                      onChange={(e) => {
                        const newHours = [...businessHours]
                        const idx = newHours.findIndex(h => h.day_of_week === index)
                        if (idx >= 0) {
                          newHours[idx].open_time = e.target.value
                        } else {
                          newHours.push({
                            day_of_week: index,
                            open_time: e.target.value,
                            close_time: hours?.close_time || '17:00',
                            is_closed: false,
                          })
                        }
                        setBusinessHours(newHours)
                      }}
                      className="flex-1 px-2 py-1 border border-slate-300 dark:border-slate-600 rounded text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                    />
                    <span className="text-slate-500">-</span>
                    <input
                      type="time"
                      value={hours?.close_time || '17:00'}
                      onChange={(e) => {
                        const newHours = [...businessHours]
                        const idx = newHours.findIndex(h => h.day_of_week === index)
                        if (idx >= 0) {
                          newHours[idx].close_time = e.target.value
                        } else {
                          newHours.push({
                            day_of_week: index,
                            open_time: hours?.open_time || '09:00',
                            close_time: e.target.value,
                            is_closed: false,
                          })
                        }
                        setBusinessHours(newHours)
                      }}
                      className="flex-1 px-2 py-1 border border-slate-300 dark:border-slate-600 rounded text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-white"
                    />
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={hours?.is_closed || false}
                        onChange={(e) => {
                          const newHours = [...businessHours]
                          const idx = newHours.findIndex(h => h.day_of_week === index)
                          if (idx >= 0) {
                            newHours[idx].is_closed = e.target.checked
                          } else {
                            newHours.push({
                              day_of_week: index,
                              open_time: '09:00',
                              close_time: '17:00',
                              is_closed: e.target.checked,
                            })
                          }
                          setBusinessHours(newHours)
                        }}
                        className="w-4 h-4"
                      />
                      <span className="text-xs text-slate-600 dark:text-slate-400">Closed</span>
                    </label>
                  </div>
                )
              })}
            </div>

            <div className="flex gap-3">
              <Button
                onClick={handleUpdateBusinessHours}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Save
              </Button>
              <Button
                onClick={() => setShowBusinessHoursDialog(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
