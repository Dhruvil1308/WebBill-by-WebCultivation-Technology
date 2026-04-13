'use client'
import { createContext, useContext, useState, useEffect } from 'react'
import { authService } from '@/services/authService'

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [restaurant, setRestaurant] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const syncUserState = async (sessionUser) => {
      setUser(sessionUser)
      await authService.ensureOnboardingComplete(sessionUser)
      const p = await authService.getProfile(sessionUser.id)
      setProfile(p)
      setRestaurant(p?.restaurants || null)
    }

    // Initial session check
    authService.getSession().then(async (session) => {
      if (session?.user) {
        try {
          await syncUserState(session.user)
        } catch (e) { /* ignore */ }
      }
      setLoading(false)
    }).catch(() => setLoading(false))

    // Auth state changes
    const { data: { subscription } } = authService.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        try {
          await syncUserState(session.user)
        } catch (e) { /* ignore */ }
      } else if (event === 'TOKEN_REFRESHED' && session?.user) {
        try {
          await syncUserState(session.user)
        } catch (e) { /* ignore */ }
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
        setProfile(null)
        setRestaurant(null)
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  return (
    <AppContext.Provider value={{ user, profile, restaurant, loading, setRestaurant, setProfile }}>
      {children}
    </AppContext.Provider>
  )
}

export const useApp = () => {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
