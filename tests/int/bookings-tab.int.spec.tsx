// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { BookingsTab } from '@/app/(frontend)/dashboard/components/BookingsTab'
import type { BookingItem } from '@/app/(frontend)/dashboard/types'

function makeBooking(id: number, name: string, status: string): BookingItem {
  return {
    id,
    name,
    phone: '9999999999',
    eventType: 'Wedding',
    eventDate: '2026-12-31',
    location: 'Ahmedabad',
    status,
    createdAt: '2026-12-01',
  }
}

describe('BookingsTab', () => {
  it('defaults to the pending filter and switches to all bookings', () => {
    const fetchBookings = vi.fn().mockResolvedValue(undefined)
    render(
      <BookingsTab
        active={true}
        bookings={[
          makeBooking(1, 'Pending Customer', 'artist_pending'),
          makeBooking(2, 'Confirmed Customer', 'confirmed'),
        ]}
        loadingBookings={false}
        fetchBookings={fetchBookings}
        onError={() => {}}
      />,
    )

    expect(screen.getByText('Pending Customer')).toBeInTheDocument()
    expect(screen.queryByText('Confirmed Customer')).not.toBeInTheDocument()
    expect(fetchBookings).toHaveBeenCalledTimes(1)

    fireEvent.click(screen.getByRole('button', { name: 'All Bookings (2)' }))
    expect(screen.getByText('Confirmed Customer')).toBeInTheDocument()
  })
})
