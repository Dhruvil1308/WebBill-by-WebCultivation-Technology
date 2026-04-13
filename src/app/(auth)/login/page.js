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
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg)' }}>
      {/* Left panel */}
      <div className="dot-pattern" style={{
        width: '45%', background: 'var(--hero-bg)', color: 'var(--dot-color)', display: 'flex',
        flexDirection: 'column', justifyContent: 'center', padding: '60px',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '40px' }}>
            <div style={{ background: 'var(--accent)', padding: '8px 12px', display: 'inline-flex' }}>
              <Zap size={20} color="var(--text-inverse)" fill="var(--text-inverse)" />
            </div>
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '32px', color: 'var(--accent)', letterSpacing: '0.1em' }}>WEBBILL</span>
          </div>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '52px', color: 'var(--hero-text)', lineHeight: 1.1, letterSpacing: '0.03em', marginBottom: '20px' }}>
            RESTAURANT<br />OS. BUILT<br />FOR SPEED.
          </h2>
          <p style={{ color: 'var(--hero-text-muted)', fontSize: '14px', fontFamily: 'var(--font-mono)', lineHeight: 1.6 }}>
            Orders → Kitchen → Bill.<br />In seconds. Not minutes.
          </p>
          <div style={{ marginTop: '40px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            {['KDS Live', 'GST Ready', 'WhatsApp Bill', 'CRM Built-in'].map(tag => (
              <span key={tag} style={{ padding: '4px 10px', border: '1.5px solid rgba(255,229,0,0.4)', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{tag}</span>
            ))}
          </div>
        </div>
        {/* Decorative pixel elements */}
        <div style={{ position: 'absolute', bottom: 40, right: 40, display: 'grid', gridTemplateColumns: 'repeat(8,8px)', gap: '4px', opacity: 0.15 }}>
          {HERO_PIXELS.map((visible, i) => <div key={i} style={{ width: 8, height: 8, background: 'var(--hero-text)', opacity: visible }} />)}
        </div>
      </div>

      {/* Right panel */}
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '40px' }}>
        <div style={{ width: '100%', maxWidth: '400px' }}>
          <div style={{ marginBottom: '32px' }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '36px', letterSpacing: '0.04em', marginBottom: '4px' }}>SIGN IN</h1>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Enter your credentials to continue</p>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>Email</label>
              <input className="nb-input" type="email" required placeholder="you@restaurant.com"
                value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '6px' }}>Password</label>
              <div style={{ position: 'relative' }}>
                <input className="nb-input" type={showPw ? 'text' : 'password'} required placeholder="••••••••"
                  value={form.password} onChange={e => setForm({...form, password: e.target.value})} style={{ paddingRight: '44px' }} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  style={{ position: 'absolute', right: '12px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer' }}>
                  {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" className="nb-btn nb-btn-primary" disabled={loading}
              style={{ width: '100%', padding: '14px', fontSize: '15px', marginTop: '8px' }}>
              {loading ? 'Signing in...' : <><span>Sign In</span><ArrowRight size={16} /></>}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            No account?{' '}
            <Link href="/register" style={{ color: 'var(--text)', fontWeight: 700, textDecoration: 'none', borderBottom: '2px solid var(--accent)' }}>
              Register your restaurant
            </Link>
          </p>
          <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            By WebCultivation Technology
          </p>
        </div>
      </div>
    </div>
  )
}
