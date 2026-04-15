'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import { authService } from '@/services/authService'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import {
  LayoutDashboard, UtensilsCrossed, ChefHat, Receipt,
  BookOpen, BarChart3, Package, Users, Settings, LogOut, Zap,
  Sun, Moon
} from 'lucide-react'

const nav = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { label: 'Tables', href: '/tables', icon: UtensilsCrossed },
  { label: 'Kitchen', href: '/kitchen', icon: ChefHat },
  { label: 'Billing', href: '/billing', icon: Receipt },
  { label: 'Menu', href: '/menu', icon: BookOpen },
  { label: 'Analytics', href: '/analytics', icon: BarChart3 },
  { label: 'Inventory', href: '/inventory', icon: Package },
  { label: 'Customers', href: '/customers', icon: Users },
  { label: 'Settings', href: '/settings', icon: Settings },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { restaurant, profile } = useApp()
  const router = useRouter()
  const [isDark, setIsDark] = useState(() => {
    if (typeof window === 'undefined') return false
    return localStorage.getItem('theme') === 'dark'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')
    localStorage.setItem('theme', isDark ? 'dark' : 'light')
  }, [isDark])

  const toggleTheme = () => {
    setIsDark(prev => !prev)
  }

  const handleSignOut = async () => {
    await authService.signOut()
    toast.success('Signed out')
    router.push('/login')
  }

  return (
    <aside className="sidebar">
      {/* Logo Section */}
      <div className="sidebar-logo">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            background: '#7B6EF6',
            border: 'none',
            padding: '8px 10px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 2px 8px rgba(123, 110, 246, 0.2)'
          }}>
            <Zap size={20} color="white" fill="white" strokeWidth={2} />
          </div>
          <div>
            <span style={{
              fontFamily: 'var(--font-display)',
              fontSize: '24px',
              letterSpacing: '-0.01em',
              lineHeight: 1,
              fontWeight: 800,
              color: '#0A0A0A'
            }}>
              WEBBILL
            </span>
            <div style={{
              fontSize: '11px',
              fontFamily: 'var(--font-body)',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              marginTop: '4px',
              opacity: 0.75,
              color: '#6B6B6B'
            }}>
              {restaurant?.name || 'Restaurant OS'}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Menu */}
      <nav className="sidebar-nav">
        {nav.map(({ label, href, icon: Icon }, idx) => (
          <motion.div
            key={href}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: idx * 0.05 }}
          >
            <Link
              href={href}
              className={`nav-item ${pathname === href ? 'active' : ''}`}
              style={{
                position: 'relative',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '12px 16px',
                fontSize: '14px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                color: pathname === href ? '#7B6EF6' : '#6B6B6B',
                textDecoration: 'none',
                border: '1px solid transparent',
                borderRadius: '10px',
                background: pathname === href ? 'rgba(123, 110, 246, 0.08)' : 'transparent'
              }}
            >
              <Icon size={18} strokeWidth={2} />
              <span>{label}</span>
            </Link>
          </motion.div>
        ))}
      </nav>

      {/* User Section */}
      <div style={{
        padding: '24px 16px',
        borderTop: '1.5px solid #E5E5E5',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}>
        {/* User Info & Theme Toggle */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{
              fontSize: '13px',
              fontWeight: 700,
              color: '#0A0A0A',
              fontFamily: 'var(--font-body)'
            }}>
              {profile?.full_name || 'User'}
            </div>
            <div style={{
              fontSize: '11px',
              color: '#6B6B6B',
              fontFamily: 'var(--font-body)',
              textTransform: 'uppercase',
              fontWeight: 600,
              marginTop: '2px',
              letterSpacing: '0.04em'
            }}>
              {profile?.role || 'owner'}
            </div>
          </div>
          <button
            onClick={toggleTheme}
            className="nb-btn"
            style={{
              padding: '8px',
              border: '1.5px solid #E5E5E5',
              borderRadius: '8px',
              background: '#FAFAFA',
              color: '#6B6B6B',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#7B6EF6'
              e.currentTarget.style.background = 'rgba(123, 110, 246, 0.08)'
              e.currentTarget.style.color = '#7B6EF6'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#E5E5E5'
              e.currentTarget.style.background = '#FAFAFA'
              e.currentTarget.style.color = '#6B6B6B'
            }}
            title="Toggle Theme"
          >
            {isDark ? <Sun size={16} strokeWidth={2} /> : <Moon size={16} strokeWidth={2} />}
          </button>
        </div>

        {/* Sign Out Button */}
        <button
          onClick={handleSignOut}
          className="nb-btn nb-btn-red"
          style={{
            width: '100%',
            fontSize: '12px',
            fontWeight: 700,
            padding: '10px 16px',
            background: '#FF6B8B',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            textTransform: 'uppercase',
            letterSpacing: '0.04em'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#FF5578'
            e.currentTarget.style.transform = 'translateY(-2px)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = '#FF6B8B'
            e.currentTarget.style.transform = 'translateY(0)'
          }}
        >
          <LogOut size={14} strokeWidth={2} />
          <span>SIGN OUT</span>
        </button>
      </div>
    </aside>
  )
}

