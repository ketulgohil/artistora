'use client'

import { useEffect, useState } from 'react'
import { formatDate } from '../utils'

export function AvailabilityTab({
  active,
  onError,
}: {
  active: boolean
  onError: (message: string) => void
}) {
  const [unavailableDates, setUnavailableDates] = useState<
    Array<{ date: string; reason?: string }>
  >([])
  const [bookedDates, setBookedDates] = useState<any[]>([])
  const [loadingAvailability, setLoadingAvailability] = useState(false)
  const [newBlockDate, setNewBlockDate] = useState('')
  const [newBlockReason, setNewBlockReason] = useState('')
  const [blockingDate, setBlockingDate] = useState(false)

  const fetchAvailability = async () => {
    setLoadingAvailability(true)
    try {
      const res = await fetch('/api/dashboard/availability', { credentials: 'include' })
      const data = await res.json()
      if (res.ok) {
        setUnavailableDates(data.unavailableDates || [])
        setBookedDates(data.bookedDates || [])
      }
    } catch (err) {
      console.error('Failed to load availability', err)
    } finally {
      setLoadingAvailability(false)
    }
  }

  useEffect(() => {
    if (active) fetchAvailability()
  }, [active])

  const handleBlockDate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newBlockDate) return
    setBlockingDate(true)
    onError('')
    try {
      const res = await fetch('/api/dashboard/availability', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date: newBlockDate, reason: newBlockReason }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to block date')

      setNewBlockDate('')
      setNewBlockReason('')
      await fetchAvailability()
    } catch (err: any) {
      onError(err.message)
    } finally {
      setBlockingDate(false)
    }
  }

  const handleUnblockDate = async (date: string) => {
    try {
      const res = await fetch(`/api/dashboard/availability?date=${encodeURIComponent(date)}`, {
        method: 'DELETE',
        credentials: 'include',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to unblock date')
      await fetchAvailability()
    } catch (err: any) {
      onError(err.message)
    }
  }

  if (!active) return null

  return (
    <div className="space-y-8!">
      {/* Block Date Form */}
      <div className="rounded-3xl border border-line bg-white p-6! shadow-soft md:p-8!">
        <h3 className="font-display text-lg! font-semibold text-ink">
          Block Out Unavailable Dates
        </h3>
        <p className="mt-1! text-xs text-ink-soft">
          Add dates when you are on leave, fully booked elsewhere, or not taking new bookings.
          Customers and platform cannot assign bookings on blocked dates.
        </p>

        <form onSubmit={handleBlockDate} className="mt-5! flex flex-wrap items-end gap-4!">
          <div>
            <label className="block text-xs font-medium text-ink-soft mb-1!">Select Date *</label>
            <input
              type="date"
              required
              value={newBlockDate}
              onChange={(e) => setNewBlockDate(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="rounded-xl border border-line bg-cream/50 px-4! py-2.5! text-xs text-ink outline-none focus:border-brand"
            />
          </div>

          <div className="flex-1 min-w-[200px]">
            <label className="block text-xs font-medium text-ink-soft mb-1!">
              Reason (optional)
            </label>
            <input
              type="text"
              value={newBlockReason}
              onChange={(e) => setNewBlockReason(e.target.value)}
              placeholder="e.g. Personal leave, Out of city"
              className="w-full rounded-xl border border-line bg-cream/50 px-4! py-2.5! text-xs text-ink outline-none focus:border-brand"
            />
          </div>

          <button
            type="submit"
            disabled={blockingDate || !newBlockDate}
            className="rounded-full bg-ink px-6! py-2.5! text-xs font-semibold text-white shadow-soft transition hover:bg-coal disabled:opacity-50 cursor-pointer"
          >
            {blockingDate ? 'Blocking...' : 'Block Date'}
          </button>
        </form>
      </div>

      <div className="grid gap-6! md:grid-cols-2">
        {/* Blocked Dates List */}
        <div className="rounded-3xl border border-line bg-white p-6! shadow-soft">
          <h4 className="font-display text-base! font-semibold text-ink mb-4!">
            Your Blocked Dates ({unavailableDates.length})
          </h4>
          {loadingAvailability ? (
            <p className="text-xs text-ink-muted">Loading...</p>
          ) : unavailableDates.length === 0 ? (
            <p className="text-xs text-ink-muted">No dates currently blocked.</p>
          ) : (
            <div className="space-y-2! max-h-80 overflow-y-auto pr-1!">
              {unavailableDates.map((item, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-xl border border-line/60 bg-cream/30 px-3.5! py-2.5! text-xs"
                >
                  <div>
                    <strong className="text-ink">{formatDate(item.date)}</strong>
                    {item.reason && <span className="ml-2! text-ink-muted">({item.reason})</span>}
                  </div>
                  <button
                    onClick={() => handleUnblockDate(item.date)}
                    className="text-xs font-semibold text-red-500 hover:text-red-700 cursor-pointer"
                  >
                    Unblock
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Confirmed Booked Dates */}
        <div className="rounded-3xl border border-line bg-white p-6! shadow-soft">
          <h4 className="font-display text-base! font-semibold text-ink mb-4!">
            Confirmed Booked Dates ({bookedDates.length})
          </h4>
          {loadingAvailability ? (
            <p className="text-xs text-ink-muted">Loading...</p>
          ) : bookedDates.length === 0 ? (
            <p className="text-xs text-ink-muted">No confirmed bookings yet.</p>
          ) : (
            <div className="space-y-2! max-h-80 overflow-y-auto pr-1!">
              {bookedDates.map((item: any, i: number) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-xl border border-green/30 bg-green/5 px-3.5! py-2.5! text-xs"
                >
                  <div>
                    <strong className="text-ink">{formatDate(item.eventDate)}</strong>
                    <span className="ml-2! text-green font-medium">
                      ({item.eventType} - {item.customerName})
                    </span>
                  </div>
                  <span className="rounded-full bg-green/10 px-2! py-0.5! text-[11px] font-semibold text-green">
                    Booked
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
