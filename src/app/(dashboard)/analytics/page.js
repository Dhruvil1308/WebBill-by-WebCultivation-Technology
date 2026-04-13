'use client'
import { useState, useEffect } from 'react'
import { useApp } from '@/context/AppContext'
import { analyticsService } from '@/services/analyticsService'
import PageHeader from '@/components/layout/PageHeader'
import StatCard from '@/components/ui/StatCard'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { TrendingUp, IndianRupee, Receipt, CreditCard } from 'lucide-react'

const COLORS = ['#FFE500', '#00FF88', '#FF3B3B', '#7C3AED', '#FF6B00']

export default function AnalyticsPage() {
  const { restaurant } = useApp()
  const [stats, setStats] = useState(null)
  const [trend, setTrend] = useState([])
  const [payBreakdown, setPayBreakdown] = useState([])
  const [period, setPeriod] = useState(7)

  useEffect(() => {
    if (!restaurant?.id) return
    const load = async () => {
      const [s, t, p] = await Promise.all([
        analyticsService.getDashboardStats(restaurant.id),
        analyticsService.getRevenueTrend(restaurant.id, period),
        analyticsService.getPaymentMethodBreakdown(restaurant.id),
      ])
      setStats(s); setTrend(t); setPayBreakdown(p)
    }
    load()
  }, [restaurant?.id, period])

  const fmt = n => `₹${(n||0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}`

  if (!restaurant?.id) {
    return (
      <div>
        <PageHeader title="ANALYTICS" subtitle="Restaurant setup is loading" />
        <div style={{ padding: '24px 32px' }}>
          <div className="nb-card" style={{ padding: '20px' }}>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
              Analytics will appear automatically once restaurant context and bills data are available.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <PageHeader title="ANALYTICS" subtitle="Business performance insights"
        action={
          <div style={{ display: 'flex', gap: '6px' }}>
            {[7, 14, 30].map(d => (
              <button key={d} className={`nb-btn ${period === d ? 'nb-btn-dark' : ''}`} style={{ padding: '6px 14px', fontSize: '12px' }}
                onClick={() => setPeriod(d)}>{d}D</button>
            ))}
          </div>
        }
      />
      <div style={{ padding: '24px 32px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        {/* Stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '16px' }}>
          <StatCard label="Today's Revenue" value={fmt(stats?.todayRevenue)} color="#FFFBEB" icon={IndianRupee} />
          <StatCard label="Orders Today" value={stats?.totalOrders || 0} color="#F0FFF4" icon={Receipt} />
          <StatCard label="Avg Bill Value" value={fmt(stats?.avgBillValue)} color="#EFF6FF" icon={TrendingUp} />
          <StatCard label="Active Tables" value={stats?.activeTables || 0} color="#FFF1F2" icon={CreditCard} />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px' }}>
          {/* Revenue trend */}
          <div className="nb-card" style={{ padding: '20px' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '18px', marginBottom: '16px', letterSpacing: '0.04em' }}>
              REVENUE — LAST {period} DAYS
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <LineChart data={trend} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fontFamily: 'Space Mono' }} />
                <YAxis tick={{ fontSize: 10, fontFamily: 'Space Mono' }} tickFormatter={v => `₹${v/1000}k`} />
                <Tooltip formatter={v => [fmt(v), 'Revenue']}
                  contentStyle={{ border: '2px solid #0A0A0A', borderRadius: 0, fontFamily: 'Space Grotesk', boxShadow: '4px 4px 0 #0A0A0A' }} />
                <Line type="monotone" dataKey="revenue" stroke="#0A0A0A" strokeWidth={2} dot={{ fill: '#FFE500', strokeWidth: 2, r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Payment breakdown */}
          <div className="nb-card" style={{ padding: '20px' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '18px', marginBottom: '16px', letterSpacing: '0.04em' }}>PAYMENT MIX</div>
            {payBreakdown.length > 0 ? (
              <>
                <ResponsiveContainer width="100%" height={160}>
                  <PieChart>
                    <Pie data={payBreakdown} dataKey="total" nameKey="method" cx="50%" cy="50%" outerRadius={70} strokeWidth={2} stroke="#0A0A0A">
                      {payBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={v => [fmt(v), 'Revenue']}
                      contentStyle={{ border: '2px solid #0A0A0A', borderRadius: 0, fontFamily: 'Space Grotesk' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginTop: '12px' }}>
                  {payBreakdown.map((item, i) => (
                    <div key={item.method} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <div style={{ width: '10px', height: '10px', background: COLORS[i % COLORS.length], border: '1.5px solid #0A0A0A' }} />
                        <span style={{ textTransform: 'uppercase', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>{item.method}</span>
                      </div>
                      <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>{fmt(item.total)}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '12px', padding: '32px 0' }}>No data yet</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
