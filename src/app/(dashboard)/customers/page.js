'use client'
import { useState, useEffect, useCallback } from 'react'
import { useApp } from '@/context/AppContext'
import { customerService } from '@/services/customerService'
import PageHeader from '@/components/layout/PageHeader'
import Loading from '@/components/ui/Loading'
import { Users, Phone, Trophy, IndianRupee, TrendingUp } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

export default function CustomersPage() {
  const { restaurant, loading: appLoading } = useApp()
  const [customers, setCustomers] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!restaurant?.id) return
    try { setCustomers(await customerService.getCustomers(restaurant.id)) } finally { setLoading(false) }
  }, [restaurant?.id])

  useEffect(() => { load() }, [load])

  if (appLoading) {
    return (
      <div>
        <PageHeader title="CUSTOMERS / CRM" subtitle="Preparing customer workspace" />
        <div className="content-wrap">
          <div className="nb-card" style={{ padding: '20px' }}>
            <Loading message="Loading customer profiles..." />
          </div>
        </div>
      </div>
    )
  }

  if (!restaurant?.id) {
    return (
      <div>
        <PageHeader title="CUSTOMERS / CRM" subtitle="Restaurant setup in progress" />
        <div className="content-wrap">
          <div className="nb-card" style={{ padding: '20px' }}>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
              CRM data is unavailable until restaurant context loads.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const filtered = customers.filter(c =>
    search ? (c.name?.toLowerCase().includes(search.toLowerCase()) || c.phone?.includes(search)) : true
  )

  const topSpender = customers[0]
  const totalRevenue = customers.reduce((s, c) => s + c.total_spent, 0)

  return (
    <div>
      <PageHeader title="CUSTOMERS / CRM" subtitle={`${customers.length} registered customers`} />
      <div style={{ padding: '24px 32px' }}>
        {/* Stats row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: '16px', marginBottom: '24px' }}>
          <div className="nb-card" style={{ padding: '16px', background: '#F5F3FF' }}>
            <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px' }}>Total Customers</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px' }}>{customers.length}</div>
          </div>
          <div className="nb-card" style={{ padding: '16px', background: '#FFFBEB' }}>
            <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px' }}>CRM Revenue</div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px' }}>₹{totalRevenue.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
          </div>
          {topSpender && (
            <div className="nb-card" style={{ padding: '16px', background: '#F0FFF4' }}>
              <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '4px' }}>Top Spender</div>
              <div style={{ fontWeight: 700, fontSize: '15px' }}>{topSpender.name || 'Unknown'}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>₹{topSpender.total_spent?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
            </div>
          )}
        </div>

        {/* Search */}
        <input className="nb-input" placeholder="Search by name or phone..." value={search}
          onChange={e => setSearch(e.target.value)} style={{ maxWidth: '360px', marginBottom: '16px' }} />

        {/* Customer list */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {filtered.map(c => (
            <div key={c.id} className="nb-card" style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
              <div style={{ width: '40px', height: '40px', background: 'var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)', fontFamily: 'var(--font-display)', fontSize: '18px', flexShrink: 0 }}>
                {(c.name || '?')[0].toUpperCase()}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '14px' }}>{c.name || 'Anonymous'}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                  <Phone size={10} /> {c.phone}
                </div>
              </div>
              <div style={{ display: 'flex', gap: '16px', fontSize: '12px' }}>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '15px' }}>{c.total_visits}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '10px', fontFamily: 'var(--font-mono)' }}>VISITS</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '15px' }}>₹{c.total_spent?.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '10px', fontFamily: 'var(--font-mono)' }}>SPENT</div>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '15px', color: 'var(--accent-4)' }}>{c.loyalty_points}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '10px', fontFamily: 'var(--font-mono)' }}>POINTS</div>
                </div>
              </div>
              {c.last_visit && (
                <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', textAlign: 'right', flexShrink: 0 }}>
                  {formatDistanceToNow(new Date(c.last_visit), { addSuffix: true })}
                </div>
              )}
            </div>
          ))}
          {filtered.length === 0 && (
            <div style={{ padding: '40px', textAlign: 'center', border: '2px dashed var(--border)', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
              {search ? 'No customers found' : 'Customers appear here after bills are generated with phone numbers'}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
