'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import { analyticsService } from '@/services/analyticsService'
import { orderService } from '@/services/orderService'
import StatCard from '@/components/ui/StatCard'
import PageHeader from '@/components/layout/PageHeader'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { TrendingUp, Receipt, Users, UtensilsCrossed, IndianRupee } from 'lucide-react'

export default function DashboardPage() {
  const { restaurant } = useApp()
  const [stats, setStats] = useState(null)
  const [trend, setTrend] = useState([])
  const [activeOrders, setActiveOrders] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!restaurant?.id) {
      setLoading(false)
      setStats(null)
      setTrend([])
      setActiveOrders([])
      return
    }
    const load = async () => {
      try {
        const [s, t, ao] = await Promise.all([
          analyticsService.getDashboardStats(restaurant.id),
          analyticsService.getRevenueTrend(restaurant.id, 7),
          orderService.getActiveOrders(restaurant.id),
        ])
        setStats(s); setTrend(t); setActiveOrders(ao)
      } catch {
        setStats(null)
        setTrend([])
        setActiveOrders([])
      } finally { setLoading(false) }
    }
    load()
    const interval = setInterval(load, 30000)
    return () => clearInterval(interval)
  }, [restaurant?.id])

  const fmt = (n) => `₹${(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  }

  if (!restaurant?.id) {
    return (
      <div>
        <PageHeader title="OPERATIONS OVERVIEW" subtitle="Restaurant setup is loading" />
        <div style={{ padding: '24px 32px' }}>
          <div className="nb-card" style={{ padding: '20px' }}>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
              Owner profile is connected, but restaurant context is not ready yet. Please refresh once or sign out and sign in again.
            </p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ paddingBottom: '40px' }}>
      <PageHeader 
        title="OPERATIONS OVERVIEW" 
        subtitle={`${new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`} 
      />
      
      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        style={{ padding: '24px 32px' }}>
        
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '20px' }}>
            {[1,2,3,4].map(i => <div key={i} className="nb-card" style={{ height: '140px', background: 'var(--surface)', opacity: 0.5, animation: 'pulse 2s infinite' }} />)}
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '20px', marginBottom: '32px' }}>
              <StatCard label="Today's Revenue" value={fmt(stats?.todayRevenue)} sublabel="Gross sales today" color="var(--accent)" icon={IndianRupee} delay={1} />
              <StatCard label="Orders Today" value={stats?.totalOrders || 0} sublabel="Bills generated" color="var(--accent-2)" icon={Receipt} delay={2} />
              <StatCard label="Avg Bill Value" value={fmt(stats?.avgBillValue)} sublabel="Per table average" color="var(--accent-4)" icon={TrendingUp} delay={3} />
              <StatCard label="Active Tables" value={stats?.activeTables || 0} sublabel="Currently occupied" color="var(--accent-5)" icon={UtensilsCrossed} delay={4} />
              <StatCard label="Total Customers" value={stats?.totalCustomers || 0} sublabel="In your database" color="var(--bg)" icon={Users} delay={5} />
            </div>

            {/* Main Content Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '24px' }}>
              
              {/* Revenue Chart Section */}
              <motion.div 
                variants={{ hidden: { opacity: 0, scale: 0.98 }, show: { opacity: 1, scale: 1 } }}
                className="nb-card" 
                style={{ padding: '24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px', letterSpacing: '0.04em' }}>7-DAY PERFORMANCE</div>
                  <div className="nb-badge" style={{ background: 'var(--accent)' }}>Live Data</div>
                </div>
                
                {trend.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={trend} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" opacity={0.1} vertical={false} />
                      <XAxis 
                        dataKey="date" 
                        axisLine={{ stroke: 'var(--border)', strokeWidth: 2 }}
                        tickLine={false}
                        tick={{ fontSize: 11, fontFamily: 'Space Mono', fill: 'var(--text)' }} 
                      />
                      <YAxis 
                        axisLine={{ stroke: 'var(--border)', strokeWidth: 2 }}
                        tickLine={false}
                        tick={{ fontSize: 11, fontFamily: 'Space Mono', fill: 'var(--text)' }} 
                        tickFormatter={v => `₹${v/1000}k`} 
                      />
                      <Tooltip
                        cursor={{ fill: 'var(--bg)', opacity: 0.5 }}
                        formatter={(v) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']}
                        contentStyle={{ 
                          background: 'var(--surface)',
                          border: '3px solid var(--border)', 
                          borderRadius: 0, 
                          fontFamily: 'Space Grotesk', 
                          boxShadow: '4px 4px 0 var(--border)',
                          padding: '12px'
                        }}
                      />
                      <Bar dataKey="revenue" fill="var(--accent)" stroke="var(--border)" strokeWidth={2} radius={0} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ height: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '12px', border: '2px dashed var(--border)', background: 'var(--bg)' }}>
                    <div style={{ fontSize: '24px' }}>📊</div>
                    <div style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '13px', textAlign: 'center' }}>
                      Insufficient data to generate trends.<br/>Start billing to see growth charts.
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Real-time Order Stream */}
              <motion.div 
                variants={{ hidden: { opacity: 0, x: 20 }, show: { opacity: 1, x: 0 } }}
                className="nb-card" 
                style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <div style={{ width: '10px', height: '10px', background: 'var(--accent-3)', borderRadius: '50%', animation: 'pulse 1.5s infinite' }} />
                    <span style={{ fontFamily: 'var(--font-display)', fontSize: '20px', letterSpacing: '0.04em' }}>LIVE ORDERS</span>
                  </div>
                  <span className="nb-badge" style={{ background: 'var(--border)', color: 'var(--bg)' }}>{activeOrders.length} ACTIVE</span>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {activeOrders.length === 0 ? (
                    <div style={{ padding: '40px 20px', textAlign: 'center', border: '2px dashed var(--border)', background: 'var(--bg)' }}>
                      <p style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Kitchen is currently quiet...</p>
                    </div>
                  ) : (
                    activeOrders.slice(0, 10).map((order, idx) => (
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        key={order.id} 
                        className="nb-card-flat" 
                        style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'var(--surface)' }}>
                        <div>
                          <div style={{ fontSize: '14px', fontWeight: 700 }}>Table {order.restaurant_tables?.table_number}</div>
                          <div style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                            {order.order_items?.length || 0} items • {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                        <span className="nb-badge" style={{ 
                          background: order.status === 'pending' ? 'var(--bg)' : 
                                      order.status === 'preparing' ? 'var(--accent-5)' : 
                                      order.status === 'ready' ? 'var(--accent-2)' : 'var(--accent)',
                          color: (order.status === 'preparing') ? '#fff' : 'var(--text)'
                        }}>
                          {order.status}
                        </span>
                      </motion.div>
                    ))
                  )}
                </div>
                
                <button 
                  className="nb-btn nb-btn-dark" 
                  style={{ marginTop: '20px', width: '100%' }}
                  onClick={() => window.location.href = '/kitchen'}>
                  VIEW FULL KDS
                </button>
              </motion.div>

            </div>
          </>
        )}
      </motion.div>
    </div>
  )
}

