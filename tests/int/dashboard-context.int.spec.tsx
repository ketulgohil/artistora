// @vitest-environment jsdom
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DashboardProvider, useDashboard } from '@/app/(frontend)/dashboard/DashboardContext'

describe('DashboardContext', () => {
  it('provides user, artist, and serviceMap to children', () => {
    const mockUser = { id: 1, name: 'Test', email: 't@t.com', role: 'artist' }
    const mockArtist = {
      id: 1,
      slug: 'test',
      displayName: 'Test Artist',
      phone: '9999999999',
      whatsappNumber: '919999999999',
      email: 'artist@test.com',
      bio: 'Test bio',
      city: 'Ahmedabad',
      area: 'Satellite',
      yearsOfExperience: 5,
      startingPrice: 3000,
      verified: true,
      rating: 4.5,
      reviewCount: 10,
      styles: [],
      portfolioImages: [],
      profilePhoto: null,
    }
    const mockServiceMap = { 'mehndi-artists': 1 }

    function TestComponent() {
      const ctx = useDashboard()
      return <div data-testid="ctx">{JSON.stringify(ctx)}</div>
    }

    render(
      <DashboardProvider initialUser={mockUser} initialArtist={mockArtist} initialServiceMap={mockServiceMap}>
        <TestComponent />
      </DashboardProvider>
    )

    expect(screen.getByTestId('ctx').textContent).toContain('Test Artist')
  })
})