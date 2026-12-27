'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import ArtistPlaceholder from '@/components/ArtistPlaceholder'
import { prepareImageForUpload } from '@/lib/image-upload-helper'
import { useDashboard } from '../DashboardContext'

const STYLE_OPTIONS: Record<string, string[]> = {
  'makeup-artists': [
    'Bridal',
    'Party',
    'Reception',
    'Engagement',
    'Editorial',
    'Natural',
    'Glam',
    'Traditional',
    'Airbrush',
    'SFX',
  ],
  'decor-event-planners': [
    'Floral',
    'Traditional',
    'Modern',
    'Minimal',
    'Rustic',
    'Vintage',
    'Bohemian',
    'Royal',
    'Themed',
    'Outdoor',
  ],
  'mehndi-artists': [
    'Bridal',
    'Arabic',
    'Indo-Western',
    'Minimal',
    'Traditional',
    'Rajasthani',
    'Modern',
    'Floral',
    'Geometric',
    'Custom Design',
  ],
  'nail-artists': [
    'Gel Extensions',
    'Acrylic Extensions',
    'Bridal Nail Art',
    'French Tips',
    '3D Nail Art',
    'Chrome & Metallic',
    'Ombre',
    'Glitter & Rhinestone',
    'Minimalist & Nude',
    'Press-on Nails',
  ],
}

const SERVICE_OPTIONS = [
  { slug: 'makeup-artists', label: 'Makeup Artists' },
  { slug: 'nail-artists', label: 'Nail Artists' },
  { slug: 'decor-event-planners', label: 'Decor & Event Planners' },
  { slug: 'mehndi-artists', label: 'Mehndi Artists' },
]

export function ProfileTab({
  active,
  onError,
}: {
  active: boolean
  onError: (message: string) => void
}) {
  const { artist, setArtist, serviceMap } = useDashboard()

  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [portfolioError, setPortfolioError] = useState('')
  const [uploading, setUploading] = useState(false)
  const portfolioInputRef = useRef<HTMLInputElement>(null)
  const photoInputRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState(() => {
    const idToSlug: Record<number, string> = {}
    for (const [slug, id] of Object.entries(serviceMap)) {
      idToSlug[id] = slug
    }
    const serviceSlugs = (artist?.services || [])
      .map((s: any) => {
        if (typeof s === 'object' && s?.slug) return s.slug
        if (typeof s === 'number' || typeof s === 'string') return idToSlug[Number(s)]
        return null
      })
      .filter(Boolean) as string[]
    return {
      displayName: artist?.displayName || '',
      phone: artist?.phone || '',
      whatsappNumber: artist?.whatsappNumber || '',
      bio: artist?.bio || '',
      city: artist?.city || 'Ahmedabad',
      area: artist?.area || '',
      yearsOfExperience: artist?.yearsOfExperience?.toString() || '',
      priceType: artist?.priceType || 'package',
      startingPrice: artist?.startingPrice?.toString() || '',
      styles: artist?.styles?.map((s: any) => s.style) || [],
      services: serviceSlugs,
    }
  })

  const update = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }))
    setSaved(false)
    onError('')
  }

  const toggleStyle = (style: string) => {
    setForm((prev) => ({
      ...prev,
      styles: prev.styles.includes(style)
        ? prev.styles.filter((s) => s !== style)
        : [...prev.styles, style],
    }))
    setSaved(false)
  }

  const toggleService = (slug: string) => {
    setForm((prev) => {
      const services = prev.services.includes(slug)
        ? prev.services.filter((s) => s !== slug)
        : [...prev.services, slug]
      return { ...prev, services, styles: [] }
    })
    setSaved(false)
  }

  const handleSave = async () => {
    if (!artist) return
    setSaving(true)
    onError('')
    setSaved(false)

    try {
      const res = await fetch('/api/dashboard/profile', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: form.displayName,
          phone: form.phone,
          whatsappNumber: form.whatsappNumber,
          bio: form.bio,
          city: form.city,
          area: form.area,
          yearsOfExperience: form.yearsOfExperience ? Number(form.yearsOfExperience) : undefined,
          priceType: form.priceType,
          startingPrice: form.startingPrice ? Number(form.startingPrice) : undefined,
          styles: form.styles.map((s) => ({ style: s })),
          services: form.services.map((slug) => serviceMap[slug]).filter(Boolean),
        }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Save failed')
      }

      const updated = await res.json()
      if (updated.doc) {
        setArtist(updated.doc)
      }
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (err: any) {
      onError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawFile = e.target.files?.[0]
    if (!rawFile || !artist) return

    setUploading(true)
    try {
      const file = await prepareImageForUpload(rawFile)
      const formData = new FormData()
      formData.append('file', file)
      formData.append('alt', `${form.displayName} profile photo`)

      const uploadRes = await fetch('/api/dashboard/upload', {
        method: 'POST',
        credentials: 'include',
        body: formData,
      })

      if (!uploadRes.ok) {
        const errData = await uploadRes.json().catch(() => ({}))
        throw new Error(errData.error || 'Upload failed')
      }
      const media = await uploadRes.json()

      const patchRes = await fetch('/api/dashboard/profile', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profilePhoto: media.doc.id }),
      })

      if (!patchRes.ok) {
        const errData = await patchRes.json().catch(() => ({}))
        throw new Error(errData.error || 'Failed to update profile')
      }
      const updated = await patchRes.json()
      if (updated.doc) {
        setArtist(updated.doc)
      } else {
        setArtist((prev) => (prev ? { ...prev, profilePhoto: media.doc } : prev))
      }
    } catch (err: any) {
      onError(err.message)
    } finally {
      setUploading(false)
    }
  }

  const handlePortfolioUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0 || !artist) return

    const maxItems = artist.maxPortfolioItems ?? 10
    const currentCount = artist.portfolioImages?.length ?? 0
    if (currentCount >= maxItems) {
      setPortfolioError(`Portfolio limit reached (${maxItems} images). Delete some to add more.`)
      if (portfolioInputRef.current) portfolioInputRef.current.value = ''
      return
    }

    const allowed = maxItems - currentCount
    const toUpload = Array.from(files).slice(0, allowed)
    const limitNotice =
      toUpload.length < files.length
        ? `Only ${toUpload.length} image(s) can be added (limit: ${maxItems}). `
        : ''

    setUploading(true)
    setPortfolioError(limitNotice)
    try {
      const newImages: Array<{ image: number; caption: string }> = []
      const failures: string[] = []

      for (let i = 0; i < toUpload.length; i++) {
        const rawFile = toUpload[i]
        try {
          const file = await prepareImageForUpload(rawFile)
          const formData = new FormData()
          formData.append('file', file)
          formData.append('alt', `${form.displayName} portfolio ${i + 1}`)

          const uploadRes = await fetch('/api/dashboard/upload', {
            method: 'POST',
            credentials: 'include',
            body: formData,
          })

          if (!uploadRes.ok) {
            const errData = await uploadRes.json().catch(() => ({}))
            throw new Error(errData.error || 'Upload failed')
          }
          const media = await uploadRes.json()
          if (!media.doc?.id) throw new Error('Upload finished, but the image record was missing.')
          newImages.push({ image: media.doc.id, caption: '' })
        } catch (error: any) {
          failures.push(`${rawFile.name}: ${error.message || 'Upload failed'}`)
        }
      }

      if (newImages.length > 0) {
        const existingMapped = (artist.portfolioImages || [])
          .map((item: any) => ({
            image: typeof item.image === 'object' && item.image !== null ? item.image.id : item.image,
            caption: item.caption || '',
          }))
          .filter((item: any) => Boolean(item.image))

        const patchRes = await fetch('/api/dashboard/profile', {
          method: 'PATCH',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ portfolioImages: [...existingMapped, ...newImages] }),
        })

        if (!patchRes.ok) {
          const data = await patchRes.json().catch(() => ({}))
          throw new Error(
            data.error ||
              'Images uploaded but could not be linked to your portfolio. Refresh and try again.',
          )
        }

        const updated = await patchRes.json()
        if (updated.doc) setArtist(updated.doc)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      }

      if (failures.length > 0) {
        // Some files may have uploaded before another failed. Reload server state so
        // the UI keeps every successfully attached image visible.
        const profileRes = await fetch('/api/dashboard/profile', { credentials: 'include' })
        if (profileRes.ok) {
          const profileData = await profileRes.json()
          if (profileData.artist) setArtist(profileData.artist)
        }
        setPortfolioError(
          `${limitNotice}${newImages.length} of ${toUpload.length} image(s) uploaded. ${failures.join(' ')}`,
        )
      } else if (limitNotice) {
        setPortfolioError(limitNotice.trim())
      }
    } catch (err: any) {
      // Uploads may already exist even if the final profile update failed.
      const profileRes = await fetch('/api/dashboard/profile', {
        credentials: 'include',
      }).catch(() => null)
      if (profileRes?.ok) {
        const profileData = await profileRes.json().catch(() => ({}))
        if (profileData.artist) setArtist(profileData.artist)
      }
      setPortfolioError(err.message || 'Portfolio upload failed. Please try again.')
    } finally {
      setUploading(false)
      if (portfolioInputRef.current) portfolioInputRef.current.value = ''
    }
  }

  const handleDeletePortfolio = async (index: number) => {
    if (!artist) return
    const updated = (artist.portfolioImages || [])
      .filter((_: any, i: number) => i !== index)
      .map((item: any) => ({
        image: typeof item.image === 'object' && item.image !== null ? item.image.id : item.image,
        caption: item.caption || '',
      }))

    try {
      const res = await fetch('/api/dashboard/profile', {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ portfolioImages: updated }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to delete portfolio image')
      }

      const updatedData = await res.json()
      if (updatedData.doc) {
        setArtist(updatedData.doc)
      }
    } catch (err: any) {
      onError(err.message)
    }
  }

  if (!active || !artist) return null

  return (
    <div className="grid gap-8! lg:grid-cols-[1fr_1.5fr]">
      {/* Left: Profile Photo + Status */}
      <div className="flex flex-col gap-6!">
        <div className="rounded-3xl border border-line bg-white p-6! shadow-soft">
          <h3 className="font-display text-lg! font-semibold text-ink">Profile Photo</h3>
          <div className="mt-4! flex flex-col items-center gap-4!">
            <div className="relative">
              {artist.profilePhoto ? (
                <Image
                  src={`/api/media/file/${(artist.profilePhoto as any).filename}`}
                  alt={artist.displayName}
                  width={112}
                  height={112}
                  className="h-28! w-28! rounded-full object-contain ring-4 ring-brand/20"
                  sizes="112px"
                />
              ) : (
                <ArtistPlaceholder
                  name={artist.displayName}
                  size="sm"
                  className="h-28! w-28! ring-4 ring-brand/20"
                />
              )}
            </div>
            <label className="inline-flex min-h-10! cursor-pointer items-center justify-center gap-2! rounded-full border border-line bg-white px-5! py-2.5! text-sm font-medium text-ink-soft transition-colors hover:border-brand hover:text-brand">
              {uploading ? 'Uploading...' : 'Change Photo'}
              <input
                ref={photoInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoUpload}
                disabled={uploading}
              />
            </label>
          </div>
        </div>

        {/* Status Card */}
        <div className="rounded-3xl border border-line bg-white p-6! shadow-soft">
          <h3 className="font-display text-lg! font-semibold text-ink">Profile Status</h3>
          <div className="mt-4! flex flex-col gap-3!">
            <div className="flex items-center justify-between">
              <span className="text-sm text-ink-soft">Verified Badge</span>
              {artist.verified ? (
                <span className="inline-flex items-center gap-1! rounded-full bg-green/10 px-2.5! py-0.5! text-xs font-semibold text-green">
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                  Verified
                </span>
              ) : (
                <span className="text-xs text-ink-muted">Pending Verification</span>
              )}
            </div>
            {artist.rating > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-soft">Rating</span>
                <span className="text-sm font-semibold text-ink">
                  {artist.rating} ({artist.reviewCount} reviews)
                </span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-sm text-ink-soft">Profile URL</span>
              <span className="text-xs text-brand">artistora.com/artists/{artist.slug}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Edit Form */}
      <div className="flex flex-col gap-6!">
        <div className="rounded-3xl border border-line bg-white p-6! shadow-soft md:p-7!">
          <h3 className="font-display text-lg! font-semibold text-ink">Business Details</h3>
          <div className="mt-5! flex flex-col gap-4!">
            <div>
              <label className="mb-1.5! block text-sm font-medium text-ink-soft">
                Display Name *
              </label>
              <input
                type="text"
                value={form.displayName}
                onChange={(e) => update('displayName', e.target.value)}
                className="w-full rounded-xl border border-line bg-cream/50 px-4! py-3! text-sm text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
              />
            </div>
            <div className="grid gap-4! sm:grid-cols-2">
              <div>
                <label className="mb-1.5! block text-sm font-medium text-ink-soft">Phone *</label>
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => update('phone', e.target.value)}
                  placeholder="9876543210"
                  className="w-full rounded-xl border border-line bg-cream/50 px-4! py-3! text-sm text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>
              <div>
                <label className="mb-1.5! block text-sm font-medium text-ink-soft">
                  WhatsApp Number
                </label>
                <input
                  type="tel"
                  value={form.whatsappNumber}
                  onChange={(e) => update('whatsappNumber', e.target.value)}
                  placeholder="9876543210"
                  className="w-full rounded-xl border border-line bg-cream/50 px-4! py-3! text-sm text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>
            </div>
            <div>
              <label className="mb-1.5! block text-sm font-medium text-ink-soft">Bio *</label>
              <textarea
                value={form.bio}
                onChange={(e) => update('bio', e.target.value)}
                rows={3}
                placeholder="Describe your experience, style, and what makes you unique..."
                className="w-full rounded-xl border border-line bg-cream/50 px-4! py-3! text-sm text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20 resize-none"
              />
            </div>
            <div className="grid gap-4! sm:grid-cols-2">
              <div>
                <label className="mb-1.5! block text-sm font-medium text-ink-soft">City *</label>
                <input
                  type="text"
                  value={form.city}
                  onChange={(e) => update('city', e.target.value)}
                  className="w-full rounded-xl border border-line bg-cream/50 px-4! py-3! text-sm text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>
              <div>
                <label className="mb-1.5! block text-sm font-medium text-ink-soft">
                  Area / Locality
                </label>
                <input
                  type="text"
                  value={form.area}
                  onChange={(e) => update('area', e.target.value)}
                  placeholder="e.g. Vastrapur, SG Highway"
                  className="w-full rounded-xl border border-line bg-cream/50 px-4! py-3! text-sm text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>
            </div>
            <div className="grid gap-4! sm:grid-cols-3">
              <div>
                <label className="mb-1.5! block text-sm font-medium text-ink-soft">
                  Years of Exp.
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.yearsOfExperience}
                  onChange={(e) => update('yearsOfExperience', e.target.value)}
                  placeholder="e.g. 5"
                  className="w-full rounded-xl border border-line bg-cream/50 px-4! py-3! text-sm text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>
              <div>
                <label className="mb-1.5! block text-sm font-medium text-ink-soft">
                  Pricing Model
                </label>
                <select
                  value={form.priceType}
                  onChange={(e) => update('priceType', e.target.value)}
                  className="w-full rounded-xl border border-line bg-cream/50 px-4! py-3! text-sm text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
                >
                  <option value="package">Package / Fixed</option>
                  <option value="hourly">Hourly Rate</option>
                  <option value="per_person">Per Person</option>
                  <option value="custom_quote">Custom Quote</option>
                </select>
              </div>
              <div>
                <label className="mb-1.5! block text-sm font-medium text-ink-soft">
                  Starting Price (₹)
                </label>
                <input
                  type="number"
                  min="0"
                  value={form.startingPrice}
                  onChange={(e) => update('startingPrice', e.target.value)}
                  placeholder="e.g. 3000"
                  className="w-full rounded-xl border border-line bg-cream/50 px-4! py-3! text-sm text-ink outline-none transition-colors focus:border-brand focus:ring-2 focus:ring-brand/20"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Services & Styles */}
        <div className="rounded-3xl border border-line bg-white p-6! shadow-soft md:p-7!">
          <h3 className="font-display text-lg! font-semibold text-ink">Services &amp; Styles</h3>
          <p className="mt-1! text-sm text-ink-soft">
            Select the services you offer, then pick your styles
          </p>

          <div className="mt-4!">
            <p className="mb-2! text-xs font-medium uppercase tracking-wide text-ink-muted">
              Services
            </p>
            <div className="flex flex-wrap gap-2!">
              {SERVICE_OPTIONS.map((svc) => (
                <button
                  key={svc.slug}
                  type="button"
                  onClick={() => toggleService(svc.slug)}
                  className={`cursor-pointer rounded-full border px-4! py-2! text-sm font-medium transition-all duration-200 ${
                    form.services.includes(svc.slug)
                      ? 'border-brand bg-brand text-white'
                      : 'border-line bg-white text-ink-soft hover:border-brand/40'
                  }`}
                >
                  {svc.label}
                </button>
              ))}
            </div>
          </div>

          {form.services.length > 0 && (
            <div className="mt-5!">
              <p className="mb-2! text-xs font-medium uppercase tracking-wide text-ink-muted">
                Styles
              </p>
              <div className="flex flex-wrap gap-2!">
                {form.services
                  .flatMap((slug) => STYLE_OPTIONS[slug] || [])
                  .map((style) => (
                    <button
                      key={style}
                      type="button"
                      onClick={() => toggleStyle(style)}
                      className={`cursor-pointer rounded-full border px-4! py-2! text-sm font-medium transition-all duration-200 ${
                        form.styles.includes(style)
                          ? 'border-brand bg-brand text-white'
                          : 'border-line bg-white text-ink-soft hover:border-brand/40'
                      }`}
                    >
                      {style}
                    </button>
                  ))}
              </div>
            </div>
          )}
        </div>

        {/* Portfolio */}
        <div className="rounded-3xl border border-line bg-white p-6! shadow-soft md:p-7!">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg! font-semibold text-ink">Portfolio Images</h3>
              <p className="mt-1! text-sm text-ink-soft">Showcase your best work</p>
            </div>
            <label className="inline-flex min-h-10! cursor-pointer items-center justify-center gap-2! rounded-full bg-gradient-to-r from-brand to-brand-dark px-5! py-2.5! text-sm font-semibold text-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift disabled:opacity-50">
              {uploading ? 'Uploading...' : '+ Add Images'}
              <input
                ref={portfolioInputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.gif,.avif,.heic,.heif,image/jpeg,image/png,image/webp,image/gif,image/avif,image/heic,image/heif"
                multiple
                className="hidden"
                onChange={handlePortfolioUpload}
                disabled={uploading}
              />
            </label>
          </div>

          {portfolioError && (
            <p className="mt-3! rounded-xl border border-red-200 bg-red-50 px-4! py-2! text-sm text-red-700">
              {portfolioError}
            </p>
          )}

          {artist.portfolioImages?.length > 0 ? (
            <div className="mt-5! grid grid-cols-2 gap-3! sm:grid-cols-3 md:grid-cols-4">
              {artist.portfolioImages.map((item: any, i: number) => (
                <div
                  key={i}
                  className="group relative overflow-hidden rounded-xl border border-line"
                >
                  <Image
                    src={`/api/media/file/${item.image?.filename || item.image}`}
                    alt={item.caption || `Portfolio ${i + 1}`}
                    width={200}
                    height={267}
                    className="aspect-[3/4] w-full object-cover"
                    sizes="(max-width: 640px) 50vw, (max-width: 768px) 33vw, 25vw"
                  />
                  <button
                    type="button"
                    onClick={() => handleDeletePortfolio(i)}
                    title="Delete photo"
                    className="absolute top-2! right-2! flex h-7! w-7! items-center justify-center rounded-full bg-coal/75 text-white backdrop-blur-xs transition-all duration-200 opacity-85 sm:opacity-0 sm:group-hover:opacity-100 hover:scale-110 active:scale-95 cursor-pointer shadow-xs"
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M18 6 6 18M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5! rounded-xl border-2 border-dashed border-line bg-cream/30 p-8! text-center">
              <p className="text-sm text-ink-muted">
                No portfolio images yet. Upload your best work to attract customers.
              </p>
            </div>
          )}
        </div>

        {/* Save Button */}
        <div className="flex items-center justify-end gap-3!">
          {saved && <span className="text-sm text-green font-medium">Saved!</span>}
          <button
            onClick={handleSave}
            disabled={saving}
            className="inline-flex min-h-12! cursor-pointer items-center justify-center gap-2! rounded-full bg-gradient-to-r from-brand to-brand-dark px-8! py-3! text-sm font-semibold text-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </div>
    </div>
  )
}
