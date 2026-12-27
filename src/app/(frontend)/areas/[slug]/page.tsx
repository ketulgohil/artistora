/**
 * Area Detail Page with Local SEO, AdministrativeArea & ItemList Schema.
 *
 * Importers/Callers: Next.js App Router dynamic route `/areas/[slug]`.
 * Affected APIs: Next.js SSR, search engine indexing.
 * Schemas: `AdministrativeArea`, `Service`, `ItemList`, `FAQPage`, `BreadcrumbList`.
 * User instruction: "ok work on it with subagents."
 */

import Link from 'next/link'
import Image from 'next/image'
import { notFound } from 'next/navigation'
import { withDefaultSeo } from '@/lib/seo'
import { getArtistsByArea } from '@/lib/payload'
import { areasData } from '@/lib/areas'
import { mediaFileUrl } from '@/lib/media-url'
import SectionHeading from '@/components/SectionHeading'
import ArtistPlaceholder from '@/components/ArtistPlaceholder'
import Breadcrumbs from '@/components/Breadcrumbs'
import type { Metadata } from 'next'

const CONTAINER = 'mx-auto max-w-6xl px-4! md:px-6!'
const SECTION = 'py-16! md:py-24!'

type AreaPageProps = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: AreaPageProps): Promise<Metadata> {
  const { slug } = await params
  const area = areasData[slug]
  if (!area) return { title: 'Area Not Found' }

  return withDefaultSeo({
    title: `${area.name} Artists — Book Verified Professionals`,
    description: `Find verified mehndi artists, nail artists, makeup artists, and event planners in ${area.name}, Ahmedabad. Home-visit services available.`,
    alternates: {
      canonical: `https://www.artistora.com/areas/${slug}`,
    },
    openGraph: {
      title: `${area.name} Artists — Artistora`,
      description: `Book verified artists in ${area.name}, Ahmedabad for weddings, events, and celebrations.`,
      url: `https://www.artistora.com/areas/${slug}`,
      type: 'website',
    },
  })
}

export default async function AreaPage({ params }: AreaPageProps) {
  const { slug } = await params
  const area = areasData[slug]
  if (!area) notFound()

  // Real inventory: approved artists serving this area (or all of Ahmedabad)
  const artists = await getArtistsByArea(slug)

  const typeLabels: Record<string, string> = {
    'mehndi-artists': 'Mehndi Artist',
    'makeup-artists': 'Makeup Artist',
    'nail-artists': 'Nail Artist',
    'decor-event-planners': 'Decor & Events',
  }

  const areaFaqs = [
    {
      q: `How do I book a verified artist in ${area.name}?`,
      a: `Submit your event details (date, time, service type) on Artistora. Verified artists in ${area.name} will send customized quotes within 24 hours. You can compare profiles, chat via WhatsApp, and confirm your booking with a small deposit.`,
    },
    {
      q: `How much do artists cost in ${area.name}?`,
      a: `Pricing varies by service type, experience, and event scale. Mehndi artists start from ₹2,000, nail artists from ₹1,500, and makeup artists from ₹5,000. Get exact quotes by submitting your event details.`,
    },
    {
      q: `Do artists in ${area.name} offer home service?`,
      a: `Yes. Many verified artists in ${area.name} offer home-visit services for bridal mehndi, makeup trials, and pre-event consultations. Check individual artist profiles for home-service availability.`,
    },
  ]

  const areaJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AdministrativeArea',
        '@id': `https://www.artistora.com/areas/${slug}#place`,
        name: `${area.name}, Ahmedabad`,
        alternateName: area.name,
        description: area.description,
        containedInPlace: {
          '@type': 'City',
          name: 'Ahmedabad',
          containedInPlace: {
            '@type': 'AdministrativeArea',
            name: 'Gujarat',
            containedInPlace: {
              '@type': 'Country',
              name: 'India',
            },
          },
        },
        address: {
          '@type': 'PostalAddress',
          addressLocality: area.name,
          addressRegion: 'Gujarat',
          addressCountry: 'IN',
        },
      },
      {
        '@type': 'Service',
        '@id': `https://www.artistora.com/areas/${slug}#service`,
        name: `Artists in ${area.name}, Ahmedabad`,
        description: area.description,
        provider: {
          '@id': 'https://www.artistora.com/#organization',
        },
        areaServed: {
          '@id': `https://www.artistora.com/areas/${slug}#place`,
        },
        serviceType: area.services,
      },
      ...(artists.length > 0
        ? [
            {
              '@type': 'ItemList',
              '@id': `https://www.artistora.com/areas/${slug}#artists`,
              name: `Verified Artists in ${area.name}, Ahmedabad`,
              description: `Browse verified bridal mehndi artists, nail artists, makeup artists, and event planners available in ${area.name}, Ahmedabad.`,
              numberOfItems: artists.length,
              itemListElement: artists.map((artist: any, index: number) => ({
                '@type': 'ListItem',
                position: index + 1,
                name: artist.displayName,
                url: `https://www.artistora.com/artists/${artist.slug}`,
                item: {
                  '@type': 'ProfessionalService',
                  name: artist.displayName,
                  url: `https://www.artistora.com/artists/${artist.slug}`,
                  image: artist.profilePhoto?.filename
                    ? mediaFileUrl(artist.profilePhoto.filename)
                    : undefined,
                  ...(artist.artistType && typeLabels[artist.artistType]
                    ? { serviceType: typeLabels[artist.artistType] }
                    : {}),
                  address: {
                    '@type': 'PostalAddress',
                    addressLocality: artist.area ? `${area.name}, Ahmedabad` : 'Ahmedabad',
                    addressRegion: 'Gujarat',
                    addressCountry: 'IN',
                  },
                  areaServed: {
                    '@id': `https://www.artistora.com/areas/${slug}#place`,
                  },
                  ...(typeof artist.rating === 'number' &&
                  artist.rating > 0 &&
                  typeof artist.reviewCount === 'number' &&
                  artist.reviewCount > 0
                    ? {
                        aggregateRating: {
                          '@type': 'AggregateRating',
                          ratingValue: artist.rating.toFixed(1),
                          reviewCount: String(artist.reviewCount),
                          bestRating: '5',
                          worstRating: '1',
                        },
                      }
                    : {}),
                  ...(typeof artist.startingPrice === 'number' && artist.startingPrice > 0
                    ? {
                        priceRange: `₹${artist.startingPrice.toLocaleString('en-IN')}+`,
                      }
                    : {}),
                },
              })),
            },
          ]
        : []),
      {
        '@type': 'FAQPage',
        '@id': `https://www.artistora.com/areas/${slug}#faq`,
        isPartOf: {
          '@id': 'https://www.artistora.com/#website',
        },
        mainEntity: areaFaqs.map((faq) => ({
          '@type': 'Question',
          name: faq.q,
          acceptedAnswer: { '@type': 'Answer', text: faq.a },
        })),
      },
    ],
  }

  return (
    <>
      {/* ── JSON-LD Structured Data (Unified Graph) ── */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(areaJsonLd) }}
      />

      <Breadcrumbs items={[{ label: 'Areas', href: '/areas' }, { label: area.name }]} />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line/70 bg-white/60">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 -right-24 h-96 w-96 rounded-full bg-brand-light/20 blur-3xl"
        />
        <div className={`relative ${CONTAINER} py-16! md:py-24!`}>
          <div className="mx-auto max-w-3xl! text-center">
            <p className="mb-4! flex items-center justify-center gap-3! text-[0.7rem] font-semibold uppercase tracking-[0.3em] text-brand">
              <span aria-hidden="true" className="h-px w-8 bg-brand/50" />
              {area.name}, Ahmedabad
              <span aria-hidden="true" className="h-px w-8 bg-brand/50" />
            </p>
            <h1 className="font-display text-[2.3rem]! leading-[1.12] font-semibold text-ink md:text-[3.2rem]!">
              Artists in {area.name}
            </h1>
            <p className="mt-5! text-[1.05rem] leading-relaxed text-ink-soft">{area.description}</p>
            <div className="mt-8! flex flex-wrap justify-center gap-4!">
              <Link
                href="/get-quote"
                className="inline-flex min-h-12! cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-brand to-brand-dark px-7! py-3! text-sm font-semibold text-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
              >
                Get Quotes in {area.name}
              </Link>
              <Link
                href="/artists"
                className="inline-flex min-h-12! cursor-pointer items-center justify-center gap-2! rounded-full border border-brand/30 bg-transparent px-7! py-3! text-sm font-semibold text-brand transition-colors duration-200 hover:border-brand hover:bg-brand/5"
              >
                Browse All Artists
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Services in this area */}
      <section className={SECTION}>
        <div className={CONTAINER}>
          <SectionHeading title={`Services Available in ${area.name}`} subtitle="What We Offer" />
          <div className="mx-auto mt-10! grid max-w-4xl! gap-4! sm:grid-cols-2 lg:grid-cols-3">
            {area.services.map((service) => (
              <div
                key={service}
                className="flex items-center gap-3! rounded-2xl border border-line bg-white p-5! shadow-soft"
              >
                <div className="flex h-10! w-10! shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </div>
                <span className="font-display text-sm! font-semibold text-ink">{service}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Real artists serving this area */}
      <section className={`${SECTION} bg-white/60`}>
        <div className={CONTAINER}>
          <SectionHeading
            title={`Verified Artists for ${area.name}`}
            subtitle={artists.length > 0 ? 'Available for Home Visits' : 'Serving All of Ahmedabad'}
          />
          {artists.length > 0 ? (
            <>
              <div className="mx-auto mt-10! grid max-w-5xl! gap-4! sm:grid-cols-2 lg:grid-cols-3">
                {artists.map((artist: any) => (
                  <Link
                    key={artist.id}
                    href={`/artists/${artist.slug}`}
                    className="group flex items-center gap-4! rounded-2xl border border-line bg-white p-5! shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-lift"
                  >
                    <div className="relative shrink-0">
                      {artist.profilePhoto?.filename ? (
                        <Image
                          src={mediaFileUrl(artist.profilePhoto.filename)}
                          alt={artist.displayName}
                          width={64}
                          height={64}
                          className="h-14! w-14! rounded-full object-contain ring-2 ring-brand/15"
                          sizes="56px"
                        />
                      ) : (
                        <ArtistPlaceholder
                          name={artist.displayName}
                          size="sm"
                          className="ring-2 ring-brand/15"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      {artist.artistType && typeLabels[artist.artistType] && (
                        <span className="inline-block rounded-full bg-brand/10 px-2.5! py-0.5! text-[0.6rem] font-semibold text-brand">
                          {typeLabels[artist.artistType]}
                        </span>
                      )}
                      <h3 className="font-display truncate text-base! font-semibold text-ink group-hover:text-brand transition-colors">
                        {artist.displayName}
                      </h3>
                      <p className="mt-0.5! text-xs text-ink-muted">
                        {artist.area && artist.area === slug
                          ? `Based in ${area.name}`
                          : `Home service in ${area.name}`}
                        {artist.rating > 0 && ` · ★ ${artist.rating.toFixed(1)}`}
                        {artist.startingPrice > 0 &&
                          ` · From ₹${artist.startingPrice.toLocaleString('en-IN')}`}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
              <div className="mt-8! text-center">
                <Link
                  href="/get-quote"
                  className="inline-flex min-h-12! cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-brand to-brand-dark px-7! py-3! text-sm font-semibold text-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift"
                >
                  Get Free Quotes in {area.name}
                </Link>
              </div>
            </>
          ) : (
            <div className="mx-auto mt-10! max-w-xl! rounded-2xl border border-line bg-white p-8! text-center shadow-soft">
              <p className="text-sm leading-relaxed text-ink-soft">
                Our verified artists offer home-visit services across Ahmedabad, including{' '}
                {area.name}. Share your event details and we&apos;ll match you with artists
                available in your locality.
              </p>
              <div className="mt-5!">
                <Link
                  href="/get-quote"
                  className="inline-flex min-h-12! cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-brand to-brand-dark px-7! py-3! text-sm font-semibold text-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lift"
                >
                  Get Quotes in {area.name}
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Local Landmarks */}
      <section className={SECTION}>
        <div className={CONTAINER}>
          <SectionHeading title={`Near ${area.name} Landmarks`} subtitle="We Cover Your Area" />
          <div className="mx-auto mt-10! flex max-w-3xl! flex-wrap justify-center gap-3!">
            {area.landmarks.map((landmark) => (
              <span
                key={landmark}
                className="rounded-full border border-line bg-white px-5! py-2.5! text-sm font-medium text-ink-soft shadow-soft"
              >
                📍 {landmark}
              </span>
            ))}
          </div>
          <div className="mt-8! text-center">
            <Link
              href="/get-quote"
              className="inline-flex min-h-12! cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-brand to-brand-dark px-7! py-3! text-sm font-semibold text-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
            >
              Get Free Quotes in {area.name}
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      {(() => {
        const areaFaqs = [
          {
            q: `How do I find artists in ${area.name}?`,
            a: `Submit your event details on Artistora and receive free quotes from verified artists who serve ${area.name}, Ahmedabad. Compare pricing, portfolios, and reviews before booking.`,
          },
          {
            q: `What types of artists are available in ${area.name}?`,
            a: `${area.name} has verified mehndi artists, nail artists, makeup artists, event planners, and decor designers. All artists go through Artistora's verification process.`,
          },
          {
            q: `How much do artists cost in ${area.name}?`,
            a: `Pricing varies by service type, experience, and event scale. Mehndi artists start from ₹2,000, nail artists from ₹1,500, and makeup artists from ₹5,000. Get exact quotes by submitting your event details.`,
          },
          {
            q: `Do artists in ${area.name} offer home service?`,
            a: `Yes. Many verified artists in ${area.name} offer home-visit services for bridal mehndi, makeup trials, and pre-event consultations. Check individual artist profiles for home-service availability.`,
          },
        ]
        return (
          <section className={`${SECTION} bg-cream/50`}>
            <div className={CONTAINER}>
              <SectionHeading title={`Frequently Asked Questions`} subtitle={`${area.name}`} />
              <div className="mx-auto mt-10! max-w-3xl! space-y-3.5!">
                {areaFaqs.map((faq) => (
                  <details
                    key={faq.q}
                    className="group rounded-2xl border border-line bg-white shadow-soft transition-all duration-200 hover:border-brand/30 open:border-brand/40 open:shadow-lift"
                  >
                    <summary className="flex cursor-pointer items-center justify-between gap-4! p-5! font-display text-[0.98rem]! font-semibold text-ink select-none list-none [&::-webkit-details-marker]:hidden md:text-base!">
                      <span className="flex items-center gap-3.5!">
                        <span
                          aria-hidden="true"
                          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand transition-colors group-open:bg-brand group-open:text-white"
                        >
                          ?
                        </span>
                        <span>{faq.q}</span>
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-cream text-ink-muted transition-transform duration-300 group-open:rotate-180 group-open:bg-brand/10 group-open:text-brand">
                        <svg
                          className="h-4! w-4!"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </span>
                    </summary>
                    <div className="border-t border-line/60 px-5! pb-5! pt-3! md:px-6! md:pb-6!">
                      <p className="text-sm leading-relaxed text-ink-soft">{faq.a}</p>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )
      })()}

      {/* CTA */}
      <section className={`${SECTION} bg-coal`}>
        <div className={`${CONTAINER} text-center`}>
          <h2 className="font-display text-2xl! font-semibold text-white md:text-3xl!">
            Ready to book artists in {area.name}?
          </h2>
          <p className="mx-auto mt-3! max-w-lg! text-sm leading-relaxed text-cream/60">
            Tell us about your event and we&apos;ll match you with the best verified artists in{' '}
            {area.name}.
          </p>
          <div className="mt-8!">
            <Link
              href="/get-quote"
              className="inline-flex min-h-12! cursor-pointer items-center justify-center rounded-full bg-gradient-to-r from-brand to-brand-dark px-7! py-3! text-sm font-semibold text-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lift"
            >
              Get Free Quotes
            </Link>
          </div>
        </div>
      </section>
    </>
  )
}
