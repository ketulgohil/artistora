// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DashboardProvider } from '@/app/(frontend)/dashboard/DashboardContext'
import { ProfileTab } from '@/app/(frontend)/dashboard/components/ProfileTab'
import type { ArtistData, ServiceMap, UserData } from '@/app/(frontend)/dashboard/types'

const user: UserData = {
  id: 1,
  name: 'Test Artist',
  email: 'artist@test.com',
  role: 'artist',
}

const artist: ArtistData = {
  id: 1,
  slug: 'test-artist',
  displayName: 'Priya Mehndi',
  phone: '9876543210',
  whatsappNumber: '',
  email: 'artist@test.com',
  bio: '',
  city: 'Ahmedabad',
  area: '',
  yearsOfExperience: 0,
  priceType: 'package',
  startingPrice: 0,
  verified: false,
  rating: 0,
  reviewCount: 0,
  styles: [],
  portfolioImages: [],
  profilePhoto: null,
  services: [],
}

const serviceMap: ServiceMap = { 'mehndi-artists': 1 }

describe('ProfileTab', () => {
  it('prefills the display name from context and renders nothing while inactive', () => {
    const { rerender } = render(
      <DashboardProvider initialUser={user} initialArtist={artist} initialServiceMap={serviceMap}>
        <ProfileTab active={true} onError={() => {}} />
      </DashboardProvider>,
    )

    expect(screen.getByDisplayValue('Priya Mehndi')).toBeInTheDocument()

    rerender(
      <DashboardProvider initialUser={user} initialArtist={artist} initialServiceMap={serviceMap}>
        <ProfileTab active={false} onError={() => {}} />
      </DashboardProvider>,
    )

    expect(screen.queryByDisplayValue('Priya Mehndi')).not.toBeInTheDocument()
  })
})
