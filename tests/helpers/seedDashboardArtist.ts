import { getPayload, type Payload } from 'payload'
import config from '../../src/payload.config'

export const dashboardTestArtist = {
  userName: 'E2E Dashboard Artist',
  email: 'e2e-dashboard-artist@artistora.test',
  password: 'E2E-test-password-123',
  displayName: 'E2E Artist Studio',
  slug: 'e2e-artist-studio',
  phone: '9999999999',
  whatsappNumber: '9999999999',
  artistType: 'mehndi-artists' as const,
  bio: 'Synthetic E2E artist profile used to verify dashboard flows.',
  city: 'Ahmedabad',
  area: 'Vastrapur',
  yearsOfExperience: 5,
  priceType: 'package' as const,
  startingPrice: 2500,
}

export interface DashboardTestFixture {
  payload: Payload
  userId: number | string
  artistId: number | string
  leadId: number | string
  blockDate: string
}

function uniqueIds(ids: Array<number | string>): Array<number | string> {
  return [...new Set(ids)]
}

async function deleteMatching(
  payload: Payload,
  collection: 'leads' | 'artists' | 'users',
  where: Record<string, unknown>,
): Promise<void> {
  const result = await payload.delete({
    collection,
    where: where as any,
    overrideAccess: true,
  })
  if (result.errors?.length) {
    throw new Error(`Failed to clean up ${collection}: ${JSON.stringify(result.errors)}`)
  }
}

export async function cleanupTestArtistData(payload: Payload): Promise<void> {
  const users = await payload.find({
    collection: 'users',
    where: { email: { equals: dashboardTestArtist.email } },
    limit: 20,
    overrideAccess: true,
  })
  const userIds = users.docs.map((user) => user.id)

  const artistsBySlug = await payload.find({
    collection: 'artists',
    where: { slug: { equals: dashboardTestArtist.slug } },
    limit: 20,
    overrideAccess: true,
  })
  const artistsByUser = userIds.length
    ? await payload.find({
        collection: 'artists',
        where: { user: { in: userIds } },
        limit: 20,
        overrideAccess: true,
      })
    : { docs: [] }

  const artistIds = uniqueIds(
    [...artistsBySlug.docs, ...artistsByUser.docs].map((artist) => artist.id),
  )

  for (const artistId of artistIds) {
    await deleteMatching(payload, 'leads', { matchedArtists: { contains: artistId } })
  }
  for (const artistId of artistIds) {
    await deleteMatching(payload, 'artists', { id: { equals: artistId } })
  }
  if (userIds.length) {
    await deleteMatching(payload, 'users', { id: { in: userIds } })
  }
}

export async function seedTestArtist(): Promise<DashboardTestFixture> {
  const payload = await getPayload({ config })
  await cleanupTestArtistData(payload)

  const user = await payload.create({
    collection: 'users',
    data: {
      name: dashboardTestArtist.userName,
      email: dashboardTestArtist.email,
      password: dashboardTestArtist.password,
      role: 'artist',
    },
    overrideAccess: true,
  })

  const artist = await payload.create({
    collection: 'artists',
    data: {
      displayName: dashboardTestArtist.displayName,
      slug: dashboardTestArtist.slug,
      user: user.id,
      phone: dashboardTestArtist.phone,
      whatsappNumber: dashboardTestArtist.whatsappNumber,
      email: dashboardTestArtist.email,
      artistType: dashboardTestArtist.artistType,
      bio: dashboardTestArtist.bio,
      city: dashboardTestArtist.city,
      area: dashboardTestArtist.area,
      yearsOfExperience: dashboardTestArtist.yearsOfExperience,
      priceType: dashboardTestArtist.priceType,
      startingPrice: dashboardTestArtist.startingPrice,
      approvalStatus: 'approved',
      verified: true,
      unavailableDates: [],
    },
    overrideAccess: true,
  })

  const blockDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]

  const lead = await payload.create({
    collection: 'leads',
    data: {
      customerName: 'E2E Lead Customer',
      customerPhone: '9888888888',
      customerEmail: 'e2e-lead@artistora.test',
      eventType: 'wedding',
      eventDate: blockDate,
      eventLocation: 'Vastrapur',
      guestCount: 120,
      budgetRange: '5000-10000',
      designStyle: 'Bridal',
      additionalNotes: 'E2E dashboard lead notes',
      matchedArtists: [artist.id],
      status: 'artists_matched',
    },
    overrideAccess: true,
  })

  return {
    payload,
    userId: user.id,
    artistId: artist.id,
    leadId: lead.id,
    blockDate,
  }
}
