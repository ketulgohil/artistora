'use client'

import type { BookingItem, LeadItem } from '../types'

export function KPIOverview({ bookings, leads }: { bookings: BookingItem[]; leads: LeadItem[] }) {
  const stats = [
    {
      shortLabel: 'Requests',
      fullLabel: 'Pending Requests',
      value: bookings.filter((b) => b.status === 'artist_pending' || b.status === 'requested')
        .length,
      color: 'text-brand',
      bg: 'bg-brand/5',
      border: 'border-brand/20',
    },
    {
      shortLabel: 'Active',
      fullLabel: 'Active Bookings',
      value: bookings.filter((b) => b.status === 'confirmed' || b.status === 'in_progress').length,
      color: 'text-green',
      bg: 'bg-green/5',
      border: 'border-green/20',
    },
    {
      shortLabel: 'Leads',
      fullLabel: 'New Leads',
      value: leads.filter((l) => !l.myQuote).length,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      border: 'border-amber-200',
    },
    {
      shortLabel: 'Done',
      fullLabel: 'Completed',
      value: bookings.filter((b) => b.status === 'completed').length,
      color: 'text-ink',
      bg: 'bg-cream',
      border: 'border-line',
    },
  ]

  return (
    <div className="mb-4! md:mb-6! grid grid-cols-4 gap-2! sm:gap-3! md:gap-4!">
      {stats.map((stat) => (
        <div
          key={stat.shortLabel}
          className={`flex flex-col justify-center rounded-xl border ${stat.border} ${stat.bg} p-2.5! text-center sm:rounded-2xl sm:p-4! sm:text-left`}
        >
          <p className="text-[11px] font-medium text-ink-muted sm:text-xs">
            <span className="sm:hidden">{stat.shortLabel}</span>
            <span className="hidden sm:inline">{stat.fullLabel}</span>
          </p>
          <p
            className={`mt-0.5! font-display text-lg! font-semibold sm:mt-1! sm:text-2xl! ${stat.color}`}
          >
            {stat.value}
          </p>
        </div>
      ))}
    </div>
  )
}
