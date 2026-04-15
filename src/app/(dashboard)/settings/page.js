'use client'
import { useState, useEffect } from 'react'
import { useApp } from '@/context/AppContext'
import { supabase } from '@/services/supabase'
import PageHeader from '@/components/layout/PageHeader'
import Loading from '@/components/ui/Loading'
import toast from 'react-hot-toast'
import { Save, Building2, User } from 'lucide-react'

export default function SettingsPage() {
  const { restaurant, profile, setRestaurant, loading: appLoading } = useApp()
  const [form, setForm] = useState({ name: '', address: '', phone: '', gst_number: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (restaurant) setForm({ name: restaurant.name || '', address: restaurant.address || '', phone: restaurant.phone || '', gst_number: restaurant.gst_number || '' })
  }, [restaurant])

  const save = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const { data, error } = await supabase.from('restaurants').update(form).eq('id', restaurant.id).select().single()
      if (error) throw error
      setRestaurant(data)
      toast.success('Settings saved!')
    } catch (err) { toast.error(err.message) } finally { setSaving(false) }
  }

  if (appLoading) {
    return (
      <div>
        <PageHeader title="SETTINGS" subtitle="Preparing configuration" />
        <div className="content-wrap" style={{ maxWidth: '600px' }}>
          <div className="nb-card" style={{ padding: '20px' }}>
            <Loading message="Loading restaurant settings..." />
          </div>
        </div>
      </div>
    )
  }

  if (!restaurant?.id) {
    return (
      <div>
        <PageHeader title="SETTINGS" subtitle="Restaurant setup in progress" />
        <div className="content-wrap" style={{ maxWidth: '600px' }}>
          <div className="nb-card" style={{ padding: '20px' }}>
            <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
              Restaurant settings will appear once setup finishes syncing.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="SETTINGS" subtitle="Restaurant configuration" />
      <div style={{ padding: '24px 32px', maxWidth: '600px' }}>
        <div className="nb-card" style={{ padding: '24px', marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <Building2 size={18} />
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '20px', letterSpacing: '0.04em' }}>RESTAURANT DETAILS</span>
          </div>
          <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {[
              { key: 'name', label: 'Restaurant Name', placeholder: 'Spice Garden' },
              { key: 'address', label: 'Address', placeholder: 'Full address' },
              { key: 'phone', label: 'Phone', placeholder: '+91 98XXXXXXXX' },
              { key: 'gst_number', label: 'GST Number', placeholder: '29AAAAA0000A1Z5' },
            ].map(({ key, label, placeholder }) => (
              <div key={key}>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>{label}</label>
                <input className="nb-input" value={form[key]} onChange={e => setForm({ ...form, [key]: e.target.value })} placeholder={placeholder} />
              </div>
            ))}
            <button type="submit" className="nb-btn nb-btn-dark" disabled={saving} style={{ alignSelf: 'flex-start', padding: '10px 24px' }}>
              <Save size={14} />{saving ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </div>

        <div className="nb-card" style={{ padding: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
            <User size={16} />
            <span style={{ fontFamily: 'var(--font-display)', fontSize: '18px', letterSpacing: '0.04em' }}>ACCOUNT</span>
          </div>
          <div style={{ fontSize: '13px', display: 'flex', flexDirection: 'column', gap: '6px', fontFamily: 'var(--font-mono)' }}>
            <div>Name: <strong>{profile?.full_name}</strong></div>
            <div>Role: <span className="nb-badge nb-badge-active" style={{ fontSize: '10px' }}>{profile?.role?.toUpperCase()}</span></div>
          </div>
        </div>

        <div style={{ marginTop: '20px', padding: '16px', background: 'var(--surface-soft)', border: '2px solid var(--border)' }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center' }}>
            WebBill v1.0 · by WebCultivation Technology<br />
            Powered by Supabase + Next.js
          </div>
        </div>
      </div>
    </div>
  )
}
