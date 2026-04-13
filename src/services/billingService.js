import { supabase } from './supabase'
import { tableService } from './tableService'
import { orderService } from './orderService'
import { customerService } from './customerService'

export const billingService = {
  async generateBill(orderId) {
    const { data: order, error } = await supabase
      .from('orders')
      .select(`*, order_items(*, menu_items(name, price, tax_rate, is_veg)), restaurant_tables(table_number)`)
      .eq('id', orderId)
      .single()
    if (error) throw error

    let subtotal = 0
    let taxAmount = 0
    order.order_items.forEach(item => {
      const itemTotal = item.quantity * item.unit_price
      const tax = itemTotal * (item.menu_items.tax_rate / 100)
      subtotal += itemTotal
      taxAmount += tax
    })
    const total = subtotal + taxAmount

    return { order, subtotal, taxAmount, total }
  },

  async createBill({ restaurantId, orderId, tableId, subtotal, taxAmount, total, paymentMethod, customerPhone, customerName, discount }) {
    // Generate bill number
    const date = new Date()
    const billNumber = `WB-${date.getFullYear()}${String(date.getMonth()+1).padStart(2,'0')}${String(date.getDate()).padStart(2,'0')}-${Math.floor(Math.random()*9000)+1000}`

    const discountAmount = discount || 0
    const finalTotal = total - discountAmount

    const { data: bill, error } = await supabase
      .from('bills')
      .insert([{
        restaurant_id: restaurantId,
        order_id: orderId,
        table_id: tableId,
        bill_number: billNumber,
        subtotal,
        tax_amount: taxAmount,
        discount_amount: discountAmount,
        total: finalTotal,
        payment_method: paymentMethod,
        customer_phone: customerPhone,
        customer_name: customerName,
      }])
      .select()
      .single()
    if (error) throw error

    // Update order and table status
    await orderService.updateOrderStatus(orderId, 'billed')
    await tableService.updateTableStatus(tableId, 'free')

    // Update customer CRM if phone provided
    if (customerPhone) {
      await customerService.upsertCustomer({ restaurantId, phone: customerPhone, name: customerName, spent: finalTotal })
    }

    return bill
  },

  async getRecentBills(restaurantId, limit = 50) {
    const { data, error } = await supabase
      .from('bills')
      .select('*, restaurant_tables(table_number), orders(order_items(count))')
      .eq('restaurant_id', restaurantId)
      .order('created_at', { ascending: false })
      .limit(limit)
    if (error) throw error
    return data
  },

  async getBillsByDate(restaurantId, date) {
    const start = new Date(date)
    start.setHours(0,0,0,0)
    const end = new Date(date)
    end.setHours(23,59,59,999)

    const { data, error } = await supabase
      .from('bills')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .gte('created_at', start.toISOString())
      .lte('created_at', end.toISOString())
    if (error) throw error
    return data
  },

  formatWhatsAppMessage(bill, order, restaurantName) {
    const items = order.order_items.map(i =>
      `• ${i.menu_items.name} x${i.quantity} — ₹${(i.quantity * i.unit_price).toFixed(2)}`
    ).join('\n')
    return `*${restaurantName}*\nBill: ${bill.bill_number}\n\n${items}\n\nSubtotal: ₹${bill.subtotal.toFixed(2)}\nGST: ₹${bill.tax_amount.toFixed(2)}\n*Total: ₹${bill.total.toFixed(2)}*\n\nPayment: ${bill.payment_method.toUpperCase()}\nThank you for dining with us! 🙏`
  },

  openWhatsApp(phone, message) {
    const cleaned = phone.replace(/\D/g, '')
    const fullPhone = cleaned.startsWith('91') ? cleaned : `91${cleaned}`
    const encoded = encodeURIComponent(message)
    window.open(`https://wa.me/${fullPhone}?text=${encoded}`, '_blank')
  },
}
