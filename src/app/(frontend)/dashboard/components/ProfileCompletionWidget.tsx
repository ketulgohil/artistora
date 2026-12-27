'use client'

import { useState } from 'react'
import type { ArtistData } from '../types'

export function ProfileCompletionWidget({
  artist,
  onEditProfile,
}: {
  artist: ArtistData
  onEditProfile: () => void
}) {
  const [checklistOpen, setChecklistOpen] = useState(false)

  const checks = [
    { label: 'Profile photo', done: !!artist.profilePhoto },
    {
      label: 'Display name',
      done: !!artist.displayName && artist.displayName !== 'Profile coming soon',
    },
    {
      label: 'Bio',
      done:
        !!artist.bio &&
        artist.bio !== 'Profile coming soon' &&
        (artist.bio?.length || 0) > 20,
    },
    { label: 'Phone number', done: !!artist.phone && artist.phone !== '0000000000' },
    { label: 'WhatsApp number', done: !!artist.whatsappNumber },
    { label: 'City', done: !!artist.city },
    { label: 'Area / locality', done: !!artist.area },
    { label: 'Years of exp.', done: !!artist.yearsOfExperience },
    { label: 'Services offered', done: !!(artist.services && artist.services.length > 0) },
    { label: 'Starting price', done: !!artist.startingPrice },
    {
      label: 'Portfolio images',
      done: !!(artist.portfolioImages && artist.portfolioImages.length > 0),
    },
  ]
  const completed = checks.filter((c) => c.done).length
  const total = checks.length
  const pct = Math.round((completed / total) * 100)
  const isComplete = pct === 100

  if (isComplete) return null

  return (
    <div className="mb-4! md:mb-6! rounded-xl sm:rounded-2xl border border-brand/20 bg-gradient-to-br from-white to-brand/5 p-3.5! sm:p-5! shadow-xs transition-all">
      <div className="flex items-center justify-between gap-3!">
        <div className="flex items-center gap-3!">
          <div className="relative h-10! w-10! shrink-0 sm:h-12! sm:w-12!">
            <svg className="h-10! w-10! -rotate-90 sm:h-12! sm:w-12!" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="16" fill="none" stroke="#f1d9dc" strokeWidth="3.5" />
              <circle
                cx="18"
                cy="18"
                r="16"
                fill="none"
                stroke="#ec6783"
                strokeWidth="3.5"
                strokeDasharray={`${pct} ${100 - pct}`}
                strokeLinecap="round"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center text-[10px] sm:text-xs font-bold text-brand">
              {pct}%
            </span>
          </div>
          <div>
            <h3 className="font-display text-sm! font-semibold text-ink sm:text-base!">
              Profile Completion
            </h3>
            <p className="text-[11px] sm:text-xs text-ink-soft">
              {completed}/{total} completed —{' '}
              <span className="text-brand font-medium">Add details to rank higher</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2!">
          <button
            onClick={onEditProfile}
            type="button"
            className="hidden sm:inline-flex rounded-full bg-brand px-3.5! py-1.5! text-xs font-semibold text-white shadow-xs hover:bg-brand-dark cursor-pointer"
          >
            Edit Profile
          </button>
          <button
            onClick={() => setChecklistOpen(!checklistOpen)}
            type="button"
            className="inline-flex items-center gap-1! rounded-lg border border-line bg-white px-2.5! py-1.5! text-xs font-medium text-ink-soft hover:bg-cream/60 cursor-pointer"
          >
            <span>{checklistOpen ? 'Hide' : 'Checklist'}</span>
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className={`transition-transform duration-200 ${checklistOpen ? 'rotate-180' : ''}`}
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
      </div>

      {checklistOpen && (
        <div className="mt-3.5! border-t border-brand/15 pt-3! sm:mt-4! sm:pt-4!">
          <div className="grid grid-cols-2 gap-x-3! gap-y-1.5! sm:grid-cols-3 lg:grid-cols-4 sm:gap-x-6! sm:gap-y-2!">
            {checks.map((check) => (
              <button
                key={check.label}
                onClick={onEditProfile}
                type="button"
                className="flex items-center gap-2! rounded-md px-2! py-1.5! text-left text-xs sm:text-sm transition-colors hover:bg-brand/10 cursor-pointer"
              >
                {check.done ? (
                  <span className="flex h-4! w-4! sm:h-5! sm:w-5! shrink-0 items-center justify-center rounded-full bg-green/10 text-green">
                    <svg
                      width="10"
                      height="10"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="3"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  </span>
                ) : (
                  <span className="flex h-4! w-4! sm:h-5! sm:w-5! shrink-0 items-center justify-center rounded-full border border-line text-ink-muted">
                    <span className="h-1.5! w-1.5! rounded-full bg-ink-muted/40" />
                  </span>
                )}
                <span
                  className={
                    check.done
                      ? 'text-ink-soft/70 line-through decoration-ink-muted/40'
                      : 'text-ink font-medium'
                  }
                >
                  {check.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
