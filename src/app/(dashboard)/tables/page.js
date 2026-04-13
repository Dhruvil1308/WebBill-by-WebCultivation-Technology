'use client'
import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useApp } from '@/context/AppContext'
import { tableService } from '@/services/tableService'
import { orderService } from '@/services/orderService'
import { menuService } from '@/services/menuService'
import { supabase } from '@/services/supabase'
import PageHeader from '@/components/layout/PageHeader'
import Modal from '@/components/ui/Modal'
import toast from 'react-hot-toast'
import { Plus, Users, ShoppingCart, Send, Minus, Search } from 'lucide-react'

export default function TablesPage() {
  const { restaurant, profile } = useApp()
  const [tables, setTables] = useState([])
  const [selectedTable, setSelectedTable] = useState(null)
  const [menuItems, setMenuItems] = useState([])
  const [categories, setCategories] = useState([])
  const [cart, setCart] = useState([])
  const [activeCategory, setActiveCategory] = useState(null)
  const [orderModal, setOrderModal] = useState(false)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [search, setSearch] = useState('')

  const loadData = useCallback(async () => {
    if (!restaurant?.id) return
    try {
      const [t, m, c] = await Promise.all([
        tableService.getTables(restaurant.id),
        menuService.getAvailableItems(restaurant.id),
        menuService.getCategories(restaurant.id),
      ])
      setTables(t); setMenuItems(m); setCategories(c)
      if (c.length > 0 && !activeCategory) setActiveCategory(c[0].id)
    } finally { setLoading(false) }
  }, [restaurant?.id, activeCategory])

  useEffect(() => {
    if (!restaurant?.id) {
      setLoading(false)
      return
    }
    loadData()
    const sub = tableService.subscribeToTables(restaurant.id, loadData)
    return () => supabase.removeChannel(sub)
  }, [restaurant?.id, loadData])

  if (!restaurant?.id) {
    return (
      <div>
        <PageHeader title="FLOOR MANAGEMENT" subtitle="Restaurant setup is loading" />
        <div style={{ padding: '24px 32px' }}>
          <div className="nb-card" style={{ padding: '20px' }}>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
              Restaurant context is not available yet. Refresh once, then retry table operations.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const openTable = (table) => {
    setSelectedTable(table)
    setCart([])
    setOrderModal(true)
  }

  const addToCart = (item) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === item.id)
      if (existing) return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i)
      return [...prev, { ...item, quantity: 1 }]
    })
  }

  const removeFromCart = (itemId) => {
    setCart(prev => {
      const existing = prev.find(i => i.id === itemId)
      if (existing?.quantity === 1) return prev.filter(i => i.id !== itemId)
      return prev.map(i => i.id === itemId ? { ...i, quantity: i.quantity - 1 } : i)
    })
  }

  const sendOrder = async () => {
    if (cart.length === 0) { toast.error('Add items to cart first'); return }
    setSending(true)
    try {
      await orderService.createOrder({
        restaurantId: restaurant.id,
        tableId: selectedTable.id,
        waiterId: profile.id,
        items: cart,
      })
      toast.success(`Order sent for Table ${selectedTable.table_number}!`)
      setOrderModal(false)
      setCart([])
      loadData()
    } catch (err) {
      toast.error(err.message)
    } finally { setSending(false) }
  }

  const cartTotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const filteredItems = menuItems.filter(item =>
    (activeCategory ? item.category_id === activeCategory : true) &&
    (search ? item.name.toLowerCase().includes(search.toLowerCase()) : true)
  )

  const statusColors = { 
    free: 'var(--accent-2)', 
    active: 'var(--accent)', 
    billed: 'var(--accent-3)' 
  }

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } }
  }

  return (
    <div style={{ paddingBottom: '40px' }}>
      <PageHeader
        title="FLOOR MANAGEMENT"
        subtitle={`${tables.filter(t => t.status === 'active').length} tables occupied · ${tables.filter(t => t.status === 'free').length} available`}
        action={
          <div style={{ display: 'flex', gap: '8px' }}>
            {['FREE', 'ACTIVE', 'BILLED'].map((label) => (
              <span key={label} className="nb-badge" style={{ 
                background: statusColors[label.toLowerCase()],
                color: label === 'BILLED' ? '#fff' : 'var(--text)'
              }}>{label}</span>
            ))}
          </div>
        }
      />
      
      <div style={{ padding: '24px 32px' }}>
        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '16px' }}>
            {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="nb-card" style={{ height: '140px', background: 'var(--surface)', opacity: 0.5, animation: 'pulse 2s infinite' }} />)}
          </div>
        ) : (
          <motion.div 
            variants={container}
            initial="hidden"
            animate="show"
            className="table-grid"
          >
            {tables.map(table => (
              <motion.div 
                variants={{ hidden: { opacity: 0, scale: 0.9 }, show: { opacity: 1, scale: 1 } }}
                key={table.id} 
                className={`table-cell ${table.status}`}
                onClick={() => table.status !== 'billed' && openTable(table)}
                style={{ 
                  background: table.status === 'free' ? 'var(--surface)' : statusColors[table.status],
                  borderStyle: table.status === 'free' ? 'dashed' : 'solid',
                  cursor: table.status === 'billed' ? 'not-allowed' : 'pointer',
                  padding: '20px'
                }}
              >
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '42px', letterSpacing: '0.04em', lineHeight: 1 }}>
                  {table.table_number}
                </div>
                <div style={{ fontSize: '12px', fontWeight: 700, fontFamily: 'var(--font-mono)', textTransform: 'uppercase', marginTop: '4px', letterSpacing: '0.05em' }}>
                  {table.status}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontFamily: 'var(--font-mono)', marginTop: '12px', opacity: 0.8 }}>
                  <Users size={12} /> {table.capacity} SEATS
                </div>
                {table.section && (
                  <div className="nb-badge" style={{ position: 'absolute', top: '8px', right: '8px', fontSize: '10px', background: 'var(--border)', color: 'var(--bg)', border: 'none' }}>
                    {table.section}
                  </div>
                )}
                {table.status === 'active' && (
                  <div className="pulse-border" style={{ position: 'absolute', inset: -2, border: '3px solid var(--accent-3)', zIndex: -1 }} />
                )}
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {orderModal && (
          <Modal open={orderModal} onClose={() => { setOrderModal(false); setCart([]) }}
            title={`TABLE ${selectedTable?.table_number} — NEW ORDER`} width="920px">
            {selectedTable && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: '32px' }}>
                {/* Menu Panel */}
                <div>
                  <div style={{ position: 'relative', marginBottom: '16px' }}>
                    <Search size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                    <input 
                      className="nb-input" 
                      placeholder="Find dishes, drinks..." 
                      value={search}
                      onChange={e => setSearch(e.target.value)} 
                      style={{ paddingLeft: '44px' }}
                    />
                  </div>
                  
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
                    {categories.map(cat => (
                      <button 
                        key={cat.id} 
                        className={`nb-btn ${activeCategory === cat.id ? 'nb-btn-dark' : ''}`}
                        style={{ fontSize: '13px', padding: '8px 16px' }}
                        onClick={() => { setActiveCategory(cat.id); setSearch('') }}>
                        {cat.icon} {cat.name}
                      </button>
                    ))}
                  </div>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(180px,1fr))', gap: '12px', maxHeight: '480px', overflowY: 'auto', padding: '4px' }}>
                    {filteredItems.map(item => {
                      const inCart = cart.find(i => i.id === item.id)
                      return (
                        <motion.div 
                          layout
                          key={item.id} 
                          className="nb-card" 
                          style={{ padding: '16px', cursor: 'pointer', background: inCart ? 'var(--accent-2)' : 'var(--surface)' }}
                          onClick={() => addToCart(item)}
                          whileTap={{ scale: 0.95 }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                            <span style={{ fontSize: '14px', fontWeight: 700, lineHeight: 1.2 }}>{item.name}</span>
                            <div style={{ 
                              width: '10px', 
                              height: '10px', 
                              border: '1.5px solid var(--border)',
                              background: item.is_veg ? '#00FF88' : '#FF3B3B', 
                              borderRadius: '2px'
                            }} />
                          </div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontFamily: 'var(--font-mono)', fontSize: '15px', fontWeight: 800 }}>₹{item.price}</span>
                            {inCart && (
                              <div className="nb-badge" style={{ background: 'var(--border)', color: 'var(--bg)', border: 'none', fontSize: '10px' }}>
                                ×{inCart.quantity}
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )
                    })}
                  </div>
                </div>

                {/* Cart Panel */}
                <div style={{ display: 'flex', flexDirection: 'column', height: '100%', minHeight: '500px' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: '24px', letterSpacing: '0.04em', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <ShoppingCart size={20} /> MY TICKET
                  </div>
                  
                  <div style={{ flex: 1, overflowY: 'auto' }}>
                    {cart.length === 0 ? (
                      <div style={{ 
                        padding: '48px 24px', 
                        textAlign: 'center', 
                        border: '3px dashed var(--border)', 
                        background: 'var(--bg)',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '12px'
                      }}>
                        <div style={{ fontSize: '32px' }}>🛒</div>
                        <p style={{ fontSize: '13px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                          Select items from the menu to start order
                        </p>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {cart.map(item => (
                          <motion.div 
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            key={item.id} 
                            className="nb-card-flat" 
                            style={{ padding: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--surface)' }}
                          >
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: '13px', fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{item.name}</div>
                              <div style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>₹{item.price}</div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginLeft: '12px' }}>
                              <button className="nb-btn" style={{ padding: '4px 8px' }} onClick={() => removeFromCart(item.id)}><Minus size={12} /></button>
                              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '15px', fontWeight: 800, minWidth: '24px', textAlign: 'center' }}>{item.quantity}</span>
                              <button className="nb-btn nb-btn-green" style={{ padding: '4px 8px' }} onClick={() => addToCart(item)}><Plus size={12} /></button>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                  </div>

                  {cart.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="nb-card" 
                      style={{ padding: '20px', background: 'var(--accent)', marginTop: '24px' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', alignItems: 'flex-end' }}>
                        <span style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', fontWeight: 700 }}>CHECK TOTAL</span>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontFamily: 'var(--font-display)', fontSize: '32px', lineHeight: 1 }}>₹{cartTotal.toFixed(0)}</span>
                        </div>
                      </div>
                      <button 
                        className="nb-btn nb-btn-dark" 
                        style={{ width: '100%', padding: '16px', fontSize: '16px' }} 
                        onClick={sendOrder} 
                        disabled={sending}
                      >
                        <Send size={18} />
                        {sending ? 'COMMITTING...' : 'SEND TO KITCHEN'}
                      </button>
                    </motion.div>
                  )}
                </div>
              </div>
            )}
          </Modal>
        )}
      </AnimatePresence>
    </div>
  )
}

