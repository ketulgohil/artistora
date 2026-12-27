'use client'

import { useState, useEffect, lazy, Suspense } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import { DashboardProvider, useDashboard } from './DashboardContext'
import { DashboardHeader } from './components/DashboardHeader'
import { KPIOverview } from './components/KPIOverview'
import { ProfileCompletionWidget } from './components/ProfileCompletionWidget'
import { DashboardTabs } from './components/DashboardTabs'
import { ProfileTab } from './components/ProfileTab'
import { BookingsTab } from './components/BookingsTab'
import { formatDate } from './utils'
import type {
  UserData,
  ArtistData,
  BookingItem,
  LeadItem,
  ServiceMap,
  DashboardTab,
} from './types'

const BarChart = lazy(() => import('recharts').then((m) => ({ default: m.BarChart })))
const Bar = lazy(() => import('recharts').then((m) => ({ default: m.Bar })))
const XAxis = lazy(() => import('recharts').then((m) => ({ default: m.XAxis })))
const YAxis = lazy(() => import('recharts').then((m) => ({ default: m.YAxis })))
const CartesianGrid = lazy(() => import('recharts').then((m) => ({ default: m.CartesianGrid })))
const Tooltip = lazy(() => import('recharts').then((m) => ({ default: m.Tooltip })))
const ResponsiveContainer = lazy(() =>
  import('recharts').then((m) => ({ default: m.ResponsiveContainer })),
)
const PieChart = lazy(() => import('recharts').then((m) => ({ default: m.PieChart })))
const Pie = lazy(() => import('recharts').then((m) => ({ default: m.Pie })))
const Cell = lazy(() => import('recharts').then((m) => ({ default: m.Cell })))
const FunnelChart = lazy(() => import('recharts').then((m) => ({ default: m.FunnelChart })))
const Funnel = lazy(() => import('recharts').then((m) => ({ default: m.Funnel })))
const LabelList = lazy(() => import('recharts').then((m) => ({ default: m.LabelList })))
const LineChart = lazy(() => import('recharts').then((m) => ({ default: m.LineChart })))
const Line = lazy(() => import('recharts').then((m) => ({ default: m.Line })))
const Area = lazy(() => import('recharts').then((m) => ({ default: m.Area })))
const AreaChart = lazy(() => import('recharts').then((m) => ({ default: m.AreaChart })))

function ChartFallback() {
  return (
    <div className="flex h-64! items-center justify-center text-sm text-ink-muted">
      Loading chart...
    </div>
  )
}

const CONTAINER = 'mx-auto max-w-5xl! px-3.5! sm:px-4! md:px-6!'
const SECTION = 'py-4! sm:py-8! md:py-14!'

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-4! flex items-center gap-3! text-[0.7rem] font-semibold tracking-[0.3em] uppercase text-brand">
      <span aria-hidden="true" className="h-px w-8 bg-brand/50" />
      {children}
    </p>
  )
}

export default function DashboardPage() {
  const router = useRouter()
  const [user, setUser] = useState<UserData | null>(null)
  const [artist, setArtist] = useState<ArtistData | null>(null)
  const [loading, setLoading] = useState(true)
  const [serviceMap, setServiceMap] = useState<ServiceMap>({})

  // Load user + artist profile
  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/auth/me', { credentials: 'include' })
        if (!res.ok) {
          router.push('/login')
          return
        }
        const data = await res.json()
        if (!data.user) {
          router.push('/login')
          return
        }
        setUser(data.user)

        if (data.user.role !== 'artist') {
          router.push('/')
          return
        }

        // Fetch services to build slug->ID map
        const svcRes = await fetch('/api/services?limit=100', { credentials: 'include' })
        const svcData = await svcRes.json()
        const map: ServiceMap = {}
        for (const svc of svcData.docs || []) {
          map[svc.slug] = svc.id
        }
        setServiceMap(map)

        // Fetch full artist profile
        const profileRes = await fetch('/api/dashboard/profile', { credentials: 'include' })
        const profileData = await profileRes.json()
        const a = profileData.artist
        if (a) {
          setArtist(a)
        }
      } catch {
        router.push('/login')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [router])

  if (loading) {
    return (
      <section className={SECTION}>
        <div className={CONTAINER}>
          <div className="flex items-center justify-center py-20!">
            <div className="animate-spin h-8! w-8! rounded-full border-2 border-brand border-t-transparent" />
          </div>
        </div>
      </section>
    )
  }

  if (!user) return null

  return (
    <DashboardProvider initialUser={user} initialArtist={artist} initialServiceMap={serviceMap}>
      <DashboardContent />
    </DashboardProvider>
  )
}

function DashboardContent() {
  const { user, artist } = useDashboard()
  const [activeTab, setActiveTab] = useState<DashboardTab>('profile')

  const [error, setError] = useState('')

  // Bookings state
  const [bookings, setBookings] = useState<BookingItem[]>([])
  const [loadingBookings, setLoadingBookings] = useState(false)

  // Leads & Quotes state
  const [leads, setLeads] = useState<LeadItem[]>([])
  const [loadingLeads, setLoadingLeads] = useState(false)
  const [quotingLead, setQuotingLead] = useState<LeadItem | null>(null)
  const [quoteForm, setQuoteForm] = useState({
    priceType: 'package',
    unitRate: '',
    units: '',
    amount: '',
    message: '',
    travelFee: '',
    estimatedHours: '',
    numberOfArtists: '1',
  })
  const [submittingQuote, setSubmittingQuote] = useState(false)

  // Availability state
  const [unavailableDates, setUnavailableDates] = useState<
    Array<{ date: string; reason?: string }>
  >([])
  const [bookedDates, setBookedDates] = useState<any[]>([])
  const [loadingAvailability, setLoadingAvailability] = useState(false)
  const [newBlockDate, setNewBlockDate] = useState('')
  const [newBlockReason, setNewBlockReason] = useState('')
  const [blockingDate, setBlockingDate] = useState(false)

  // Analytics state
  const [analytics, setAnalytics] = useState<any>(null)
  const [loadingAnalytics, setLoadingAnalytics] = useState(false)

  // Fetch Bookings
  const fetchBookings = async () => {
    setLoadingBookings(true)
    try {
      const res = await fetch('/api/dashboard/bookings', { credentials: 'include' })
      const data = await res.json()
      if (res.ok) {
        setBookings(data.bookings || [])
      }
    } catch (err) {
      console.error('Failed to load bookings', err)
    } finally {
      setLoadingBookings(false)
    }
  }

  // Fetch Leads
  const fetchLeads = async () => {
    setLoadingLeads(true)
    try {
      const res = await fetch('/api/dashboard/leads', { credentials: 'include' })
      const data = await res.json()
      if (res.ok) {
        setLeads(data.leads || [])
      }
    } catch (err) {
      console.error('Failed to load leads', err)
    } finally {
      setLoadingLeads(false)
    }
  }

  // Fetch Availability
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

  // Fetch Analytics
  const fetchAnalytics = async () => {
    setLoadingAnalytics(true)
    try {
      const res = await fetch('/api/dashboard/analytics', { credentials: 'include' })
      const data = await res.json()
      if (res.ok) {
        setAnalytics(data)
      }
    } catch (err) {
      console.error('Failed to load analytics', err)
    } finally {
      setLoadingAnalytics(false)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (activeTab === 'leads') fetchLeads()
    if (activeTab === 'availability') fetchAvailability()
    if (activeTab === 'analytics') fetchAnalytics()
  }, [activeTab])

  // Fetch bookings + leads on initial load for stats
  useEffect(() => {
    const initData = async () => {
      await fetchBookings()
      await fetchLeads()
    }
    void initData()
  }, [])

  // Handle Quote Submission
  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!quotingLead || !artist) return
    setSubmittingQuote(true)
    setError('')
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: quotingLead.id,
          priceType: quoteForm.priceType,
          amount: Number(quoteForm.amount),
          unitRate: quoteForm.unitRate ? Number(quoteForm.unitRate) : undefined,
          units: quoteForm.units ? Number(quoteForm.units) : undefined,
          message: quoteForm.message,
          travelFee: quoteForm.travelFee ? Number(quoteForm.travelFee) : 0,
          estimatedHours: quoteForm.estimatedHours ? Number(quoteForm.estimatedHours) : undefined,
          numberOfArtists: Number(quoteForm.numberOfArtists || 1),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to submit quote')

      setQuotingLead(null)
      setQuoteForm({
        priceType: 'package',
        unitRate: '',
        units: '',
        amount: '',
        message: '',
        travelFee: '',
        estimatedHours: '',
        numberOfArtists: '1',
      })
      await fetchLeads()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setSubmittingQuote(false)
    }
  }

  // Handle Block Date
  const handleBlockDate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newBlockDate) return
    setBlockingDate(true)
    setError('')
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
      setError(err.message)
    } finally {
      setBlockingDate(false)
    }
  }

  // Handle Unblock Date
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
      setError(err.message)
    }
  }

  if (!user) return null

  if (user.role === 'artist' && !artist) {
    return (
      <section className={SECTION}>
        <div className={CONTAINER}>
          <div className="mx-auto max-w-2xl! rounded-3xl border border-line bg-white p-8! text-center shadow-soft md:p-12!">
            <p className="mb-3! text-[0.7rem] font-semibold uppercase tracking-[0.3em] text-brand">
              Profile setup required
            </p>
            <h1 className="font-display text-2xl! font-semibold text-ink md:text-3xl!">
              Your artist profile is not available yet
            </h1>
            <p className="mx-auto mt-4! max-w-xl text-sm leading-7 text-ink-soft">
              Your account is signed in, but it is not linked to an artist profile. Please contact
              Artistora support so the profile can be linked safely.
            </p>
            <div className="mt-7! flex flex-wrap justify-center gap-3!">
              <Link href="/contact" className="btn-brand">
                Contact Support
              </Link>
              <Link href="/" className="btn-outline-brand">
                Back to Home
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (!artist) return null

  const pendingBookingsCount = bookings.filter(
    (b) => b.status === 'artist_pending' || b.status === 'requested',
  ).length

  return (
    <section className={SECTION}>
      <div className={CONTAINER}>
        <DashboardHeader user={user} artist={artist} />
        <KPIOverview bookings={bookings} leads={leads} />
        <ProfileCompletionWidget artist={artist} onEditProfile={() => setActiveTab('profile')} />
        <DashboardTabs
          activeTab={activeTab}
          onTabChange={setActiveTab}
          pendingBookingsCount={pendingBookingsCount}
        />

        {/* Global Error Notice */}
        {error && (
          <div className="mb-6! rounded-xl border border-red-200 bg-red-50 px-4! py-3! text-sm text-red-700 flex justify-between items-center">
            <span>{error}</span>
            <button
              onClick={() => setError('')}
              className="text-red-500 font-bold ml-4! cursor-pointer"
            >
              ×
            </button>
          </div>
        )}

        <BookingsTab
          active={activeTab === 'bookings'}
          bookings={bookings}
          loadingBookings={loadingBookings}
          fetchBookings={fetchBookings}
          onError={setError}
        />

        {/* TAB 2: MATCHED LEADS & QUOTES */}
        {activeTab === 'leads' && (
          <div className="space-y-6!">
            {loadingLeads ? (
              <div className="py-12! text-center text-ink-muted">Loading leads...</div>
            ) : leads.length === 0 ? (
              <div className="rounded-3xl border border-line bg-white p-8! text-center">
                <p className="text-ink-muted">
                  No leads matched to your profile yet. Make sure your services and service areas
                  are up to date!
                </p>
              </div>
            ) : (
              <div className="space-y-4!">
                {leads.map((lead) => (
                  <div
                    key={lead.id}
                    className="rounded-3xl border border-line bg-white p-6! shadow-soft"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4!">
                      <div>
                        <div className="flex items-center gap-2!">
                          <h3 className="font-display text-lg! font-semibold text-ink">
                            {lead.eventType}
                          </h3>
                          <span className="rounded-full bg-cream px-2.5! py-0.5! text-xs font-medium text-ink-muted">
                            Lead #{lead.id}
                          </span>
                        </div>
                        <p className="mt-1! text-xs text-ink-muted">
                          Date: <strong className="text-ink">{formatDate(lead.eventDate)}</strong> •
                          Location: <strong className="text-ink">{lead.eventLocation}</strong>
                        </p>
                      </div>

                      {lead.myQuote ? (
                        <div className="text-right">
                          <span className="inline-flex items-center gap-1! rounded-full bg-green/10 px-2.5! py-0.5! text-xs font-semibold text-green">
                            Quote Sent: ₹{lead.myQuote.amount.toLocaleString('en-IN')}
                          </span>
                          <p className="text-[11px] text-ink-muted mt-0.5! capitalize">
                            Status: {lead.myQuote.status}
                          </p>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setQuotingLead(lead)
                            setQuoteForm((prev) => ({
                              ...prev,
                              amount: artist.startingPrice?.toString() || '3000',
                            }))
                          }}
                          className="cursor-pointer rounded-full bg-gradient-to-r from-brand to-brand-dark px-5! py-2! text-xs font-semibold text-white shadow-soft transition hover:shadow-lift"
                        >
                          Submit Quote
                        </button>
                      )}
                    </div>

                    <div className="mt-3! grid gap-2! text-xs sm:grid-cols-3 bg-cream/40 p-3! rounded-2xl">
                      <div>
                        <span className="text-ink-muted">Guest Count: </span>
                        <strong className="text-ink">{lead.guestCount || 'Flexible'}</strong>
                      </div>
                      <div>
                        <span className="text-ink-muted">Budget Range: </span>
                        <strong className="text-ink">{lead.budgetRange || 'Open'}</strong>
                      </div>
                      <div>
                        <span className="text-ink-muted">Preferred Style: </span>
                        <strong className="text-ink">{lead.designStyle || 'Any'}</strong>
                      </div>
                    </div>

                    {lead.additionalNotes && (
                      <p className="mt-2.5! text-xs text-ink-soft">
                        Notes: &quot;{lead.additionalNotes}&quot;
                      </p>
                    )}

                    {lead.referenceImages && lead.referenceImages.length > 0 && (
                      <div className="mt-3!">
                        <p className="mb-2! text-xs font-medium text-ink-muted">
                          Reference Design Images:
                        </p>
                        <div className="flex flex-wrap gap-2!">
                          {lead.referenceImages.map((ref: any, i: number) => (
                            <a
                              key={i}
                              href={`/api/media/file/${ref.image?.filename || ref.image}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="block h-16! w-16! overflow-hidden rounded-lg border border-line hover:border-brand transition-colors"
                            >
                              <Image
                                src={`/api/media/file/${ref.image?.filename || ref.image}`}
                                alt={`Reference ${i + 1}`}
                                width={64}
                                height={64}
                                className="h-full w-full object-cover"
                                sizes="64px"
                              />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Quote Submission Modal */}
            {quotingLead && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-xs p-4!">
                <div className="w-full max-w-lg rounded-3xl border border-line bg-white p-6! shadow-lift md:p-8!">
                  <div className="flex items-center justify-between border-b border-line pb-3!">
                    <h3 className="font-display text-lg! font-semibold text-ink">
                      Submit Quote for Lead #{quotingLead.id}
                    </h3>
                    <button
                      onClick={() => setQuotingLead(null)}
                      className="cursor-pointer text-xl text-ink-muted hover:text-ink"
                    >
                      ×
                    </button>
                  </div>

                  <form onSubmit={handleQuoteSubmit} className="mt-4! space-y-4!">
                    <div className="grid gap-4! sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-ink-soft mb-1!">
                          Pricing Model *
                        </label>
                        <select
                          value={quoteForm.priceType}
                          onChange={(e) =>
                            setQuoteForm({ ...quoteForm, priceType: e.target.value })
                          }
                          className="w-full rounded-xl border border-line bg-cream/50 px-3! py-2! text-xs text-ink outline-none focus:border-brand"
                        >
                          <option value="package">Package / Fixed Rate</option>
                          <option value="hourly">Hourly Rate</option>
                          <option value="per_person">Per Person / Guest</option>
                          <option value="custom_quote">Custom Quote</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-ink-soft mb-1!">
                          Total Quote Amount (₹) *
                        </label>
                        <input
                          type="number"
                          required
                          min="0"
                          value={quoteForm.amount}
                          onChange={(e) => setQuoteForm({ ...quoteForm, amount: e.target.value })}
                          placeholder="e.g. 5000"
                          className="w-full rounded-xl border border-line bg-cream/50 px-3! py-2! text-xs text-ink outline-none focus:border-brand"
                        />
                      </div>
                    </div>

                    {(quoteForm.priceType === 'hourly' || quoteForm.priceType === 'per_person') && (
                      <div className="grid gap-4! sm:grid-cols-2 bg-cream/40 p-3! rounded-xl">
                        <div>
                          <label className="block text-xs font-medium text-ink-soft mb-1!">
                            {quoteForm.priceType === 'hourly'
                              ? 'Rate per Hour (₹)'
                              : 'Rate per Person (₹)'}
                          </label>
                          <input
                            type="number"
                            value={quoteForm.unitRate}
                            onChange={(e) =>
                              setQuoteForm({ ...quoteForm, unitRate: e.target.value })
                            }
                            placeholder="e.g. 500"
                            className="w-full rounded-xl border border-line bg-white px-3! py-2! text-xs text-ink outline-none focus:border-brand"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-ink-soft mb-1!">
                            {quoteForm.priceType === 'hourly' ? 'Estimated Hours' : 'Guest Count'}
                          </label>
                          <input
                            type="number"
                            value={quoteForm.units}
                            onChange={(e) => setQuoteForm({ ...quoteForm, units: e.target.value })}
                            placeholder="e.g. 5"
                            className="w-full rounded-xl border border-line bg-white px-3! py-2! text-xs text-ink outline-none focus:border-brand"
                          />
                        </div>
                      </div>
                    )}

                    <div className="grid gap-4! sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-ink-soft mb-1!">
                          Travel Fee (₹)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={quoteForm.travelFee}
                          onChange={(e) =>
                            setQuoteForm({ ...quoteForm, travelFee: e.target.value })
                          }
                          placeholder="e.g. 300"
                          className="w-full rounded-xl border border-line bg-cream/50 px-3! py-2! text-xs text-ink outline-none focus:border-brand"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-ink-soft mb-1!">
                          Artists Required
                        </label>
                        <input
                          type="number"
                          min="1"
                          value={quoteForm.numberOfArtists}
                          onChange={(e) =>
                            setQuoteForm({ ...quoteForm, numberOfArtists: e.target.value })
                          }
                          className="w-full rounded-xl border border-line bg-cream/50 px-3! py-2! text-xs text-ink outline-none focus:border-brand"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-ink-soft mb-1!">
                        Message to Customer
                      </label>
                      <textarea
                        rows={2}
                        value={quoteForm.message}
                        onChange={(e) => setQuoteForm({ ...quoteForm, message: e.target.value })}
                        placeholder="Detail what is included (e.g. Travel to venue, materials, setup time, consultation)..."
                        className="w-full rounded-xl border border-line bg-cream/50 px-3! py-2! text-xs text-ink outline-none focus:border-brand resize-none"
                      />
                    </div>

                    <div className="flex justify-end gap-3! pt-2!">
                      <button
                        type="button"
                        onClick={() => setQuotingLead(null)}
                        className="rounded-full border border-line px-4! py-2! text-xs font-medium text-ink-soft cursor-pointer hover:bg-cream"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={submittingQuote}
                        className="rounded-full bg-gradient-to-r from-brand to-brand-dark px-6! py-2! text-xs font-semibold text-white shadow-soft cursor-pointer hover:shadow-lift disabled:opacity-50"
                      >
                        {submittingQuote ? 'Sending Quote...' : 'Send Quote'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: AVAILABILITY CALENDAR */}
        {activeTab === 'availability' && (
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
                  <label className="block text-xs font-medium text-ink-soft mb-1!">
                    Select Date *
                  </label>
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
                          {item.reason && (
                            <span className="ml-2! text-ink-muted">({item.reason})</span>
                          )}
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
        )}

        <ProfileTab active={activeTab === 'profile'} onError={setError} />

        {/* TAB 5: ANALYTICS */}
        {activeTab === 'analytics' && (
          <div className="space-y-8!">
            {loadingAnalytics ? (
              <div className="flex items-center justify-center py-20!">
                <div className="h-8! w-8! animate-spin rounded-full border-2 border-brand border-t-transparent" />
              </div>
            ) : analytics ? (
              <Suspense fallback={<ChartFallback />}>
                <>
                  {/* KPI Cards */}
                  <div className="grid grid-cols-2 gap-4! md:grid-cols-4">
                    {[
                      {
                        label: 'Total Earnings',
                        value: `₹${(analytics.stats.totalEarnings || 0).toLocaleString('en-IN')}`,
                        color: 'text-green',
                        bg: 'bg-green/5',
                      },
                      {
                        label: 'Profile Views',
                        value: analytics.stats.profileViews || 0,
                        color: 'text-brand',
                        bg: 'bg-brand/5',
                      },
                      {
                        label: 'Conversion Rate',
                        value: `${analytics.stats.conversionRate || 0}%`,
                        color: 'text-amber-600',
                        bg: 'bg-amber-50',
                      },
                      {
                        label: 'Avg Response',
                        value: `${analytics.stats.avgResponseHours || 0}h`,
                        color: 'text-ink',
                        bg: 'bg-cream',
                      },
                    ].map((stat) => (
                      <div
                        key={stat.label}
                        className={`rounded-2xl border border-line ${stat.bg} p-4!`}
                      >
                        <p className="text-xs font-medium text-ink-muted">{stat.label}</p>
                        <p className={`mt-1! text-2xl! font-display font-semibold ${stat.color}`}>
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Revenue Trend */}
                  <div className="rounded-2xl border border-line bg-white p-6!">
                    <h3 className="mb-4! text-sm font-semibold text-ink">
                      Revenue Trend (6 Months)
                    </h3>
                    <div className="h-72!">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={analytics.revenueByMonth}>
                          <defs>
                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#ec6783" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#ec6783" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1d9dc" />
                          <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#7e8aa3' }} />
                          <YAxis
                            tick={{ fontSize: 12, fill: '#7e8aa3' }}
                            tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`}
                          />
                          <Tooltip
                            contentStyle={{
                              borderRadius: 12,
                              border: '1px solid #f1d9dc',
                              fontSize: 13,
                            }}
                            formatter={(value) => [
                              `₹${Number(value).toLocaleString('en-IN')}`,
                              'Revenue',
                            ]}
                          />
                          <Area
                            type="monotone"
                            dataKey="revenue"
                            stroke="#ec6783"
                            strokeWidth={2}
                            fill="url(#colorRevenue)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="grid gap-6! md:grid-cols-2">
                    {/* Bookings by Status */}
                    <div className="rounded-2xl border border-line bg-white p-6!">
                      <h3 className="mb-4! text-sm font-semibold text-ink">Bookings by Status</h3>
                      <div className="h-64!">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart
                            data={Object.entries(analytics.bookingsByStatus)
                              .map(([key, val]) => ({
                                name: key
                                  .replace(/_/g, ' ')
                                  .replace(/\b\w/g, (c: string) => c.toUpperCase()),
                                count: val as number,
                              }))
                              .filter((d) => d.count > 0)}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke="#f1d9dc" />
                            <XAxis
                              dataKey="name"
                              tick={{ fontSize: 10, fill: '#7e8aa3' }}
                              angle={-20}
                              textAnchor="end"
                              height={60}
                            />
                            <YAxis tick={{ fontSize: 12, fill: '#7e8aa3' }} allowDecimals={false} />
                            <Tooltip
                              contentStyle={{
                                borderRadius: 12,
                                border: '1px solid #f1d9dc',
                                fontSize: 13,
                              }}
                            />
                            <Bar dataKey="count" fill="#ec6783" radius={[6, 6, 0, 0]} />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Event Types */}
                    <div className="rounded-2xl border border-line bg-white p-6!">
                      <h3 className="mb-4! text-sm font-semibold text-ink">Event Types</h3>
                      <div className="h-64!">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={analytics.eventTypes}
                              cx="50%"
                              cy="50%"
                              innerRadius={50}
                              outerRadius={90}
                              paddingAngle={3}
                              dataKey="value"
                              nameKey="name"
                            >
                              {analytics.eventTypes.map((_: any, i: number) => (
                                <Cell
                                  key={i}
                                  fill={
                                    [
                                      '#ec6783',
                                      '#d14a68',
                                      '#04224B',
                                      '#f6a6b8',
                                      '#c77e90',
                                      '#17856b',
                                      '#7e8aa3',
                                    ][i % 7]
                                  }
                                />
                              ))}
                            </Pie>
                            <Tooltip
                              contentStyle={{
                                borderRadius: 12,
                                border: '1px solid #f1d9dc',
                                fontSize: 13,
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                      <div className="mt-2! flex flex-wrap gap-3!">
                        {analytics.eventTypes.slice(0, 5).map((et: any, i: number) => (
                          <span
                            key={et.name}
                            className="flex items-center gap-1.5! text-xs text-ink-muted"
                          >
                            <span
                              className="inline-block h-2.5! w-2.5! rounded-full"
                              style={{
                                backgroundColor: [
                                  '#ec6783',
                                  '#d14a68',
                                  '#04224B',
                                  '#f6a6b8',
                                  '#c77e90',
                                ][i % 5],
                              }}
                            />
                            {et.name} ({et.value})
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-6! md:grid-cols-2">
                    {/* Conversion Funnel */}
                    <div className="rounded-2xl border border-line bg-white p-6!">
                      <h3 className="mb-4! text-sm font-semibold text-ink">Conversion Funnel</h3>
                      <div className="space-y-3!">
                        {[
                          { label: 'Leads Received', value: analytics.funnel.leads, pct: 100 },
                          {
                            label: 'Quotes Sent',
                            value: analytics.funnel.quotes,
                            pct:
                              analytics.funnel.leads > 0
                                ? Math.round(
                                    (analytics.funnel.quotes / analytics.funnel.leads) * 100,
                                  )
                                : 0,
                          },
                          {
                            label: 'Quotes Accepted',
                            value: analytics.funnel.accepted,
                            pct:
                              analytics.funnel.leads > 0
                                ? Math.round(
                                    (analytics.funnel.accepted / analytics.funnel.leads) * 100,
                                  )
                                : 0,
                          },
                          {
                            label: 'Bookings Completed',
                            value: analytics.funnel.bookings,
                            pct:
                              analytics.funnel.leads > 0
                                ? Math.round(
                                    (analytics.funnel.bookings / analytics.funnel.leads) * 100,
                                  )
                                : 0,
                          },
                        ].map((step, i) => (
                          <div key={step.label}>
                            <div className="mb-1! flex items-center justify-between text-sm">
                              <span className="text-ink-soft">{step.label}</span>
                              <span className="font-semibold text-ink">{step.value}</span>
                            </div>
                            <div className="h-3! overflow-hidden rounded-full bg-cream">
                              <div
                                className="h-full! rounded-full transition-all duration-500"
                                style={{
                                  width: `${step.pct}%`,
                                  backgroundColor: ['#ec6783', '#d14a68', '#04224B', '#17856b'][i],
                                }}
                              />
                            </div>
                            <p className="mt-0.5! text-right text-xs text-ink-muted">{step.pct}%</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Rating Distribution */}
                    <div className="rounded-2xl border border-line bg-white p-6!">
                      <h3 className="mb-4! text-sm font-semibold text-ink">Rating Distribution</h3>
                      <div className="space-y-2.5!">
                        {[5, 4, 3, 2, 1].map((star) => {
                          const count = analytics.ratingDistribution[star - 1] || 0
                          const total = analytics.ratingDistribution.reduce(
                            (a: number, b: number) => a + b,
                            0,
                          )
                          const pct = total > 0 ? Math.round((count / total) * 100) : 0
                          return (
                            <div key={star} className="flex items-center gap-3!">
                              <span className="w-8! text-right text-sm text-ink-muted">
                                {star}★
                              </span>
                              <div className="h-3! flex-1 overflow-hidden rounded-full bg-cream">
                                <div
                                  className="h-full! rounded-full bg-amber-400 transition-all duration-500"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <span className="w-8! text-sm text-ink-muted">{count}</span>
                            </div>
                          )
                        })}
                      </div>
                      <div className="mt-4! border-t border-line pt-4! text-center">
                        <p className="text-3xl! font-display font-semibold text-ink">
                          {analytics.stats.rating || '—'}
                        </p>
                        <p className="text-xs text-ink-muted">
                          {analytics.stats.reviewCount || 0} reviews
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Quote Performance */}
                  <div className="rounded-2xl border border-line bg-white p-6!">
                    <h3 className="mb-4! text-sm font-semibold text-ink">Quote Performance</h3>
                    <div className="grid grid-cols-3 gap-4! text-center">
                      <div>
                        <p className="text-3xl! font-display font-semibold text-brand">
                          {analytics.stats.totalQuotes}
                        </p>
                        <p className="text-xs text-ink-muted">Quotes Sent</p>
                      </div>
                      <div>
                        <p className="text-3xl! font-display font-semibold text-green">
                          {analytics.stats.acceptedQuotes}
                        </p>
                        <p className="text-xs text-ink-muted">Accepted</p>
                      </div>
                      <div>
                        <p className="text-3xl! font-display font-semibold text-ink">
                          {analytics.stats.conversionRate || 0}%
                        </p>
                        <p className="text-xs text-ink-muted">Win Rate</p>
                      </div>
                    </div>
                  </div>
                </>
              </Suspense>
            ) : (
              <div className="rounded-2xl border border-line bg-white p-12! text-center">
                <p className="text-ink-muted">
                  No analytics data yet. Complete bookings to see your performance insights.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
