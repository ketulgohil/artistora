'use client'

import { useState, useEffect } from 'react'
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
import { AnalyticsTab } from './components/AnalyticsTab'
import type {
  UserData,
  ArtistData,
  BookingItem,
  LeadItem,
  ServiceMap,
  DashboardTab,
} from './types'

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

        <AnalyticsTab active={activeTab === 'analytics'} />
      </div>
    </section>
  )
}
