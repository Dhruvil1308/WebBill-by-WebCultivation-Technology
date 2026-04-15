'use client'
import { useState, useEffect, useCallback } from 'react'
import { useApp } from '@/context/AppContext'
import { orderService } from '@/services/orderService'
import { supabase } from '@/services/supabase'
import PageHeader from '@/components/layout/PageHeader'
import Loading from '@/components/ui/Loading'
import toast from 'react-hot-toast'
import { ChefHat, Clock, CheckCircle, Flame } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

const STATUSES = ['pending', 'preparing', 'ready', 'served']
const STATUS_LABELS = { pending: 'NEW ORDERS', preparing: 'PREPARING', ready: 'READY', served: 'SERVED' }
const STATUS_COLORS = { pending: '#FFF1F2', preparing: '#FFFBEB', ready: '#F0FFF4', served: '#F5F3FF' }
const STATUS_ACCENT = { pending: 'var(--accent-3)', preparing: 'var(--accent-5)', ready: 'var(--accent-2)', served: 'var(--accent-4)' }

export default function KitchenPage() {
  const { restaurant, loading: appLoading } = useApp()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const loadOrders = useCallback(async () => {
    if (!restaurant?.id) return
    try {
      const data = await orderService.getActiveOrders(restaurant.id)
      setOrders(data || [])
    } finally { setLoading(false) }
  }, [restaurant?.id])

  useEffect(() => {
    if (!restaurant?.id) {
      setLoading(false)
      setOrders([])
      return
    }
    loadOrders()
    const sub = orderService.subscribeToOrders(restaurant?.id, loadOrders)
    return () => supabase.removeChannel(sub)
  }, [loadOrders, restaurant?.id])

  if (appLoading) {
    return (
      <div>
        <PageHeader title="KITCHEN DISPLAY" subtitle="Preparing live kitchen stream" />
        <div className="content-wrap">
          <div className="nb-card" style={{ padding: '32px' }}>
            <Loading message="Connecting to order stream..." />
          </div>
        </div>
      </div>
    )
  }

  if (!restaurant?.id) {
    return (
      <div>
        <PageHeader title="KITCHEN DISPLAY" subtitle="Restaurant setup in progress" />
        <div className="content-wrap">
          <div className="nb-card" style={{ padding: '32px' }}>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: '#6B6B6B', fontWeight: 500 }}>
              Kitchen board will sync as soon as restaurant context is ready.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const moveOrder = async (orderId, currentStatus) => {
    const nextIndex = STATUSES.indexOf(currentStatus) + 1
    if (nextIndex >= STATUSES.length) return
    const nextStatus = STATUSES[nextIndex]
    try {
      await orderService.updateOrderStatus(orderId, nextStatus)
      toast.success(`Order → ${nextStatus.toUpperCase()}`)
      loadOrders()
    } catch (err) { toast.error(err.message) }
  }

  const ordersByStatus = STATUSES.reduce((acc, s) => {
    acc[s] = orders.filter(o => o.status === s)
    return acc
  }, {})

  return (
    <div>
      <PageHeader
        title="KITCHEN DISPLAY"
        subtitle="Real-time order production board"
        action={
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{ width: '10px', height: '10px', background: '#7B6EF6', borderRadius: '50%', animation: 'pulse 1s infinite' }} />
            <span style={{ fontFamily: 'var(--font-body)', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.04em', color: '#0A0A0A' }}>LIVE SYNC</span>
          </div>
        }
      />
      <div style={{ padding: '32px 40px', display: 'flex', gap: '20px', overflowX: 'auto', minHeight: 'calc(100vh - 120px)', alignItems: 'flex-start' }}>
        {STATUSES.slice(0, 3).map(status => (
          <div key={status} className="kds-column" style={{ minWidth: '300px', flex: '0 0 300px', background: '#FFFFFF' }}>
            <div className="kds-header" style={{ background: STATUS_COLORS[status], borderBottom: `2px solid ${STATUS_ACCENT[status]}`, padding: '16px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: STATUS_ACCENT[status], fontWeight: 700, fontSize: '13px', textTransform: 'uppercase', letterSpacing: '0.06em', fontFamily: 'var(--font-body)' }}>
                  {STATUS_LABELS[status]}
                </span>
                <span className="nb-badge" style={{
                  background: STATUS_ACCENT[status],
                  color: status === 'preparing' || status === 'ready' ? '#0A0A0A' : '#FFFFFF',
                  border: 'none',
                  fontWeight: 700
                }}>
                  {ordersByStatus[status]?.length || 0}
                </span>
              </div>
            </div>
            <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', minHeight: '200px', overflowY: 'auto' }}>
              {(ordersByStatus[status] || []).map(order => (
                <div key={order.id} className="nb-card animate-in"
                  style={{
                    padding: '16px',
                    background: STATUS_COLORS[status],
                    border: `2px solid ${STATUS_ACCENT[status]}`,
                    borderLeft: `4px solid ${STATUS_ACCENT[status]}`
                  }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '24px', letterSpacing: '0.04em', fontWeight: 800, color: '#0A0A0A' }}>
                      T-{order.restaurant_tables?.table_number}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '12px', fontFamily: 'var(--font-body)', color: '#6B6B6B', fontWeight: 600 }}>
                      <Clock size={12} />
                      {formatDistanceToNow(new Date(order.created_at), { addSuffix: false })}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                    {(order.order_items || []).map(item => (
                      <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', padding: '6px 0', borderBottom: '1px solid rgba(10,10,10,0.08)', fontWeight: 500, color: '#0A0A0A' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
                          <span style={{ width: '8px', height: '8px', borderRadius: '1px', background: item.menu_items?.is_veg ? '#00E676' : '#FF6B8B', flexShrink: 0 }} />
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.menu_items?.name}</span>
                        </div>
                        <span style={{ fontFamily: 'var(--font-body)', fontWeight: 800, marginLeft: '8px', flexShrink: 0 }}>×{item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  {order.notes && (
                    <div style={{ fontSize: '12px', fontFamily: 'var(--font-body)', color: '#2AA4F4', padding: '8px 12px', background: 'rgba(42, 164, 244, 0.1)', border: '1px solid rgba(42, 164, 244, 0.2)', borderRadius: '8px', marginBottom: '12px', fontWeight: 600 }}>
                      📝 {order.notes}
                    </div>
                  )}
                  {status !== 'served' && (
                    <button className="nb-btn" style={{
                      width: '100%',
                      padding: '10px 12px',
                      fontSize: '13px',
                      background: STATUS_ACCENT[status],
                      color: status === 'preparing' || status === 'ready' ? '#0A0A0A' : '#FFFFFF',
                      border: 'none',
                      fontWeight: 700,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      transition: 'all 0.3s ease'
                    }}
                      onClick={() => moveOrder(order.id, status)}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'scale(1.02)'
                        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.15)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'scale(1)'
                        e.currentTarget.style.boxShadow = 'none'
                      }}>
                      {status === 'pending' && <><Flame size={14} /> Start Preparing</>}
                      {status === 'preparing' && <><CheckCircle size={14} /> Mark Ready</>}
                      {status === 'ready' && <><ChefHat size={14} /> Mark Served</>}
                    </button>
                  )}
                </div>
              ))}
              {(ordersByStatus[status] || []).length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px 20px', color: '#6B6B6B', fontFamily: 'var(--font-body)', fontSize: '13px', fontWeight: 500 }}>
                  No orders here
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
