'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import type { ArtistData, UserData } from '../types'

export function DashboardHeader({ user, artist }: { user: UserData; artist: ArtistData }) {
  const router = useRouter()

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' })
    router.push('/')
    router.refresh()
  }

  return (
    <div className="mb-4! md:mb-8! flex flex-col gap-3! sm:flex-row sm:items-center sm:justify-between sm:gap-4!">
      <div className="flex items-center justify-between gap-3! sm:block">
        <div>
          <div className="flex items-center gap-2!">
            <span className="inline-flex items-center gap-1! rounded-full bg-brand/10 px-2.5! py-0.5! text-[11px] font-semibold text-brand">
              Artist Portal
            </span>
            {artist.verified && (
              <span className="inline-flex items-center gap-1! rounded-full bg-green/10 px-2! py-0.5! text-[11px] font-semibold text-green">
                <svg
                  width="10"
                  height="10"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                >
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                Verified
              </span>
            )}
          </div>
          <h1 className="mt-1! font-display text-xl! font-semibold text-ink sm:text-2xl! md:text-3xl!">
            Welcome, {user.name}
          </h1>
          <p className="mt-0.5! hidden text-xs text-ink-soft sm:block sm:text-sm">
            Manage your incoming booking requests, calendar availability, and profile
          </p>
        </div>

        {/* Mobile-Only Action Cluster */}
        <div className="flex items-center gap-1.5! sm:hidden">
          <Link
            href={`/artists/${artist.slug}`}
            title="View Public Profile"
            className="inline-flex h-9! w-9! cursor-pointer items-center justify-center rounded-full border border-brand/30 bg-white text-brand-deep shadow-xs transition-colors hover:bg-brand/10"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
              <polyline points="15 3 21 3 21 9" />
              <line x1="10" y1="14" x2="21" y2="3" />
            </svg>
          </Link>
          <Link
            href="/subscription"
            className="inline-flex h-9! cursor-pointer items-center justify-center rounded-full border border-brand/30 bg-brand/5 px-2.5! text-xs font-semibold text-brand-deep shadow-xs transition-colors hover:bg-brand/15"
          >
            Plans
          </Link>
          <button
            onClick={handleLogout}
            title="Log Out"
            className="inline-flex h-9! w-9! cursor-pointer items-center justify-center rounded-full border border-line bg-white text-ink-muted shadow-xs transition-colors hover:border-red-200 hover:text-red-600"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </button>
        </div>
      </div>

      {/* Desktop Actions */}
      <div className="hidden sm:flex sm:flex-row sm:items-center sm:gap-3!">
        <Link
          href={`/artists/${artist.slug}`}
          className="inline-flex min-h-10! cursor-pointer items-center justify-center gap-2! rounded-full border border-brand/40 bg-transparent px-5! py-2.5! text-sm font-semibold text-brand-deep transition-colors duration-200 hover:border-brand hover:bg-brand/10"
        >
          View Public Profile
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
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
            <polyline points="15 3 21 3 21 9" />
            <line x1="10" y1="14" x2="21" y2="3" />
          </svg>
        </Link>
        <Link
          href="/subscription"
          className="inline-flex min-h-10! cursor-pointer items-center justify-center gap-2! rounded-full border border-brand/40 bg-brand/5 px-5! py-2.5! text-sm font-semibold text-brand-deep transition-colors duration-200 hover:border-brand hover:bg-brand/10"
        >
          Plans &amp; Visibility
        </Link>
        <button
          onClick={handleLogout}
          className="inline-flex min-h-10! cursor-pointer items-center justify-center gap-2! rounded-full border border-line bg-white px-5! py-2.5! text-sm font-medium text-ink-soft transition-colors hover:border-red-300 hover:text-red-600"
        >
          Log Out
        </button>
      </div>
    </div>
  )
}
