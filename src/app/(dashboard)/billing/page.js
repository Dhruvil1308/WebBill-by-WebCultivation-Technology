'use client'
import { useState, useEffect, useCallback } from 'react'
import { useApp } from '@/context/AppContext'
import { tableService } from '@/services/tableService'
import { orderService } from '@/services/orderService'
import { billingService } from '@/services/billingService'
import PageHeader from '@/components/layout/PageHeader'
import Modal from '@/components/ui/Modal'
import Loading from '@/components/ui/Loading'
import toast from 'react-hot-toast'
import { Receipt, MessageCircle, CreditCard, Banknote, Smartphone, Percent } from 'lucide-react'

export default function BillingPage() {
  const { restaurant, loading: appLoading } = useApp()
  const [activeTables, setActiveTables] = useState([])
  const [selectedTable, setSelectedTable] = useState(null)
  const [orderData, setOrderData] = useState(null)
  const [billData, setBillData] = useState(null)
  const [billModal, setBillModal] = useState(false)
  const [payMethod, setPayMethod] = useState('cash')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [discount, setDiscount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(false)
  const [recentBills, setRecentBills] = useState([])

  const loadData = useCallback(async () => {
    if (!restaurant?.id) return
    try {
      const [tables, bills] = await Promise.all([
        tableService.getTables(restaurant.id),
        billingService.getRecentBills(restaurant.id, 20),
      ])
      setActiveTables(tables.filter(t => t.status === 'active' || t.status === 'billed'))
      setRecentBills(bills)
    } finally { setLoading(false) }
  }, [restaurant?.id])

  useEffect(() => {
    loadData()
  }, [loadData])

  if (appLoading) {
    return (
      <div>
        <PageHeader title="BILLING COUNTER" subtitle="Preparing billing workspace" />
        <div className="content-wrap">
          <div className="nb-card" style={{ padding: '20px' }}>
            <Loading message="Loading active tables and bills..." />
          </div>
        </div>
      </div>
    )
  }

  if (!restaurant?.id) {
    return (
      <div>
        <PageHeader title="BILLING COUNTER" subtitle="Restaurant setup in progress" />
        <div className="content-wrap">
          <div className="nb-card" style={{ padding: '20px' }}>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>
              Billing is unavailable until restaurant context finishes syncing.
            </p>
          </div>
        </div>
      </div>
    )
  }

  const openBilling = async (table) => {
    setSelectedTable(table)
    try {
      const order = await orderService.getOrderByTable(table.id)
      if (!order) { toast.error('No active order for this table'); return }
      const data = await billingService.generateBill(order.id)
      setOrderData(data)
      setBillData(data)
      setDiscount(0)
      setCustomerPhone('')
      setCustomerName('')
      setPayMethod('cash')
      setBillModal(true)
    } catch (err) { toast.error(err.message) }
  }

  const processBill = async () => {
    if (!billData) return
    setProcessing(true)
    try {
      const bill = await billingService.createBill({
        restaurantId: restaurant.id,
        orderId: billData.order.id,
        tableId: selectedTable.id,
        subtotal: billData.subtotal,
        taxAmount: billData.taxAmount,
        total: billData.total,
        paymentMethod: payMethod,
        customerPhone,
        customerName,
        discount,
      })
      toast.success(`Bill ${bill.bill_number} generated!`)

      // WhatsApp receipt
      if (customerPhone) {
        const msg = billingService.formatWhatsAppMessage(bill, billData.order, restaurant.name)
        billingService.openWhatsApp(customerPhone, msg)
      }

      setBillModal(false)
      loadData()
    } catch (err) {
      toast.error(err.message)
    } finally { setProcessing(false) }
  }

  const finalTotal = (billData?.total || 0) - (discount || 0)
  const payMethods = [
    { key: 'cash', label: 'Cash', icon: Banknote },
    { key: 'upi', label: 'UPI', icon: Smartphone },
    { key: 'card', label: 'Card', icon: CreditCard },
    { key: 'split', label: 'Split', icon: Percent },
  ]

  return (
    <div>
      <PageHeader title="BILLING COUNTER" subtitle="Generate GST-compliant bills & send WhatsApp receipts" />
      <div style={{ padding: '24px 32px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>

        {/* Active tables ready for billing */}
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '18px', letterSpacing: '0.04em', marginBottom: '12px' }}>ACTIVE TABLES</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {loading ? (
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', color: 'var(--text-muted)' }}>Loading...</div>
            ) : activeTables.length === 0 ? (
              <div style={{ padding: '24px', border: '2px dashed var(--border)', textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                No active tables. Tables appear here after orders are placed.
              </div>
            ) : (
              activeTables.map(table => (
                <div key={table.id} className="nb-card" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer' }}
                  onClick={() => openBilling(table)}>
                  <div>
                    <div style={{ fontFamily: 'var(--font-display)', fontSize: '22px', letterSpacing: '0.04em' }}>Table {table.table_number}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{table.section}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span className={`nb-badge nb-badge-${table.status}`}>{table.status}</span>
                    <button className="nb-btn nb-btn-primary" style={{ fontSize: '12px', padding: '8px 14px' }}>
                      <Receipt size={12} /> Generate Bill
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Recent bills */}
        <div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '18px', letterSpacing: '0.04em', marginBottom: '12px' }}>RECENT BILLS</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '500px', overflow: 'auto' }}>
            {recentBills.length === 0 && (
              <div style={{ padding: '24px', border: '2px dashed var(--border)', textAlign: 'center', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                No bills yet. Generate your first bill from an active table.
              </div>
            )}
            {recentBills.map(bill => (
              <div key={bill.id} className="nb-card-flat" style={{ padding: '12px 16px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 700 }}>{bill.bill_number}</div>
                  <div style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {new Date(bill.created_at).toLocaleString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })}
                    {bill.customer_name && ` · ${bill.customer_name}`}
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '16px', fontWeight: 700 }}>₹{bill.total?.toFixed(0)}</div>
                  <span className="nb-badge" style={{ background: bill.payment_method === 'upi' ? 'var(--accent-2)' : bill.payment_method === 'card' ? 'var(--accent-4)' : 'var(--accent)', color: bill.payment_method === 'card' ? '#fff' : '#0A0A0A', fontSize: '9px' }}>
                    {bill.payment_method?.toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bill Modal */}
      <Modal open={billModal} onClose={() => setBillModal(false)} title={`BILL — TABLE ${selectedTable?.table_number}`} width="540px">
        {billData && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Items */}
            <div className="nb-card-flat" style={{ overflow: 'auto', maxHeight: '220px' }}>
              {billData.order.order_items?.map(item => (
                <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', borderBottom: '1px solid #E5E7EB', fontSize: '13px' }}>
                  <span>{item.menu_items?.name} × {item.quantity}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>₹{(item.quantity * item.unit_price).toFixed(0)}</span>
                </div>
              ))}
              <div style={{ padding: '8px 12px', display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)' }}>
                <span>Subtotal</span><span style={{ fontFamily: 'var(--font-mono)' }}>₹{billData.subtotal?.toFixed(0)}</span>
              </div>
              <div style={{ padding: '4px 12px', display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-muted)' }}>
                <span>GST</span><span style={{ fontFamily: 'var(--font-mono)' }}>₹{billData.taxAmount?.toFixed(0)}</span>
              </div>
            </div>

            {/* Discount */}
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Discount (₹)</label>
              <input className="nb-input" type="number" min="0" max={billData.total} value={discount}
                onChange={e => setDiscount(Number(e.target.value))} />
            </div>

            {/* Customer */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Customer Phone</label>
                <input className="nb-input" type="tel" placeholder="98XXXXXXXX" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '4px' }}>Customer Name</label>
                <input className="nb-input" type="text" placeholder="Optional" value={customerName} onChange={e => setCustomerName(e.target.value)} />
              </div>
            </div>

            {/* Payment */}
            <div>
              <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px' }}>Payment Method</div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '8px' }}>
                {payMethods.map(({ key, label, icon: Icon }) => (
                  <button key={key} className={`nb-btn ${payMethod === key ? 'nb-btn-dark' : ''}`}
                    style={{ flexDirection: 'column', gap: '4px', padding: '10px 8px', fontSize: '11px' }}
                    onClick={() => setPayMethod(key)}>
                    <Icon size={14} />{label}
                  </button>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="nb-card-flat" style={{ padding: '16px', background: 'var(--accent)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', fontWeight: 700 }}>TOTAL PAYABLE</div>
                {discount > 0 && <div style={{ fontSize: '11px', color: 'var(--text-muted)', textDecoration: 'line-through' }}>₹{billData.total?.toFixed(0)}</div>}
              </div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '32px', letterSpacing: '0.04em' }}>₹{finalTotal.toFixed(0)}</div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <button className="nb-btn nb-btn-dark" style={{ flex: 1, padding: '14px' }} onClick={processBill} disabled={processing}>
                <Receipt size={14} />
                {processing ? 'Processing...' : 'Confirm & Print Bill'}
              </button>
              {customerPhone && (
                <button className="nb-btn nb-btn-green" style={{ padding: '14px 16px' }} title="Send WhatsApp">
                  <MessageCircle size={14} />
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
