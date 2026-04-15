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
import Loading from '@/components/ui/Loading'
import toast from 'react-hot-toast'
import { Plus, Users, ShoppingCart, Send, Minus, Search, MapPin, Timer, UtensilsCrossed } from 'lucide-react'

export default function TablesPage() {
  const { restaurant, profile, loading: appLoading } = useApp()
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
  const [activeSection, setActiveSection] = useState('all')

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

  if (appLoading) {
    return (
      <div>
        <PageHeader title="FLOOR MANAGEMENT" subtitle="Preparing your restaurant floor map" />
        <div className="content-wrap">
          <div className="nb-card" style={{ padding: '32px' }}>
            <Loading message="Loading tables and menu data..." />
          </div>
        </div>
      </div>
    )
  }

  if (!restaurant?.id) {
    return (
      <div>
        <PageHeader title="FLOOR MANAGEMENT" subtitle="Restaurant setup in progress" />
        <div className="content-wrap">
          <div className="nb-card" style={{ padding: '32px' }}>
            <p style={{ fontFamily: 'var(--font-body)', fontSize: '14px', color: '#6B6B6B', fontWeight: 500 }}>
              Restaurant context is not available yet. We are still syncing your profile and restaurant details.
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
    free: '#F7FFF4', 
    active: '#F5F1FF', 
    billed: '#FFF0F4' 
  }

  const sectionDistanceLookup = {
    patio: '36m from kitchen',
    terrace: '44m from kitchen',
    family: '26m from kitchen',
    private: '31m from kitchen',
    main: '18m from kitchen',
    bar: '22m from kitchen',
    default: '24m from kitchen',
  }

  const groupedTables = tables.reduce((acc, table) => {
    const section = (table.section || 'Main Hall').trim()
    if (!acc[section]) acc[section] = []
    acc[section].push(table)
    return acc
  }, {})

  const sectionNames = Object.keys(groupedTables).sort((a, b) => a.localeCompare(b))
  const visibleSections = activeSection === 'all'
    ? sectionNames
    : sectionNames.filter(section => section === activeSection)

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.05 } }
  }

  return (
    <div style={{ paddingBottom: '40px' }}>
      <PageHeader
        title="FLOOR MANAGEMENT"
        subtitle={`${tables.filter(t => t.status === 'active').length} occupied · ${tables.filter(t => t.status === 'free').length} available · ${tables.length} total`}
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
      
      <div className="content-wrap">
        <div className="nb-card" style={{ padding: '14px 16px', marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <UtensilsCrossed size={16} />
            <div>
              <div style={{ fontWeight: 700, fontSize: '14px' }}>Dining Floor Zones</div>
              <div className="table-distance">Tap a zone to focus service routing and reduce run time</div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            <button className={`nb-btn ${activeSection === 'all' ? 'nb-btn-dark' : ''}`} style={{ padding: '8px 12px', fontSize: '12px' }} onClick={() => setActiveSection('all')}>
              All zones
            </button>
            {sectionNames.map(section => (
              <button
                key={section}
                className={`nb-btn ${activeSection === section ? 'nb-btn-dark' : ''}`}
                style={{ padding: '8px 12px', fontSize: '12px' }}
                onClick={() => setActiveSection(section)}
              >
                {section}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: '16px' }}>
            {[1,2,3,4,5,6,7,8].map(i => <div key={i} className="nb-card" style={{ height: '140px', background: 'var(--surface)', opacity: 0.5, animation: 'pulse 2s infinite' }} />)}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            {visibleSections.map(section => {
              const sectionTables = groupedTables[section] || []
              const activeCount = sectionTables.filter(table => table.status === 'active').length
              const normalizedSection = section.toLowerCase()
              const distance = sectionDistanceLookup[normalizedSection] || sectionDistanceLookup.default

              return (
                <div key={section} className="nb-card" style={{ padding: '16px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', gap: '10px', flexWrap: 'wrap' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span className="table-zone-chip">
                        <MapPin size={12} /> {section}
                      </span>
                      <span className="table-distance">
                        <Timer size={11} style={{ marginRight: '4px' }} /> {distance}
                      </span>
                    </div>
                    <span className="nb-badge" style={{ background: 'color-mix(in srgb, var(--accent-2) 20%, white)' }}>
                      {activeCount}/{sectionTables.length} occupied
                    </span>
                  </div>

                  <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="table-grid"
                  >
                    {sectionTables.map(table => (
                      <motion.div
                        variants={{ hidden: { opacity: 0, scale: 0.96 }, show: { opacity: 1, scale: 1 } }}
                        key={table.id}
                        className={`table-cell ${table.status}`}
                        onClick={() => table.status !== 'billed' && openTable(table)}
                        style={{
                          background: statusColors[table.status],
                          cursor: table.status === 'billed' ? 'not-allowed' : 'pointer',
                          padding: '14px'
                        }}
                      >
                        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div style={{ fontFamily: 'var(--font-display)', fontSize: '26px', letterSpacing: '0.01em', fontWeight: 800 }}>
                            Table {table.table_number}
                          </div>
                          <span className="nb-badge" style={{ background: table.status === 'free' ? 'color-mix(in srgb, var(--accent) 24%, white)' : table.status === 'active' ? 'color-mix(in srgb, var(--accent-2) 20%, white)' : 'color-mix(in srgb, var(--accent-3) 22%, white)', color: 'var(--text)' }}>
                            {table.status}
                          </span>
                        </div>

                        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>
                            <Users size={12} /> {table.capacity} seats
                          </div>
                          <div className="table-distance">Tap to take order</div>
                        </div>
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
              )
            })}
          </div>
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

