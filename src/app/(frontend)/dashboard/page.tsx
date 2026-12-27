'use client'

import { useState, useEffect, lazy, Suspense } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { DashboardProvider, useDashboard } from './DashboardContext'
import { DashboardHeader } from './components/DashboardHeader'
import { KPIOverview } from './components/KPIOverview'
import { ProfileCompletionWidget } from './components/ProfileCompletionWidget'
import { DashboardTabs } from './components/DashboardTabs'
import { ProfileTab } from './components/ProfileTab'
import { BookingsTab } from './components/BookingsTab'
import { LeadsTab } from './components/LeadsTab'
import { AvailabilityTab } from './components/AvailabilityTab'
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

        <LeadsTab
          active={activeTab === 'leads'}
          artist={artist}
          leads={leads}
          loadingLeads={loadingLeads}
          fetchLeads={fetchLeads}
          onError={setError}
        />

        <AvailabilityTab active={activeTab === 'availability'} onError={setError} />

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
