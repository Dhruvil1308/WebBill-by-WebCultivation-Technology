'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { authService } from '@/services/authService'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Zap, ArrowRight } from 'lucide-react'

const HERO_PIXELS = [
  1, 0, 1, 0, 1, 1, 0, 1,
  0, 1, 0, 1, 0, 1, 1, 0,
  1, 1, 0, 1, 0, 0, 1, 0,
  1, 0, 1, 1, 0, 1, 0, 1,
]

export default function LoginPage() {
  const router = useRouter()
  const [form, setForm] = useState({ email: '', password: '' })
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [focusedField, setFocusedField] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await authService.signIn(form)
      toast.success('Welcome back!')
      router.push('/dashboard')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-shell">
      {/* Left panel - Hero Section */}
      <div className="auth-visual dot-pattern" style={{
        background: 'linear-gradient(135deg, #FFF8F0 0%, #F3E9FF 50%, #F0EBFF 100%)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '80px 60px',
        position: 'relative',
        overflow: 'hidden',
      }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          {/* Logo & Brand */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginBottom: '60px',
            opacity: 0.95,
          }}>
            <div style={{
              background: 'var(--accent)',
              padding: '10px 14px',
              display: 'inline-flex',
              borderRadius: '12px',
              boxShadow: '0 4px 12px rgba(0, 230, 118, 0.15)',
            }}>
              <Zap size={22} color="#0A0A0A" fill="#0A0A0A" />
            </div>
            <span style={{
              fontSize: '28px',
              color: '#0A0A0A',
              letterSpacing: '-0.01em',
              fontWeight: 800,
              fontFamily: 'var(--font-display)',
            }}>
              WEBBILL
            </span>
          </div>

          {/* Hero Headline */}
          <h2 style={{
            fontSize: '56px',
            color: '#0A0A0A',
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            marginBottom: '24px',
            fontWeight: 800,
            fontFamily: 'var(--font-display)',
          }}>
            RESTAURANT<br />OS. BUILT<br />FOR SPEED.
          </h2>

          {/* Hero Description */}
          <p style={{
            color: '#4A4A4A',
            fontSize: '15px',
            fontFamily: 'var(--font-body)',
            lineHeight: 1.7,
            marginBottom: '48px',
            fontWeight: 500,
            maxWidth: '280px',
          }}>
            Orders → Kitchen → Bill.{'\n'}In seconds. Not minutes.
          </p>

          {/* Feature Tags */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {['KDS Live', 'GST Ready', 'WhatsApp Bill', 'CRM Built-in'].map(tag => (
              <span key={tag} style={{
                padding: '8px 12px',
                border: '1.5px solid rgba(123, 110, 246, 0.3)',
                fontSize: '12px',
                fontFamily: 'var(--font-body)',
                fontWeight: 600,
                color: '#7B6EF6',
                textTransform: 'uppercase',
                letterSpacing: '0.04em',
                borderRadius: '8px',
                backgroundColor: 'rgba(123, 110, 246, 0.05)',
                transition: 'all 0.3s ease',
                cursor: 'default',
              }}>
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Decorative Elements */}
        <div style={{
          position: 'absolute',
          bottom: 40,
          right: 40,
          display: 'grid',
          gridTemplateColumns: 'repeat(8, 8px)',
          gap: '4px',
          opacity: 0.1,
        }}>
          {HERO_PIXELS.map((visible, i) => (
            <div
              key={i}
              style={{
                width: 8,
                height: 8,
                background: '#0A0A0A',
                opacity: visible ? 1 : 0,
                borderRadius: '2px',
              }}
            />
          ))}
        </div>
      </div>

      {/* Right panel - Form Section */}
      <div className="auth-form-area" style={{
        background: 'linear-gradient(135deg, #FAFAFA 0%, #FFFFFF 100%)',
      }}>
        <div style={{
          width: '100%',
          maxWidth: '420px',
          animation: 'slideUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        }}>
          {/* Form Header */}
          <div style={{ marginBottom: '40px' }}>
            <h1 style={{
              fontSize: '38px',
              fontWeight: 800,
              color: '#0A0A0A',
              letterSpacing: '-0.02em',
              marginBottom: '8px',
              fontFamily: 'var(--font-display)',
            }}>
              Sign in
            </h1>
            <p style={{
              fontSize: '14px',
              color: '#6B6B6B',
              fontWeight: 500,
              fontFamily: 'var(--font-body)',
            }}>
              Enter your credentials to continue
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            {/* Email Input */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 700,
                color: '#0A0A0A',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '8px',
                fontFamily: 'var(--font-body)',
              }}>
                Email
              </label>
              <input
                className="nb-input login-input"
                type="email"
                required
                placeholder="you@restaurant.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                onFocus={() => setFocusedField('email')}
                onBlur={() => setFocusedField(null)}
                style={{
                  fontSize: '15px',
                  fontWeight: 500,
                  fontFamily: 'var(--font-body)',
                  transition: 'all 0.3s ease',
                }}
              />
            </div>

            {/* Password Input */}
            <div>
              <label style={{
                display: 'block',
                fontSize: '12px',
                fontWeight: 700,
                color: '#0A0A0A',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                marginBottom: '8px',
                fontFamily: 'var(--font-body)',
              }}>
                Password
              </label>
              <div style={{
                position: 'relative',
                transition: 'all 0.3s ease',
              }}>
                <input
                  className="nb-input login-input"
                  type={showPw ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  onFocus={() => setFocusedField('password')}
                  onBlur={() => setFocusedField(null)}
                  style={{
                    paddingRight: '44px',
                    fontSize: '15px',
                    fontWeight: 500,
                    fontFamily: 'var(--font-body)',
                    transition: 'all 0.3s ease',
                  }}
                />
                <button
                  type="button"
                  onClick={() => setShowPw(!showPw)}
                  style={{
                    position: 'absolute',
                    right: '14px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#6B6B6B',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '4px',
                    transition: 'color 0.2s ease',
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.color = '#0A0A0A'}
                  onMouseLeave={(e) => e.currentTarget.style.color = '#6B6B6B'}
                >
                  {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '14px 24px',
                fontSize: '15px',
                fontWeight: 700,
                fontFamily: 'var(--font-body)',
                marginTop: '12px',
                background: loading ? 'rgba(0, 230, 118, 0.7)' : 'var(--accent)',
                color: '#0A0A0A',
                border: 'none',
                borderRadius: '12px',
                cursor: loading ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                transition: 'all 0.3s ease',
                boxShadow: '0 2px 8px rgba(0, 230, 118, 0.15)',
                opacity: loading ? 0.7 : 1,
              }}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 6px 16px rgba(0, 230, 118, 0.25)';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0, 230, 118, 0.15)';
              }}
            >
              <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              {!loading && <ArrowRight size={16} strokeWidth={3} />}
            </button>
          </form>

          {/* Signup Link */}
          <p style={{
            textAlign: 'center',
            marginTop: '28px',
            fontSize: '14px',
            color: '#6B6B6B',
            fontWeight: 500,
            fontFamily: 'var(--font-body)',
          }}>
            No account?{' '}
            <Link href="/register" style={{
              color: '#7B6EF6',
              fontWeight: 700,
              textDecoration: 'none',
              transition: 'all 0.2s ease',
              borderBottom: '2px solid transparent',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.opacity = '0.8';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.opacity = '1';
            }}>
              Register your restaurant
            </Link>
          </p>

          {/* Footer */}
          <p style={{
            textAlign: 'center',
            marginTop: '20px',
            fontSize: '12px',
            color: '#9B9B9B',
            fontFamily: 'var(--font-body)',
            fontWeight: 400,
          }}>
            By WebCultivation Technology
          </p>
        </div>
      </div>
    </div>
  )
}
