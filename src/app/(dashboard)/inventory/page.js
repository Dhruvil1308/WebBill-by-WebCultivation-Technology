'use client'
import { useState, useEffect, useCallback } from 'react'
import { useApp } from '@/context/AppContext'
import { inventoryService } from '@/services/inventoryService'
import PageHeader from '@/components/layout/PageHeader'
import Modal from '@/components/ui/Modal'
import Loading from '@/components/ui/Loading'
import toast from 'react-hot-toast'
import { Plus, AlertTriangle, Pencil, Trash2 } from 'lucide-react'

export default function InventoryPage() {
  const { restaurant, loading: appLoading } = useApp()
  const [items, setItems] = useState([])
  const [modal, setModal] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [form, setForm] = useState({ itemName: '', quantity: '', unit: 'kg', minQuantity: '', costPerUnit: '' })
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!restaurant?.id) return
    try { const data = await inventoryService.getInventory(restaurant.id); setItems(data) }
    finally { setLoading(false) }
  }, [restaurant?.id])

  useEffect(() => { load() }, [load])

  if (appLoading) {
    return (
      <div>
        <PageHeader title="INVENTORY" subtitle="Preparing stock workspace" />
        <div className="content-wrap">
          <div className="nb-card" style={{ padding: '20px' }}>
            <Loading message="Loading inventory items..." />
          </div>
        </div>
      </div>
    )
  }

  if (!restaurant?.id) {
    return (
      <div>
        <PageHeader title="INVENTORY" subtitle="Restaurant setup in progress" />
        <div className="content-wrap">
          <div className="nb-card" style={{ padding: '20px' }}>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
              Inventory operations are available as soon as restaurant context finishes syncing.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const openAdd = () => { setEditItem(null); setForm({ itemName: '', quantity: '', unit: 'kg', minQuantity: '', costPerUnit: '' }); setModal(true) }
  const openEdit = (item) => { setEditItem(item); setForm({ itemName: item.item_name, quantity: item.quantity, unit: item.unit, minQuantity: item.min_quantity, costPerUnit: item.cost_per_unit || '' }); setModal(true) }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editItem) {
        await inventoryService.updateQuantity(editItem.id, parseFloat(form.quantity))
        toast.success('Updated!')
      } else {
        await inventoryService.addItem({ restaurantId: restaurant.id, ...form, quantity: parseFloat(form.quantity), minQuantity: parseFloat(form.minQuantity) || 0, costPerUnit: parseFloat(form.costPerUnit) || null })
        toast.success('Item added!')
      }
      setModal(false); load()
    } catch (err) { toast.error(err.message) }
  }

  const del = async (id) => {
    if (!confirm('Delete?')) return
    try { await inventoryService.deleteItem(id); load() } catch (err) { toast.error(err.message) }
  }

  const low = items.filter(i => i.quantity <= i.min_quantity && i.min_quantity > 0)

  return (
    <div>
      <PageHeader title="INVENTORY" subtitle={`${items.length} items · ${low.length} low stock`}
        action={<button className="nb-btn nb-btn-primary" onClick={openAdd}><Plus size={14} /> Add Item</button>}
      />
      <div style={{ padding: '24px 32px' }}>
        {low.length > 0 && (
          <div className="nb-card" style={{ padding: '14px 18px', background: '#FFF1F2', borderColor: 'var(--accent-3)', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <AlertTriangle size={18} color="var(--accent-3)" />
            <span style={{ fontSize: '13px', fontWeight: 600 }}>{low.length} item(s) low on stock:</span>
            <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{low.map(i => i.item_name).join(', ')}</span>
          </div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: '14px' }}>
          {items.map(item => {
            const isLow = item.quantity <= item.min_quantity && item.min_quantity > 0
            return (
              <div key={item.id} className="nb-card" style={{ padding: '16px', borderColor: isLow ? 'var(--accent-3)' : 'var(--border)', background: isLow ? '#FFF1F2' : 'var(--surface)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontWeight: 600, fontSize: '14px' }}>{item.item_name}</span>
                  {isLow && <AlertTriangle size={14} color="var(--accent-3)" />}
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '28px', letterSpacing: '0.04em' }}>{item.quantity}<span style={{ fontSize: '14px', fontFamily: 'var(--font-body)', marginLeft: '4px' }}>{item.unit}</span></div>
                {item.min_quantity > 0 && <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>Min: {item.min_quantity} {item.unit}</div>}
                <div style={{ display: 'flex', gap: '6px', marginTop: '12px' }}>
                  <button className="nb-btn" style={{ flex: 1, fontSize: '11px', padding: '6px' }} onClick={() => openEdit(item)}><Pencil size={10} /> Edit</button>
                  <button className="nb-btn nb-btn-red" style={{ padding: '6px 10px' }} onClick={() => del(item.id)}><Trash2 size={10} /></button>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <Modal open={modal} onClose={() => setModal(false)} title={editItem ? 'UPDATE QUANTITY' : 'ADD INVENTORY ITEM'}>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {!editItem && (
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Item Name</label>
              <input className="nb-input" required value={form.itemName} onChange={e => setForm({ ...form, itemName: e.target.value })} placeholder="e.g. Tomatoes" />
            </div>
          )}
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Quantity</label>
            <input className="nb-input" type="number" required value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} placeholder="0" step="0.01" />
          </div>
          {!editItem && (
            <>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Unit</label>
                <select className="nb-input" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })}>
                  {['kg', 'g', 'L', 'ml', 'units', 'dozen', 'box'].map(u => <option key={u}>{u}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Min Stock Alert</label>
                <input className="nb-input" type="number" value={form.minQuantity} onChange={e => setForm({ ...form, minQuantity: e.target.value })} placeholder="0" step="0.01" />
              </div>
            </>
          )}
          <button type="submit" className="nb-btn nb-btn-dark" style={{ width: '100%', padding: '12px' }}>{editItem ? 'Update' : 'Add Item'}</button>
        </form>
      </Modal>
    </div>
  )
}
