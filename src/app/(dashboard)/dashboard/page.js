'use client'
import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { useApp } from '@/context/AppContext'
import { analyticsService } from '@/services/analyticsService'
import { orderService } from '@/services/orderService'
import StatCard from '@/components/ui/StatCard'
import PageHeader from '@/components/layout/PageHeader'
import Loading from '@/components/ui/Loading'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { TrendingUp, Receipt, Users, UtensilsCrossed, IndianRupee } from 'lucide-react'

export default function DashboardPage() {
  const { restaurant, loading: appLoading } = useApp()
  const router = useRouter()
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
        setStats(s)
        setTrend(t)
        setActiveOrders(ao)
      } catch {
        setStats(null)
        setTrend([])
        setActiveOrders([])
      } finally {
        setLoading(false)
      }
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
      transition: { staggerChildren: 0.08 }
    }
  }

  if (appLoading) {
    return (
      <div>
        <PageHeader title="OPERATIONS OVERVIEW" subtitle="Preparing your workspace" />
        <div className="content-wrap">
          <div className="nb-card" style={{ padding: '32px' }}>
            <Loading message="Loading dashboard data..." />
          </div>
        </div>
      </div>
    )
  }

  if (!restaurant?.id) {
    return (
      <div>
        <PageHeader title="OPERATIONS OVERVIEW" subtitle="Restaurant setup in progress" />
        <div className="content-wrap">
          <div className="nb-card" style={{ padding: '32px' }}>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: '#6B6B6B', fontWeight: 500 }}>
              Owner profile is connected, but restaurant context is still syncing. Please wait a moment.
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
        style={{
          padding: '32px 40px',
          display: 'flex',
          flexDirection: 'column',
          gap: '32px'
        }}>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
            {[1, 2, 3, 4, 5].map(i => (
              <div
                key={i}
                className="nb-card"
                style={{
                  height: '160px',
                  background: '#F5F5F5',
                  opacity: 0.5,
                  animation: 'pulse 2s infinite'
                }}
              />
            ))}
          </div>
        ) : (
          <>
            {/* Stats Grid */}
            <motion.div
              variants={container}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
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
                color="#5A4FD6"
                icon={TrendingUp}
                delay={2}
              />
              <StatCard
                label="Active Tables"
                value={stats?.activeTables || 0}
                sublabel="Currently occupied"
                color="#2AA4F4"
                icon={UtensilsCrossed}
                delay={3}
              />
              <StatCard
                label="Total Customers"
                value={stats?.totalCustomers || 0}
                sublabel="In your database"
                color="#FF9500"
                icon={Users}
                delay={4}
              />
            </motion.div>

            {/* Main Content Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: '28px' }}>

              {/* Revenue Chart Section */}
              <motion.div
                variants={{ hidden: { opacity: 0, scale: 0.98 }, show: { opacity: 1, scale: 1 } }}
                className="nb-card"
                style={{
                  padding: '28px',
                  background: '#FFFFFF',
                  border: '1.5px solid #E5E5E5',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '24px'
                }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h2 style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '18px',
                    fontWeight: 800,
                    color: '#0A0A0A',
                    letterSpacing: '-0.01em',
                    margin: 0
                  }}>
                    7-DAY PERFORMANCE
                  </h2>
                  <div className="nb-badge" style={{
                    background: '#00E676',
                    color: '#0A0A0A',
                    fontWeight: 700,
                    fontSize: '11px',
                    padding: '6px 12px'
                  }}>
                    Live Data
                  </div>
                </div>

                {trend.length > 0 ? (
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={trend} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E5E5" opacity={0.5} vertical={false} />
                      <XAxis
                        dataKey="date"
                        axisLine={{ stroke: '#E5E5E5', strokeWidth: 1 }}
                        tickLine={false}
                        tick={{ fontSize: 12, fontFamily: 'Montserrat', fill: '#6B6B6B', fontWeight: 500 }}
                      />
                      <YAxis
                        axisLine={{ stroke: '#E5E5E5', strokeWidth: 1 }}
                        tickLine={false}
                        tick={{ fontSize: 12, fontFamily: 'Montserrat', fill: '#6B6B6B', fontWeight: 500 }}
                        tickFormatter={v => `₹${v / 1000}k`}
                      />
                      <Tooltip
                        cursor={{ fill: '#00E676', opacity: 0.1 }}
                        formatter={(v) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']}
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
                      <Bar dataKey="revenue" fill="#00E676" stroke="none" radius={6} isAnimationActive={true} />
                    </BarChart>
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

              {/* Real-time Order Stream */}
              <motion.div
                variants={{ hidden: { opacity: 0, x: 20 }, show: { opacity: 1, x: 0 } }}
                className="nb-card"
                style={{
                  padding: '28px',
                  background: '#FFFFFF',
                  border: '1.5px solid #E5E5E5',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '20px'
                }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{
                      width: '10px',
                      height: '10px',
                      background: '#FF6B8B',
                      borderRadius: '50%',
                      animation: 'pulse 1.5s infinite'
                    }} />
                    <h2 style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '18px',
                      fontWeight: 800,
                      color: '#0A0A0A',
                      letterSpacing: '-0.01em',
                      margin: 0
                    }}>
                      LIVE ORDERS
                    </h2>
                  </div>
                  <span className="nb-badge" style={{
                    background: '#0A0A0A',
                    color: '#FFFFFF',
                    fontWeight: 700,
                    fontSize: '11px',
                    padding: '6px 12px'
                  }}>
                    {activeOrders.filter(o => o.status !== 'served').length} ACTIVE
                  </span>
                </div>

                <div style={{
                  flex: 1,
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  maxHeight: '260px'
                }}>
                  {activeOrders.filter(o => o.status !== 'served').length === 0 ? (
                    <div style={{
                      padding: '40px 20px',
                      textAlign: 'center',
                      border: '2px dashed #E5E5E5',
                      background: '#FAFAFA',
                      borderRadius: '10px'
                    }}>
                      <p style={{ fontSize: '14px', color: '#6B6B6B', fontFamily: 'var(--font-body)', fontWeight: 500, margin: 0 }}>
                        Kitchen is currently quiet...
                      </p>
                    </div>
                  ) : (
                    activeOrders.filter(o => o.status !== 'served').slice(0, 10).map((order, idx) => (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.05 }}
                        key={order.id}
                        className="nb-card-flat"
                        style={{
                          padding: '14px 16px',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          background: '#FAFAFA',
                          border: '1px solid #E5E5E5',
                          borderRadius: '10px'
                        }}>
                        <div>
                          <div style={{
                            fontSize: '14px',
                            fontWeight: 700,
                            color: '#0A0A0A',
                            fontFamily: 'var(--font-body)',
                            marginBottom: '4px'
                          }}>
                            Table {order.restaurant_tables?.table_number}
                          </div>
                          <div style={{
                            fontSize: '12px',
                            color: '#6B6B6B',
                            fontFamily: 'var(--font-body)',
                            fontWeight: 500
                          }}>
                            {order.order_items?.length || 0} items • {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </div>
                        <span className="nb-badge" style={{
                          background:
                            order.status === 'pending' ? '#E5E5E5' :
                              order.status === 'preparing' ? '#2AA4F4' :
                                order.status === 'ready' ? '#00E676' : '#00E676',
                          color:
                            order.status === 'pending' ? '#0A0A0A' : '#FFFFFF',
                          fontWeight: 700,
                          fontSize: '11px',
                          padding: '6px 10px',
                          textTransform: 'capitalize'
                        }}>
                          {order.status}
                        </span>
                      </motion.div>
                    ))
                  )}
                </div>

                <button
                  className="nb-btn nb-btn-dark"
                  style={{
                    marginTop: 'auto',
                    width: '100%',
                    fontSize: '14px',
                    fontWeight: 700,
                    padding: '12px 16px',
                    background: '#7B6EF6',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onClick={() => router.push('/kitchen')}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#6B5FE6'
                    e.currentTarget.style.transform = 'translateY(-2px)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = '#7B6EF6'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}>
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

