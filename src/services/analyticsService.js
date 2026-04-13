import { supabase } from './supabase'

export const analyticsService = {
  async getDashboardStats(restaurantId) {
    const today = new Date()
    today.setHours(0,0,0,0)

    const [todayBills, allBills, activeTables, customers] = await Promise.all([
      supabase.from('bills').select('total, payment_method')
        .eq('restaurant_id', restaurantId)
        .gte('created_at', today.toISOString()),
      supabase.from('bills').select('total')
        .eq('restaurant_id', restaurantId),
      supabase.from('restaurant_tables').select('id')
        .eq('restaurant_id', restaurantId)
        .eq('status', 'active'),
      supabase.from('customers').select('id')
        .eq('restaurant_id', restaurantId),
    ])

    const todayRevenue = (todayBills.data || []).reduce((sum, b) => sum + b.total, 0)
    const totalOrders = (todayBills.data || []).length
    const avgBillValue = totalOrders > 0 ? todayRevenue / totalOrders : 0

    return {
      todayRevenue,
      totalOrders,
      avgBillValue,
      activeTables: (activeTables.data || []).length,
      totalCustomers: (customers.data || []).length,
    }
  },

  async getRevenueTrend(restaurantId, days = 7) {
    const start = new Date()
    start.setDate(start.getDate() - days)
    start.setHours(0,0,0,0)

    const { data, error } = await supabase
      .from('bills')
      .select('total, created_at')
      .eq('restaurant_id', restaurantId)
      .gte('created_at', start.toISOString())
      .order('created_at')
    if (error) throw error

    // Group by day
    const grouped = {}
    ;(data || []).forEach(bill => {
      const day = new Date(bill.created_at).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' })
      grouped[day] = (grouped[day] || 0) + bill.total
    })

    return Object.entries(grouped).map(([date, revenue]) => ({ date, revenue }))
  },

  async getTopItems(restaurantId, limit = 10) {
    const { data, error } = await supabase
      .from('order_items')
      .select('menu_item_id, quantity, menu_items(name), orders!inner(restaurant_id)')
      .eq('orders.restaurant_id', restaurantId)
    if (error) return []

    const grouped = {}
    ;(data || []).forEach(item => {
      const key = item.menu_item_id
      if (!grouped[key]) {
        grouped[key] = {
          menu_item_id: key,
          name: item.menu_items?.name || 'Unknown',
          quantity: 0,
        }
      }
      grouped[key].quantity += Number(item.quantity || 0)
    })

    return Object.values(grouped)
      .sort((a, b) => b.quantity - a.quantity)
      .slice(0, limit)
  },

  async getPaymentMethodBreakdown(restaurantId) {
    const today = new Date()
    today.setDate(today.getDate() - 30)

    const { data, error } = await supabase
      .from('bills')
      .select('payment_method, total')
      .eq('restaurant_id', restaurantId)
      .gte('created_at', today.toISOString())
    if (error) return []

    const grouped = {}
    ;(data || []).forEach(b => {
      grouped[b.payment_method] = (grouped[b.payment_method] || 0) + b.total
    })
    return Object.entries(grouped).map(([method, total]) => ({ method, total }))
  },
}
