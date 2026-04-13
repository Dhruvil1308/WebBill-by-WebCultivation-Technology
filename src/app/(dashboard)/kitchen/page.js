'use client'
import { useState, useEffect, useCallback } from 'react'
import { useApp } from '@/context/AppContext'
import { orderService } from '@/services/orderService'
import { supabase } from '@/services/supabase'
import PageHeader from '@/components/layout/PageHeader'
import toast from 'react-hot-toast'
import { ChefHat, Clock, CheckCircle, Flame } from 'lucide-react'
import { formatDistanceToNow } from 'date-fns'

const STATUSES = ['pending', 'preparing', 'ready', 'served']
const STATUS_LABELS = { pending: 'NEW ORDERS', preparing: 'PREPARING', ready: 'READY', served: 'SERVED' }
const STATUS_COLORS = { pending: '#FFF1F2', preparing: '#FFFBEB', ready: '#F0FFF4', served: '#F5F3FF' }
const STATUS_ACCENT = { pending: 'var(--accent-3)', preparing: 'var(--accent-5)', ready: 'var(--accent-2)', served: 'var(--accent-4)' }

export default function KitchenPage() {
  const { restaurant } = useApp()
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

  if (!restaurant?.id) {
    return (
      <div>
        <PageHeader title="KITCHEN DISPLAY" subtitle="Restaurant setup is loading" />
        <div style={{ padding: '24px 32px' }}>
          <div className="nb-card" style={{ padding: '20px' }}>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
              Kitchen board will sync after restaurant context is ready.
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
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '8px', height: '8px', background: 'var(--accent-2)', borderRadius: '50%', animation: 'pulse 1s infinite' }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>LIVE SYNC</span>
          </div>
        }
      />
      <div style={{ padding: '24px', display: 'flex', gap: '16px', overflowX: 'auto', minHeight: 'calc(100vh - 88px)', alignItems: 'flex-start' }}>
        {STATUSES.slice(0, 3).map(status => (
          <div key={status} className="kds-column" style={{ minWidth: '280px', flex: '0 0 280px' }}>
            <div className="kds-header" style={{ background: STATUS_COLORS[status], borderBottom: `2px solid ${STATUS_ACCENT[status]}` }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ color: STATUS_ACCENT[status] }}>{STATUS_LABELS[status]}</span>
                <span className="nb-badge" style={{ background: STATUS_ACCENT[status], color: status === 'preparing' || status === 'ready' ? '#0A0A0A' : '#fff', borderColor: STATUS_ACCENT[status] }}>
                  {ordersByStatus[status]?.length || 0}
                </span>
              </div>
            </div>
            <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px', minHeight: '200px' }}>
              {(ordersByStatus[status] || []).map(order => (
                <div key={order.id} className="nb-card animate-in"
                  style={{ padding: '12px', background: STATUS_COLORS[status], borderLeft: `4px solid ${STATUS_ACCENT[status]}` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '20px', letterSpacing: '0.04em' }}>
                      T-{order.restaurant_tables?.table_number}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                      <Clock size={10} />
                      {formatDistanceToNow(new Date(order.created_at), { addSuffix: false })}
                    </div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '10px' }}>
                    {(order.order_items || []).map(item => (
                      <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', padding: '4px 0', borderBottom: '1px solid rgba(10,10,10,0.08)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ width: '6px', height: '6px', borderRadius: '1px', background: item.menu_items?.is_veg ? '#00FF88' : '#FF3B3B', flexShrink: 0 }} />
                          <span>{item.menu_items?.name}</span>
                        </div>
                        <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700 }}>×{item.quantity}</span>
                      </div>
                    ))}
                  </div>
                  {order.notes && (
                    <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--accent-5)', padding: '4px 8px', background: 'rgba(255,107,0,0.1)', border: '1px solid var(--accent-5)', marginBottom: '8px' }}>
                      📝 {order.notes}
                    </div>
                  )}
                  {status !== 'served' && (
                    <button className="nb-btn" style={{ width: '100%', padding: '8px', fontSize: '12px', background: STATUS_ACCENT[status], color: status === 'preparing' ? '#0A0A0A' : '#fff', borderColor: STATUS_ACCENT[status] }}
                      onClick={() => moveOrder(order.id, status)}>
                      {status === 'pending' && <><Flame size={12} /> Start Preparing</>}
                      {status === 'preparing' && <><CheckCircle size={12} /> Mark Ready</>}
                      {status === 'ready' && <><ChefHat size={12} /> Mark Served</>}
                    </button>
                  )}
                </div>
              ))}
              {(ordersByStatus[status] || []).length === 0 && (
                <div style={{ textAlign: 'center', padding: '32px 16px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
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
