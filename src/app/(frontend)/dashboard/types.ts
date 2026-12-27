import type { Dispatch, SetStateAction } from 'react'

export interface UserData {
  id: number
  name: string
  email: string
  role: string
}

export interface ArtistData {
  id: number
  slug: string
  displayName: string
  phone: string
  whatsappNumber: string
  email: string
  bio: string
  city: string
  area: string
  yearsOfExperience: number
  priceType?: string
  startingPrice: number
  verified: boolean
  rating: number
  reviewCount: number
  styles: Array<{ style: string }>
  portfolioImages: Array<{ image: any; caption: string }>
  profilePhoto: any
  unavailableDates?: Array<{ date: string; reason?: string }>
  services?: Array<{ slug: string; title: string }>
  maxPortfolioItems?: number
}

export interface BookingItem {
  id: number
  name: string
  phone: string
  email?: string
  eventType: string
  eventDate: string
  location: string
  guestCount?: number
  designStyle?: string
  message?: string
  status: string
  declineReason?: string
  createdAt: string
  quote?: any
  assignedArtists?: any[]
}

export interface LeadItem {
  id: number
  customerName: string
  customerPhone?: string
  eventType: string
  eventDate: string
  eventLocation: string
  guestCount?: number
  budgetRange?: string
  designStyle?: string
  additionalNotes?: string
  referenceImages?: Array<{ image: any }>
  status: string
  createdAt: string
  myQuote?: {
    id: number
    amount: number
    priceType: string
    status: string
    createdAt: string
  } | null
}

export interface ServiceMap {
  [slug: string]: number
}

export type DashboardTab = 'profile' | 'leads' | 'bookings' | 'availability' | 'analytics'

export interface DashboardContextType {
  user: UserData | null
  artist: ArtistData | null
  serviceMap: ServiceMap
  loading: boolean
  setArtist: Dispatch<SetStateAction<ArtistData | null>>
  refreshArtist: () => Promise<void>
}