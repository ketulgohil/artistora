'use client'
import { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import type { DashboardContextType, UserData, ArtistData, ServiceMap } from './types'

const DashboardContext = createContext<DashboardContextType | null>(null)

export function DashboardProvider({
  children,
  initialUser,
  initialArtist,
  initialServiceMap,
}: {
  children: ReactNode
  initialUser: UserData | null
  initialArtist: ArtistData | null
  initialServiceMap: ServiceMap
}) {
  const [user] = useState<UserData | null>(initialUser)
  const [artist, setArtistState] = useState<ArtistData | null>(initialArtist)
  const [serviceMap] = useState<ServiceMap>(initialServiceMap)
  const [loading, setLoading] = useState(false)

  const setArtist = setArtistState
  const refreshArtist = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/dashboard/profile', { credentials: 'include' })
      const data = await res.json()
      if (data.artist) setArtistState(data.artist)
    } finally {
      setLoading(false)
    }
  }, [])

  return (
    <DashboardContext.Provider value={{ user, artist, serviceMap, loading, setArtist, refreshArtist }}>
      {children}
    </DashboardContext.Provider>
  )
}

export function useDashboard() {
  const ctx = useContext(DashboardContext)
  if (!ctx) throw new Error('useDashboard must be used within DashboardProvider')
  return ctx
}