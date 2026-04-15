'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { authService } from '@/services/authService'
import toast from 'react-hot-toast'
import { ArrowRight, Zap, ChefHat } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ fullName: '', restaurantName: '', email: '', password: '', confirm: '' })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return }
    if (form.password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    try {
      await authService.signUp({ email: form.email, password: form.password, fullName: form.fullName, restaurantName: form.restaurantName })
      toast.success('Account created! Check your email to verify.')
      router.push('/login')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  const fields = [
    { key: 'fullName', label: 'Your Name', type: 'text', placeholder: 'Raj Patel' },
    { key: 'restaurantName', label: 'Restaurant Name', type: 'text', placeholder: 'Spice Garden Restaurant' },
    { key: 'email', label: 'Email', type: 'email', placeholder: 'owner@restaurant.com' },
    { key: 'password', label: 'Password', type: 'password', placeholder: '••••••••' },
    { key: 'confirm', label: 'Confirm Password', type: 'password', placeholder: '••••••••' },
  ]

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg)', padding: '40px 20px' }}>
      <div style={{ width: '100%', maxWidth: '480px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '32px' }}>
          <div style={{ background: 'var(--accent-2)', padding: '8px 12px', display: 'inline-flex', borderRadius: '10px' }}>
            <Zap size={18} color="white" fill="white" />
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '26px', letterSpacing: '0.01em', fontWeight: 800 }}>WEBBILL</span>
        </div>

        <div className="nb-card" style={{ padding: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px', padding: '12px 16px', background: 'color-mix(in srgb, var(--accent) 24%, white)', border: '1px solid rgba(28, 28, 28, 0.18)', borderRadius: '12px' }}>
            <ChefHat size={20} />
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '18px', letterSpacing: '0.01em', fontWeight: 800 }}>Setup your restaurant</div>
              <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>10 tables + sample menu auto-created</div>
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {fields.map(({ key, label, type, placeholder }) => (
              <div key={key}>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '5px' }}>{label}</label>
                <input className="nb-input" type={type} required placeholder={placeholder}
                  value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} />
              </div>
            ))}
            <button type="submit" className="nb-btn nb-btn-dark" disabled={loading}
              style={{ width: '100%', padding: '14px', fontSize: '15px', marginTop: '8px' }}>
              {loading ? 'Creating account...' : <><span>Create Account</span><ArrowRight size={16} /></>}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: '20px', fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
          Already registered?{' '}
          <Link href="/login" style={{ color: 'var(--accent-2)', fontWeight: 700, textDecoration: 'none' }}>Sign in</Link>
        </p>
      </div>
    </div>
  )
}
