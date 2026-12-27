'use client'

import { useEffect, useState } from 'react'
import type { BookingItem } from '../types'
import { formatDate } from '../utils'

export function BookingsTab({
  active,
  bookings,
  loadingBookings,
  fetchBookings,
  onError,
}: {
  active: boolean
  bookings: BookingItem[]
  loadingBookings: boolean
  fetchBookings: () => Promise<void>
  onError: (message: string) => void
}) {
  const [bookingFilter, setBookingFilter] = useState<'all' | 'pending' | 'confirmed'>('pending')
  const [declineBookingId, setDeclineBookingId] = useState<number | null>(null)
  const [declineReason, setDeclineReason] = useState('')
  const [cancelBookingId, setCancelBookingId] = useState<number | null>(null)
  const [cancelReason, setCancelReason] = useState('')
  const [actionLoading, setActionLoading] = useState(false)

  useEffect(() => {
    if (active) fetchBookings()
  }, [active])

  const handleBookingAction = async (id: number, action: string, reason?: string) => {
    setActionLoading(true)
    onError('')
    try {
      const body: any = { action }
      if (action === 'decline') body.declineReason = reason
      if (action === 'cancel') {
        body.cancellationReason = reason
        body.cancelledBy = 'artist'
      }

      const res = await fetch(`/api/bookings/${id}/action`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Action failed')

      setDeclineBookingId(null)
      setDeclineReason('')
      setCancelBookingId(null)
      setCancelReason('')
      await fetchBookings()
    } catch (err: any) {
      onError(err.message)
    } finally {
      setActionLoading(false)
    }
  }

  if (!active) return null

  const filteredBookings = bookings.filter((b) => {
    if (bookingFilter === 'pending')
      return b.status === 'artist_pending' || b.status === 'requested'
    if (bookingFilter === 'confirmed') return b.status === 'confirmed' || b.status === 'in_progress'
    return true
  })

  return (
    <div className="space-y-6!">
      {/* Filter buttons */}
      <div className="flex gap-2!">
        <button
          onClick={() => setBookingFilter('pending')}
          className={`rounded-full px-4! py-1.5! text-xs font-semibold cursor-pointer transition-colors ${
            bookingFilter === 'pending'
              ? 'bg-ink text-white'
              : 'bg-white text-ink-muted border border-line'
          }`}
        >
          Pending Requests (
          {
            bookings.filter((b) => b.status === 'artist_pending' || b.status === 'requested').length
          }
          )
        </button>
        <button
          onClick={() => setBookingFilter('confirmed')}
          className={`rounded-full px-4! py-1.5! text-xs font-semibold cursor-pointer transition-colors ${
            bookingFilter === 'confirmed'
              ? 'bg-ink text-white'
              : 'bg-white text-ink-muted border border-line'
          }`}
        >
          Confirmed / Active (
          {bookings.filter((b) => b.status === 'confirmed' || b.status === 'in_progress').length})
        </button>
        <button
          onClick={() => setBookingFilter('all')}
          className={`rounded-full px-4! py-1.5! text-xs font-semibold cursor-pointer transition-colors ${
            bookingFilter === 'all'
              ? 'bg-ink text-white'
              : 'bg-white text-ink-muted border border-line'
          }`}
        >
          All Bookings ({bookings.length})
        </button>
      </div>

      {loadingBookings ? (
        <div className="py-12! text-center text-ink-muted">Loading bookings...</div>
      ) : filteredBookings.length === 0 ? (
        <div className="rounded-3xl border border-line bg-white p-8! text-center">
          <p className="text-ink-muted">No bookings in this category.</p>
        </div>
      ) : (
        <div className="space-y-4!">
          {filteredBookings.map((b) => {
            const isPending = b.status === 'artist_pending' || b.status === 'requested'
            const isConfirmed = b.status === 'confirmed'
            const isInProgress = b.status === 'in_progress'
            const isDeclined = b.status === 'declined'
            const isCompleted = b.status === 'completed'

            return (
              <div
                key={b.id}
                className={`rounded-3xl border bg-white p-6! shadow-soft transition-all ${
                  isPending
                    ? 'border-brand/40 ring-2 ring-brand/10'
                    : isConfirmed
                      ? 'border-green/40'
                      : 'border-line'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4!">
                  <div>
                    <div className="flex items-center gap-3!">
                      <h3 className="font-display text-lg! font-semibold text-ink">{b.name}</h3>
                      <span
                        className={`rounded-full px-2.5! py-0.5! text-xs font-semibold capitalize ${
                          isPending
                            ? 'bg-brand/10 text-brand'
                            : isConfirmed
                              ? 'bg-green/10 text-green'
                              : isInProgress
                                ? 'bg-blue-100 text-blue-800'
                                : isCompleted
                                  ? 'bg-gray-100 text-gray-700'
                                  : 'bg-red-50 text-red-600'
                        }`}
                      >
                        {b.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="mt-1! text-xs text-ink-muted">
                      Event Date: <strong className="text-ink">{formatDate(b.eventDate)}</strong> •{' '}
                      {b.eventType} • {b.location}
                    </p>
                  </div>

                  {/* WhatsApp / Phone CTA for Confirmed */}
                  {(isConfirmed || isInProgress) && b.phone && (
                    <div className="flex items-center gap-2!">
                      <a
                        href={`https://wa.me/91${b.phone.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5! rounded-full bg-[#25d366] px-4! py-1.5! text-xs font-semibold text-white shadow-soft transition hover:opacity-90"
                      >
                        WhatsApp Customer
                      </a>
                      <a
                        href={`tel:${b.phone}`}
                        className="rounded-full border border-line px-3! py-1.5! text-xs font-medium text-ink hover:bg-cream"
                      >
                        Call
                      </a>
                    </div>
                  )}
                </div>

                {/* Details */}
                <div className="mt-4! grid gap-2! text-xs sm:grid-cols-3 bg-cream/40 p-3! rounded-2xl">
                  <div>
                    <span className="text-ink-muted">Guests: </span>
                    <strong className="text-ink">{b.guestCount || 'Not specified'}</strong>
                  </div>
                  <div>
                    <span className="text-ink-muted">Design Style: </span>
                    <strong className="text-ink">{b.designStyle || 'Artist Choice'}</strong>
                  </div>
                  {b.quote?.amount && (
                    <div>
                      <span className="text-ink-muted">Quote Amount: </span>
                      <strong className="text-brand">
                        ₹{b.quote.amount.toLocaleString('en-IN')}
                      </strong>
                    </div>
                  )}
                </div>

                {b.message && (
                  <p className="mt-3! text-xs text-ink-soft bg-white border border-line/60 p-2.5! rounded-xl">
                    &quot;{b.message}&quot;
                  </p>
                )}

                {/* Decline Reason if declined */}
                {isDeclined && b.declineReason && (
                  <p className="mt-2! text-xs text-red-600 bg-red-50 p-2! rounded-xl">
                    Decline Reason: {b.declineReason}
                  </p>
                )}

                {/* Actions for Pending Booking Requests */}
                {isPending && (
                  <div className="mt-5! flex flex-wrap items-center gap-3! border-t border-line pt-4!">
                    <button
                      onClick={() => handleBookingAction(b.id, 'accept')}
                      disabled={actionLoading}
                      className="cursor-pointer rounded-full bg-green px-5! py-2! text-xs font-semibold text-white shadow-soft transition hover:bg-green/90 disabled:opacity-50"
                    >
                      Accept Booking
                    </button>

                    {declineBookingId === b.id ? (
                      <div className="flex flex-1 items-center gap-2!">
                        <input
                          type="text"
                          value={declineReason}
                          onChange={(e) => setDeclineReason(e.target.value)}
                          placeholder="State reason (e.g. Schedule conflict, out of area)"
                          className="w-full rounded-xl border border-line bg-cream/50 px-3! py-1.5! text-xs outline-none focus:border-brand"
                        />
                        <button
                          onClick={() => handleBookingAction(b.id, 'decline', declineReason)}
                          disabled={actionLoading || !declineReason.trim()}
                          className="cursor-pointer whitespace-nowrap rounded-full bg-red-600 px-4! py-1.5! text-xs font-semibold text-white disabled:opacity-50"
                        >
                          Confirm Decline
                        </button>
                        <button
                          onClick={() => {
                            setDeclineBookingId(null)
                            setDeclineReason('')
                          }}
                          className="cursor-pointer text-xs text-ink-muted hover:text-ink"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setDeclineBookingId(b.id)
                          setDeclineReason('')
                        }}
                        disabled={actionLoading}
                        className="cursor-pointer rounded-full border border-line px-4! py-2! text-xs font-medium text-ink-muted hover:border-red-300 hover:text-red-600"
                      >
                        Decline Request
                      </button>
                    )}
                  </div>
                )}

                {/* Actions for Confirmed Bookings */}
                {isConfirmed && (
                  <div className="mt-5! flex items-center gap-3! border-t border-line pt-4!">
                    <button
                      onClick={() => handleBookingAction(b.id, 'in_progress')}
                      disabled={actionLoading}
                      className="cursor-pointer rounded-full border border-brand bg-white px-4! py-1.5! text-xs font-semibold text-brand transition hover:bg-brand/10"
                    >
                      Mark In Progress
                    </button>
                    <button
                      onClick={() => handleBookingAction(b.id, 'complete')}
                      disabled={actionLoading}
                      className="cursor-pointer rounded-full bg-ink px-4! py-1.5! text-xs font-semibold text-white transition hover:bg-coal"
                    >
                      Mark Completed
                    </button>

                    {cancelBookingId === b.id ? (
                      <div className="flex flex-1 items-center gap-2!">
                        <input
                          type="text"
                          value={cancelReason}
                          onChange={(e) => setCancelReason(e.target.value)}
                          placeholder="Reason for cancellation"
                          className="w-full rounded-xl border border-line bg-cream/50 px-3! py-1.5! text-xs outline-none focus:border-brand"
                        />
                        <button
                          onClick={() => handleBookingAction(b.id, 'cancel', cancelReason)}
                          disabled={actionLoading || !cancelReason.trim()}
                          className="cursor-pointer whitespace-nowrap rounded-full bg-red-600 px-4! py-1.5! text-xs font-semibold text-white disabled:opacity-50"
                        >
                          Confirm Cancel
                        </button>
                        <button
                          onClick={() => {
                            setCancelBookingId(null)
                            setCancelReason('')
                          }}
                          className="cursor-pointer text-xs text-ink-muted hover:text-ink"
                        >
                          Back
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setCancelBookingId(b.id)
                          setCancelReason('')
                        }}
                        disabled={actionLoading}
                        className="cursor-pointer rounded-full border border-line px-4! py-1.5! text-xs font-medium text-red-500 hover:border-red-300 hover:bg-red-50"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                )}

                {/* Actions for In Progress */}
                {isInProgress && (
                  <div className="mt-5! flex items-center gap-3! border-t border-line pt-4!">
                    <button
                      onClick={() => handleBookingAction(b.id, 'complete')}
                      disabled={actionLoading}
                      className="cursor-pointer rounded-full bg-green px-4! py-1.5! text-xs font-semibold text-white transition hover:bg-green/90"
                    >
                      Mark Job Completed
                    </button>

                    {cancelBookingId === b.id ? (
                      <div className="flex flex-1 items-center gap-2!">
                        <input
                          type="text"
                          value={cancelReason}
                          onChange={(e) => setCancelReason(e.target.value)}
                          placeholder="Reason for cancellation"
                          className="w-full rounded-xl border border-line bg-cream/50 px-3! py-1.5! text-xs outline-none focus:border-brand"
                        />
                        <button
                          onClick={() => handleBookingAction(b.id, 'cancel', cancelReason)}
                          disabled={actionLoading || !cancelReason.trim()}
                          className="cursor-pointer whitespace-nowrap rounded-full bg-red-600 px-4! py-1.5! text-xs font-semibold text-white disabled:opacity-50"
                        >
                          Confirm Cancel
                        </button>
                        <button
                          onClick={() => {
                            setCancelBookingId(null)
                            setCancelReason('')
                          }}
                          className="cursor-pointer text-xs text-ink-muted hover:text-ink"
                        >
                          Back
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          setCancelBookingId(b.id)
                          setCancelReason('')
                        }}
                        disabled={actionLoading}
                        className="cursor-pointer rounded-full border border-line px-4! py-1.5! text-xs font-medium text-red-500 hover:border-red-300 hover:bg-red-50"
                      >
                        Cancel Booking
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
