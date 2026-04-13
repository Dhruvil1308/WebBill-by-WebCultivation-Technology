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
      <div className="sidebar-logo">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ 
            background: '#0A0A0A', 
            border: '2px solid var(--surface)', 
            padding: '4px 6px',
            boxShadow: '2px 2px 0px rgba(0,0,0,0.2)'
          }}>
            <Zap size={18} color="white" fill="white" />
          </div>
          <div>
            <span style={{ 
              fontFamily: 'var(--font-display)', 
              fontSize: '24px', 
              letterSpacing: '0.08em',
              lineHeight: 1
            }}>
              WEBBILL
            </span>
            <div style={{ 
              fontSize: '10px', 
              fontFamily: 'var(--font-mono)', 
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.02em',
              marginTop: '2px',
              opacity: 0.8
            }}>
              {restaurant?.name || 'Restaurant OS'}
            </div>
          </div>
        </div>
      </div>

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
            >
              <Icon size={18} />
              <span>{label}</span>
            </Link>
          </motion.div>
        ))}
      </nav>

      <div style={{ 
        padding: '24px 16px', 
        borderTop: '3px solid var(--border)',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ fontSize: '13px', fontWeight: 700 }}>{profile?.full_name || 'User'}</div>
            <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
              {profile?.role || 'owner'}
            </div>
          </div>
          <button 
            onClick={toggleTheme}
            className="nb-btn" 
            style={{ padding: '8px', boxShadow: 'var(--shadow-sm)' }}
            title="Toggle Theme"
          >
            {isDark ? <Sun size={14} /> : <Moon size={14} />}
          </button>
        </div>
        
        <button 
          onClick={handleSignOut} 
          className="nb-btn nb-btn-red" 
          style={{ width: '100%', fontSize: '12px', padding: '10px' }}
        >
          <LogOut size={12} />
          <span>SIGN OUT</span>
        </button>
      </div>
    </aside>
  )
}

