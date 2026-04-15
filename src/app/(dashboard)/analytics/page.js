'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import { analyticsService } from '@/services/analyticsService'
import PageHeader from '@/components/layout/PageHeader'
import StatCard from '@/components/ui/StatCard'
import Loading from '@/components/ui/Loading'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import { TrendingUp, IndianRupee, Receipt, CreditCard } from 'lucide-react'

const COLORS = ['#00E676', '#7B6EF6', '#FF6B8B', '#2AA4F4', '#FF9500']

export default function AnalyticsPage() {
  const { restaurant, loading: appLoading } = useApp()
  const [stats, setStats] = useState(null)
  const [trend, setTrend] = useState([])
  const [payBreakdown, setPayBreakdown] = useState([])
  const [period, setPeriod] = useState(7)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!restaurant?.id) {
      setLoading(false)
      return
    }

    const load = async () => {
      try {
        const [s, t, p] = await Promise.all([
          analyticsService.getDashboardStats(restaurant.id),
          analyticsService.getRevenueTrend(restaurant.id, period),
          analyticsService.getPaymentMethodBreakdown(restaurant.id),
        ])
        setStats(s)
        setTrend(t)
        setPayBreakdown(p)
      } catch (err) {
        console.error('Analytics load error:', err)
        setStats(null)
        setTrend([])
        setPayBreakdown([])
      } finally {
        setLoading(false)
      }
    }

    load()
    const interval = setInterval(load, 30000)
    return () => clearInterval(interval)
  }, [restaurant?.id, period])

  const fmt = n => `₹${(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 0 })}`

  if (appLoading) {
    return (
      <div>
        <PageHeader title="ANALYTICS" subtitle="Preparing insights workspace" />
        <div className="content-wrap">
          <div className="nb-card" style={{ padding: '32px' }}>
            <Loading message="Loading revenue and payment insights..." />
          </div>
        </div>
      </div>
    )
  }

  if (!restaurant?.id) {
    return (
      <div>
        <PageHeader title="ANALYTICS" subtitle="Restaurant setup in progress" />
        <div className="content-wrap">
          <div className="nb-card" style={{ padding: '32px' }}>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: '#6B6B6B', fontWeight: 500 }}>
              Analytics will appear automatically once restaurant context and bills data are available.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.08 }
    }
  }

  return (
    <div style={{ paddingBottom: '40px' }}>
      <PageHeader
        title="ANALYTICS"
        subtitle="Business performance insights"
        action={
          <div style={{ display: 'flex', gap: '8px' }}>
            {[7, 14, 30].map(d => (
              <button
                key={d}
                className={`nb-btn ${period === d ? 'nb-btn-dark' : ''}`}
                style={{
                  padding: '10px 16px',
                  fontSize: '12px',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.04em',
                  background: period === d ? '#7B6EF6' : '#FFFFFF',
                  color: period === d ? '#FFFFFF' : '#0A0A0A',
                  border: period === d ? 'none' : '1.5px solid #E5E5E5',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onClick={() => setPeriod(d)}
              >
                {d}D
              </button>
            ))}
          </div>
        }
      />

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        style={{ padding: '32px 40px', display: 'flex', flexDirection: 'column', gap: '32px' }}>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="nb-card" style={{ height: '160px', background: '#F5F5F5', opacity: 0.5, animation: 'pulse 2s infinite' }} />
            ))}
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <motion.div
              variants={container}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '20px'
              }}>
              <StatCard
                label="Today's Revenue"
                value={fmt(stats?.todayRevenue)}
                sublabel="Gross sales today"
                color="#00E676"
                icon={IndianRupee}
                delay={0}
              />
              <StatCard
                label="Orders Today"
                value={stats?.totalOrders || 0}
                sublabel="Bills generated"
                color="#7B6EF6"
                icon={Receipt}
                delay={1}
              />
              <StatCard
                label="Avg Bill Value"
                value={fmt(stats?.avgBillValue)}
                sublabel="Per table average"
                color="#2AA4F4"
                icon={TrendingUp}
                delay={2}
              />
              <StatCard
                label="Active Tables"
                value={stats?.activeTables || 0}
                sublabel="Currently occupied"
                color="#FF9500"
                icon={CreditCard}
                delay={3}
              />
            </motion.div>

            {/* Charts Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '28px' }}>
              {/* Revenue Trend Chart */}
              <motion.div
                variants={{ hidden: { opacity: 0, scale: 0.98 }, show: { opacity: 1, scale: 1 } }}
                className="nb-card"
                style={{
                  padding: '28px',
                  background: '#FFFFFF',
                  border: '1.5px solid #E5E5E5',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px'
                }}>
                <h2 style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '18px',
                  fontWeight: 800,
                  color: '#0A0A0A',
                  letterSpacing: '-0.01em',
                  margin: 0
                }}>
                  REVENUE — LAST {period} DAYS
                </h2>

                {trend.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={trend} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" opacity={0.5} vertical={false} />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12, fontFamily: 'Montserrat', fill: '#6B6B6B', fontWeight: 500 }}
                        axisLine={{ stroke: '#E5E5E5', strokeWidth: 1 }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 12, fontFamily: 'Montserrat', fill: '#6B6B6B', fontWeight: 500 }}
                        axisLine={{ stroke: '#E5E5E5', strokeWidth: 1 }}
                        tickLine={false}
                        tickFormatter={v => `₹${v / 1000}k`}
                      />
                      <Tooltip
                        formatter={(v) => [fmt(v), 'Revenue']}
                        contentStyle={{
                          background: '#FFFFFF',
                          border: '1.5px solid #E5E5E5',
                          borderRadius: 10,
                          fontFamily: 'Montserrat',
                          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                          padding: '12px 16px'
                        }}
                        labelStyle={{ color: '#0A0A0A', fontWeight: 600 }}
                      />
                      <Line
                        type="monotone"
                        dataKey="revenue"
                        stroke="#00E676"
                        strokeWidth={3}
                        dot={{ fill: '#00E676', r: 5, strokeWidth: 2, stroke: '#FFFFFF' }}
                        activeDot={{ r: 7 }}
                        isAnimationActive={true}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{
                    height: 280,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '16px',
                    border: '2px dashed #E5E5E5',
                    background: '#FAFAFA',
                    borderRadius: '10px'
                  }}>
                    <div style={{ fontSize: '32px' }}>📊</div>
                    <div style={{ color: '#6B6B6B', fontFamily: 'var(--font-body)', fontSize: '14px', textAlign: 'center', fontWeight: 500 }}>
                      Insufficient data to generate trends.
                      <br />
                      Start billing to see growth charts.
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Payment Mix Chart */}
              <motion.div
                variants={{ hidden: { opacity: 0, x: 20 }, show: { opacity: 1, x: 0 } }}
                className="nb-card"
                style={{
                  padding: '28px',
                  background: '#FFFFFF',
                  border: '1.5px solid #E5E5E5',
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                <h2 style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: '18px',
                  fontWeight: 800,
                  color: '#0A0A0A',
                  letterSpacing: '-0.01em',
                  margin: 0,
                  marginBottom: '20px'
                }}>
                  PAYMENT MIX
                </h2>

                {payBreakdown.length > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height={200}>
                      <PieChart>
                        <Pie
                          data={payBreakdown}
                          dataKey="total"
                          nameKey="method"
                          cx="50%"
                          cy="50%"
                          outerRadius={75}
                          strokeWidth={2}
                          stroke="#FFFFFF"
                        >
                          {payBreakdown.map((_, i) => (
                            <Cell key={`cell-${i}`} fill={COLORS[i % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip
                          formatter={(v) => [fmt(v), 'Revenue']}
                          contentStyle={{
                            background: '#FFFFFF',
                            border: '1.5px solid #E5E5E5',
                            borderRadius: 10,
                            fontFamily: 'Montserrat',
                            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)'
                          }}
                          labelStyle={{ color: '#0A0A0A', fontWeight: 600 }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '20px' }}>
                      {payBreakdown.map((item, i) => (
                        <div key={item.method} style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          padding: '8px 12px',
                          background: '#FAFAFA',
                          borderRadius: '8px',
                          border: '1px solid #E5E5E5'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div style={{
                              width: '12px',
                              height: '12px',
                              background: COLORS[i % COLORS.length],
                              borderRadius: '3px'
                            }} />
                            <span style={{
                              textTransform: 'uppercase',
                              fontFamily: 'var(--font-body)',
                              fontSize: '12px',
                              fontWeight: 700,
                              color: '#0A0A0A',
                              letterSpacing: '0.04em'
                            }}>
                              {item.method}
                            </span>
                          </div>
                          <span style={{
                            fontFamily: 'var(--font-body)',
                            fontWeight: 800,
                            fontSize: '13px',
                            color: '#0A0A0A'
                          }}>
                            {fmt(item.total)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div style={{
                    textAlign: 'center',
                    color: '#6B6B6B',
                    fontFamily: 'var(--font-body)',
                    fontSize: '14px',
                    padding: '60px 20px',
                    fontWeight: 500
                  }}>
                    No payment data available yet
                  </div>
                )}
              </motion.div>
            </div>
          </>
        )}
      </motion.div>
    </div>
  )
}
