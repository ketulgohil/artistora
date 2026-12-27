// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { DashboardTabs } from '@/app/(frontend)/dashboard/components/DashboardTabs'
import { KPIOverview } from '@/app/(frontend)/dashboard/components/KPIOverview'
import { ProfileCompletionWidget } from '@/app/(frontend)/dashboard/components/ProfileCompletionWidget'
import type { ArtistData, BookingItem, LeadItem } from '@/app/(frontend)/dashboard/types'

const baseArtist: ArtistData = {
  id: 1,
  slug: 'test-artist',
  displayName: '',
  phone: '',
  whatsappNumber: '',
  email: '',
  bio: '',
  city: '',
  area: '',
  yearsOfExperience: 0,
  startingPrice: 0,
  verified: false,
  rating: 0,
  reviewCount: 0,
  styles: [],
  portfolioImages: [],
  profilePhoto: null,
}

function makeBooking(id: number, status: string): BookingItem {
  return {
    id,
    name: `Customer ${id}`,
    phone: '9999999999',
    eventType: 'Wedding',
    eventDate: '2026-12-31',
    location: 'Ahmedabad',
    status,
    createdAt: '2026-12-01',
  }
}

function makeLead(id: number, hasQuote: boolean): LeadItem {
  return {
    id,
    customerName: `Lead ${id}`,
    eventType: 'Wedding',
    eventDate: '2026-12-31',
    eventLocation: 'Ahmedabad',
    status: 'new',
    createdAt: '2026-12-01',
    myQuote: hasQuote
      ? { id: 10, amount: 5000, priceType: 'package', status: 'sent', createdAt: '2026-12-01' }
      : null,
  }
}

describe('DashboardTabs', () => {
  it('renders all five tabs, shows the pending badge, and reports tab changes', () => {
    const onTabChange = vi.fn()
    render(
      <DashboardTabs activeTab="bookings" onTabChange={onTabChange} pendingBookingsCount={2} />,
    )

    expect(screen.getByRole('button', { name: 'Profile' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Leads & Quotes/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Bookings/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Calendar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Analytics' })).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Bookings/ })).toHaveClass('bg-brand')

    fireEvent.click(screen.getByRole('button', { name: 'Profile' }))
    expect(onTabChange).toHaveBeenCalledWith('profile')
  })
})

describe('KPIOverview', () => {
  it('shows pending requests, active bookings, new leads, and completed counts', () => {
    const bookings = [
      makeBooking(1, 'artist_pending'),
      makeBooking(2, 'confirmed'),
      makeBooking(3, 'in_progress'),
      makeBooking(4, 'completed'),
      makeBooking(5, 'completed'),
      makeBooking(6, 'completed'),
      makeBooking(7, 'completed'),
    ]
    const leads = [makeLead(1, false), makeLead(2, false), makeLead(3, false), makeLead(4, true)]

    render(<KPIOverview bookings={bookings} leads={leads} />)

    expect(screen.getByText('Pending Requests')).toBeInTheDocument()
    expect(screen.getByText('Active Bookings')).toBeInTheDocument()
    expect(screen.getByText('New Leads')).toBeInTheDocument()
    expect(screen.getByText('Completed')).toBeInTheDocument()
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('4')).toBeInTheDocument()
  })
})

describe('ProfileCompletionWidget', () => {
  it('invokes edit callback and reveals the checklist when toggled', () => {
    const onEditProfile = vi.fn()
    render(<ProfileCompletionWidget artist={baseArtist} onEditProfile={onEditProfile} />)

    expect(screen.getByText('Profile Completion')).toBeInTheDocument()
    expect(screen.queryByText('Profile photo')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Edit Profile' }))
    expect(onEditProfile).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: /Checklist/ }))
    expect(screen.getByText('Profile photo')).toBeInTheDocument()
  })
})
