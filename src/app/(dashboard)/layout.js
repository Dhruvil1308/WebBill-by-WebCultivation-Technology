'use client'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useApp } from '@/context/AppContext'
import DashboardLayout from '@/components/layout/DashboardLayout'
import Loading from '@/components/ui/Loading'

export default function Layout({ children }) {
  const { user, loading } = useApp()
  const router = useRouter()

  useEffect(() => {
    if (!loading && !user) router.push('/login')
  }, [user, loading, router])

  if (loading) return <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Loading message="Loading WebBill..." /></div>
  if (!user) return null

  return <DashboardLayout>{children}</DashboardLayout>
}
