'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import type { ArtistData, LeadItem } from '../types'
import { formatDate } from '../utils'

export function LeadsTab({
  active,
  artist,
  leads,
  loadingLeads,
  fetchLeads,
  onError,
}: {
  active: boolean
  artist: ArtistData
  leads: LeadItem[]
  loadingLeads: boolean
  fetchLeads: () => Promise<void>
  onError: (message: string) => void
}) {
  const [quotingLead, setQuotingLead] = useState<LeadItem | null>(null)
  const [quoteForm, setQuoteForm] = useState({
    priceType: 'package',
    unitRate: '',
    units: '',
    amount: '',
    message: '',
    travelFee: '',
    estimatedHours: '',
    numberOfArtists: '1',
  })
  const [submittingQuote, setSubmittingQuote] = useState(false)

  useEffect(() => {
    if (active) fetchLeads()
  }, [active])

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!quotingLead) return
    setSubmittingQuote(true)
    onError('')
    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          leadId: quotingLead.id,
          priceType: quoteForm.priceType,
          amount: Number(quoteForm.amount),
          unitRate: quoteForm.unitRate ? Number(quoteForm.unitRate) : undefined,
          units: quoteForm.units ? Number(quoteForm.units) : undefined,
          message: quoteForm.message,
          travelFee: quoteForm.travelFee ? Number(quoteForm.travelFee) : 0,
          estimatedHours: quoteForm.estimatedHours ? Number(quoteForm.estimatedHours) : undefined,
          numberOfArtists: Number(quoteForm.numberOfArtists || 1),
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to submit quote')

      setQuotingLead(null)
      setQuoteForm({
        priceType: 'package',
        unitRate: '',
        units: '',
        amount: '',
        message: '',
        travelFee: '',
        estimatedHours: '',
        numberOfArtists: '1',
      })
      await fetchLeads()
    } catch (err: any) {
      onError(err.message)
    } finally {
      setSubmittingQuote(false)
    }
  }

  if (!active) return null

  return (
    <div className="space-y-6!">
      {loadingLeads ? (
        <div className="py-12! text-center text-ink-muted">Loading leads...</div>
      ) : leads.length === 0 ? (
        <div className="rounded-3xl border border-line bg-white p-8! text-center">
          <p className="text-ink-muted">
            No leads matched to your profile yet. Make sure your services and service areas are up
            to date!
          </p>
        </div>
      ) : (
        <div className="space-y-4!">
          {leads.map((lead) => (
            <div
              key={lead.id}
              className="rounded-3xl border border-line bg-white p-6! shadow-soft"
            >
              <div className="flex flex-wrap items-start justify-between gap-4!">
                <div>
                  <div className="flex items-center gap-2!">
                    <h3 className="font-display text-lg! font-semibold text-ink">
                      {lead.eventType}
                    </h3>
                    <span className="rounded-full bg-cream px-2.5! py-0.5! text-xs font-medium text-ink-muted">
                      Lead #{lead.id}
                    </span>
                  </div>
                  <p className="mt-1! text-xs text-ink-muted">
                    Date: <strong className="text-ink">{formatDate(lead.eventDate)}</strong> •
                    Location: <strong className="text-ink">{lead.eventLocation}</strong>
                  </p>
                </div>

                {lead.myQuote ? (
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1! rounded-full bg-green/10 px-2.5! py-0.5! text-xs font-semibold text-green">
                      Quote Sent: ₹{lead.myQuote.amount.toLocaleString('en-IN')}
                    </span>
                    <p className="text-[11px] text-ink-muted mt-0.5! capitalize">
                      Status: {lead.myQuote.status}
                    </p>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      setQuotingLead(lead)
                      setQuoteForm((prev) => ({
                        ...prev,
                        amount: artist.startingPrice?.toString() || '3000',
                      }))
                    }}
                    className="cursor-pointer rounded-full bg-gradient-to-r from-brand to-brand-dark px-5! py-2! text-xs font-semibold text-white shadow-soft transition hover:shadow-lift"
                  >
                    Submit Quote
                  </button>
                )}
              </div>

              <div className="mt-3! grid gap-2! text-xs sm:grid-cols-3 bg-cream/40 p-3! rounded-2xl">
                <div>
                  <span className="text-ink-muted">Guest Count: </span>
                  <strong className="text-ink">{lead.guestCount || 'Flexible'}</strong>
                </div>
                <div>
                  <span className="text-ink-muted">Budget Range: </span>
                  <strong className="text-ink">{lead.budgetRange || 'Open'}</strong>
                </div>
                <div>
                  <span className="text-ink-muted">Preferred Style: </span>
                  <strong className="text-ink">{lead.designStyle || 'Any'}</strong>
                </div>
              </div>

              {lead.additionalNotes && (
                <p className="mt-2.5! text-xs text-ink-soft">
                  Notes: &quot;{lead.additionalNotes}&quot;
                </p>
              )}

              {lead.referenceImages && lead.referenceImages.length > 0 && (
                <div className="mt-3!">
                  <p className="mb-2! text-xs font-medium text-ink-muted">
                    Reference Design Images:
                  </p>
                  <div className="flex flex-wrap gap-2!">
                    {lead.referenceImages.map((ref: any, i: number) => (
                      <a
                        key={i}
                        href={`/api/media/file/${ref.image?.filename || ref.image}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block h-16! w-16! overflow-hidden rounded-lg border border-line hover:border-brand transition-colors"
                      >
                        <Image
                          src={`/api/media/file/${ref.image?.filename || ref.image}`}
                          alt={`Reference ${i + 1}`}
                          width={64}
                          height={64}
                          className="h-full w-full object-cover"
                          sizes="64px"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Quote Submission Modal */}
      {quotingLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 backdrop-blur-xs p-4!">
          <div className="w-full max-w-lg rounded-3xl border border-line bg-white p-6! shadow-lift md:p-8!">
            <div className="flex items-center justify-between border-b border-line pb-3!">
              <h3 className="font-display text-lg! font-semibold text-ink">
                Submit Quote for Lead #{quotingLead.id}
              </h3>
              <button
                onClick={() => setQuotingLead(null)}
                className="cursor-pointer text-xl text-ink-muted hover:text-ink"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleQuoteSubmit} className="mt-4! space-y-4!">
              <div className="grid gap-4! sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-ink-soft mb-1!">
                    Pricing Model *
                  </label>
                  <select
                    value={quoteForm.priceType}
                    onChange={(e) => setQuoteForm({ ...quoteForm, priceType: e.target.value })}
                    className="w-full rounded-xl border border-line bg-cream/50 px-3! py-2! text-xs text-ink outline-none focus:border-brand"
                  >
                    <option value="package">Package / Fixed Rate</option>
                    <option value="hourly">Hourly Rate</option>
                    <option value="per_person">Per Person / Guest</option>
                    <option value="custom_quote">Custom Quote</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-soft mb-1!">
                    Total Quote Amount (₹) *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    value={quoteForm.amount}
                    onChange={(e) => setQuoteForm({ ...quoteForm, amount: e.target.value })}
                    placeholder="e.g. 5000"
                    className="w-full rounded-xl border border-line bg-cream/50 px-3! py-2! text-xs text-ink outline-none focus:border-brand"
                  />
                </div>
              </div>

              {(quoteForm.priceType === 'hourly' || quoteForm.priceType === 'per_person') && (
                <div className="grid gap-4! sm:grid-cols-2 bg-cream/40 p-3! rounded-xl">
                  <div>
                    <label className="block text-xs font-medium text-ink-soft mb-1!">
                      {quoteForm.priceType === 'hourly'
                        ? 'Rate per Hour (₹)'
                        : 'Rate per Person (₹)'}
                    </label>
                    <input
                      type="number"
                      value={quoteForm.unitRate}
                      onChange={(e) =>
                        setQuoteForm({ ...quoteForm, unitRate: e.target.value })
                      }
                      placeholder="e.g. 500"
                      className="w-full rounded-xl border border-line bg-white px-3! py-2! text-xs text-ink outline-none focus:border-brand"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-ink-soft mb-1!">
                      {quoteForm.priceType === 'hourly' ? 'Estimated Hours' : 'Guest Count'}
                    </label>
                    <input
                      type="number"
                      value={quoteForm.units}
                      onChange={(e) => setQuoteForm({ ...quoteForm, units: e.target.value })}
                      placeholder="e.g. 5"
                      className="w-full rounded-xl border border-line bg-white px-3! py-2! text-xs text-ink outline-none focus:border-brand"
                    />
                  </div>
                </div>
              )}

              <div className="grid gap-4! sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-ink-soft mb-1!">
                    Travel Fee (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={quoteForm.travelFee}
                    onChange={(e) => setQuoteForm({ ...quoteForm, travelFee: e.target.value })}
                    placeholder="e.g. 300"
                    className="w-full rounded-xl border border-line bg-cream/50 px-3! py-2! text-xs text-ink outline-none focus:border-brand"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-ink-soft mb-1!">
                    Artists Required
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={quoteForm.numberOfArtists}
                    onChange={(e) =>
                      setQuoteForm({ ...quoteForm, numberOfArtists: e.target.value })
                    }
                    className="w-full rounded-xl border border-line bg-cream/50 px-3! py-2! text-xs text-ink outline-none focus:border-brand"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-ink-soft mb-1!">
                  Message to Customer
                </label>
                <textarea
                  rows={2}
                  value={quoteForm.message}
                  onChange={(e) => setQuoteForm({ ...quoteForm, message: e.target.value })}
                  placeholder="Detail what is included (e.g. Travel to venue, materials, setup time, consultation)..."
                  className="w-full rounded-xl border border-line bg-cream/50 px-3! py-2! text-xs text-ink outline-none focus:border-brand resize-none"
                />
              </div>

              <div className="flex justify-end gap-3! pt-2!">
                <button
                  type="button"
                  onClick={() => setQuotingLead(null)}
                  className="rounded-full border border-line px-4! py-2! text-xs font-medium text-ink-soft cursor-pointer hover:bg-cream"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingQuote}
                  className="rounded-full bg-gradient-to-r from-brand to-brand-dark px-6! py-2! text-xs font-semibold text-white shadow-soft cursor-pointer hover:shadow-lift disabled:opacity-50"
                >
                  {submittingQuote ? 'Sending Quote...' : 'Send Quote'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
