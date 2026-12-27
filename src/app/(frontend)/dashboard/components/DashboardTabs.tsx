'use client'

import type { DashboardTab } from '../types'

export function DashboardTabs({
  activeTab,
  onTabChange,
  pendingBookingsCount,
}: {
  activeTab: DashboardTab
  onTabChange: (tab: DashboardTab) => void
  pendingBookingsCount: number
}) {
  const tabClass = (tab: DashboardTab) =>
    `flex shrink-0 snap-start items-center gap-1.5! sm:gap-2! rounded-full px-3.5! py-2! sm:px-5! sm:py-2.5! text-xs! sm:text-sm! font-semibold transition-all cursor-pointer ${
      activeTab === tab
        ? 'bg-brand text-white shadow-xs'
        : 'bg-white text-ink-soft hover:bg-cream/70 border border-line/60'
    }`

  return (
    <div className="mb-5! md:mb-8! flex snap-x snap-mandatory gap-1.5! sm:gap-2! overflow-x-auto border-b border-line pb-3! sm:pb-4! [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <button onClick={() => onTabChange('profile')} className={tabClass('profile')}>
        <span>Profile</span>
      </button>

      <button onClick={() => onTabChange('leads')} className={tabClass('leads')}>
        <span>Leads &amp; Quotes</span>
      </button>

      <button onClick={() => onTabChange('bookings')} className={`relative ${tabClass('bookings')}`}>
        <span>Bookings</span>
        {pendingBookingsCount > 0 && (
          <span
            className={`rounded-full px-1.5! py-0.2! sm:px-2! sm:py-0.5! text-[10px] sm:text-xs font-bold ${
              activeTab === 'bookings' ? 'bg-white text-brand' : 'bg-brand text-white'
            }`}
          >
            {pendingBookingsCount}
          </span>
        )}
      </button>

      <button onClick={() => onTabChange('availability')} className={tabClass('availability')}>
        <span>Calendar</span>
      </button>

      <button onClick={() => onTabChange('analytics')} className={tabClass('analytics')}>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 3v18h18" />
          <path d="m19 9-5 5-4-4-3 3" />
        </svg>
        <span>Analytics</span>
      </button>
    </div>
  )
}
