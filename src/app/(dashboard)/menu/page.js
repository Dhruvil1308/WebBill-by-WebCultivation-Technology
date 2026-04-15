'use client'
import { useState, useEffect, useCallback } from 'react'
import { useApp } from '@/context/AppContext'
import { menuService } from '@/services/menuService'
import PageHeader from '@/components/layout/PageHeader'
import Modal from '@/components/ui/Modal'
import Loading from '@/components/ui/Loading'
import toast from 'react-hot-toast'
import { Plus, Toggle, Pencil, Trash2, Eye, EyeOff } from 'lucide-react'

export default function MenuPage() {
  const { restaurant, loading: appLoading } = useApp()
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [activeCategory, setActiveCategory] = useState(null)
  const [modal, setModal] = useState(false)
  const [form, setForm] = useState({ name: '', description: '', price: '', taxRate: 5, isVeg: true, categoryId: '' })
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!restaurant?.id) return
    try {
      const [m, c] = await Promise.all([menuService.getMenuItems(restaurant.id), menuService.getCategories(restaurant.id)])
      setItems(m); setCategories(c)
      if (c.length && !activeCategory) { setActiveCategory(c[0].id); setForm(f => ({ ...f, categoryId: c[0].id })) }
    } finally { setLoading(false) }
  }, [restaurant?.id, activeCategory])

  useEffect(() => {
    load()
  }, [load])

  if (appLoading) {
    return (
      <div>
        <PageHeader title="MENU MANAGEMENT" subtitle="Preparing menu workspace" />
        <div className="content-wrap">
          <div className="nb-card" style={{ padding: '20px' }}>
            <Loading message="Loading menu and categories..." />
          </div>
        </div>
      </div>
    )
  }

  if (!restaurant?.id) {
    return (
      <div>
        <PageHeader title="MENU MANAGEMENT" subtitle="Restaurant setup in progress" />
        <div className="content-wrap">
          <div className="nb-card" style={{ padding: '20px' }}>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
              Menu operations are available as soon as restaurant context finishes syncing.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    try {
      await menuService.createMenuItem({ restaurantId: restaurant.id, ...form, price: parseFloat(form.price), taxRate: parseFloat(form.taxRate) })
      toast.success('Item added!'); setModal(false); load()
    } catch (err) { toast.error(err.message) }
  }

  const toggleAvail = async (item) => {
    try {
      await menuService.toggleAvailability(item.id, !item.is_available)
      toast.success(`${item.name} ${!item.is_available ? 'enabled' : 'disabled'}`)
      load()
    } catch (err) { toast.error(err.message) }
  }

  const deleteItem = async (itemId) => {
    if (!confirm('Delete this item?')) return
    try { await menuService.deleteMenuItem(itemId); toast.success('Deleted'); load() }
    catch (err) { toast.error(err.message) }
  }

  const filtered = items.filter(i => !activeCategory || i.category_id === activeCategory)

  return (
    <div>
      <PageHeader title="MENU MANAGEMENT" subtitle={`${items.length} items · ${categories.length} categories`}
        action={<button className="nb-btn nb-btn-primary" onClick={() => setModal(true)}><Plus size={14} /> Add Item</button>}
      />
      <div style={{ padding: '24px 32px' }}>
        {/* Category tabs */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
          {categories.map(c => (
            <button key={c.id} className={`nb-btn ${activeCategory === c.id ? 'nb-btn-dark' : ''}`}
              style={{ fontSize: '13px' }} onClick={() => setActiveCategory(c.id)}>
              {c.icon} {c.name}
              <span className="nb-badge" style={{ marginLeft: '6px', background: 'rgba(0,0,0,0.1)', fontSize: '10px' }}>
                {items.filter(i => i.category_id === c.id).length}
              </span>
            </button>
          ))}
        </div>

        {/* Items grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))', gap: '16px' }}>
          {!loading && filtered.length === 0 && (
            <div style={{ gridColumn: '1 / -1', padding: '28px', border: '2px dashed var(--border)', textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
              No menu items in this category yet. Use Add Item to create your first item.
            </div>
          )}
          {filtered.map(item => (
            <div key={item.id} className="nb-card" style={{ padding: '16px', opacity: item.is_available ? 1 : 0.6 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '2px' }}>
                    <span style={{ width: '10px', height: '10px', borderRadius: '2px', border: `2px solid ${item.is_veg ? '#00A651' : '#FF3B3B'}`, background: item.is_veg ? '#00A651' : '#FF3B3B' }} />
                    <span style={{ fontWeight: 600, fontSize: '14px' }}>{item.name}</span>
                  </div>
                  {item.description && <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>{item.description}</div>}
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 700 }}>₹{item.price}</div>
                  <div style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>GST {item.tax_rate}%</div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '6px', marginTop: '12px' }}>
                <button className={`nb-btn ${item.is_available ? 'nb-btn-green' : ''}`}
                  style={{ flex: 1, padding: '6px', fontSize: '11px' }} onClick={() => toggleAvail(item)}>
                  {item.is_available ? <><Eye size={10} /> On</> : <><EyeOff size={10} /> Off</>}
                </button>
                <button className="nb-btn nb-btn-red" style={{ padding: '6px 10px', fontSize: '11px' }} onClick={() => deleteItem(item.id)}>
                  <Trash2 size={10} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title="ADD MENU ITEM">
        <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {[
            { key: 'name', label: 'Item Name', type: 'text', placeholder: 'e.g. Butter Naan' },
            { key: 'description', label: 'Description', type: 'text', placeholder: 'Optional' },
            { key: 'price', label: 'Price (₹)', type: 'number', placeholder: '0.00' },
            { key: 'taxRate', label: 'Tax Rate (%)', type: 'number', placeholder: '5' },
          ].map(({ key, label, type, placeholder }) => (
            <div key={key}>
              <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>{label}</label>
              <input className="nb-input" type={type} placeholder={placeholder} value={form[key]}
                onChange={e => setForm({ ...form, [key]: e.target.value })} required={key !== 'description'} />
            </div>
          ))}
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>Category</label>
            <select className="nb-input" value={form.categoryId} onChange={e => setForm({ ...form, categoryId: e.target.value })} required>
              {categories.map(c => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
            </select>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button type="button" className={`nb-btn ${form.isVeg ? 'nb-btn-green' : ''}`} style={{ flex: 1 }} onClick={() => setForm({ ...form, isVeg: true })}>🟢 Veg</button>
            <button type="button" className={`nb-btn ${!form.isVeg ? 'nb-btn-red' : ''}`} style={{ flex: 1 }} onClick={() => setForm({ ...form, isVeg: false })}>🔴 Non-Veg</button>
          </div>
          <button type="submit" className="nb-btn nb-btn-dark" style={{ width: '100%', padding: '12px' }}><Plus size={14} /> Add to Menu</button>
        </form>
      </Modal>
    </div>
  )
}
