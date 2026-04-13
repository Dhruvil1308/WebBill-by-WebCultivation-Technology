import { supabase } from './supabase'
import { tableService } from './tableService'

export const orderService = {
  async createOrder({ restaurantId, tableId, waiterId, items, notes }) {
    // Create order
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert([{ restaurant_id: restaurantId, table_id: tableId, waiter_id: waiterId, notes, status: 'pending' }])
      .select()
      .single()
    if (orderError) throw orderError

    // Create order items
    const orderItems = items.map(item => ({
      order_id: order.id,
      menu_item_id: item.id,
      quantity: item.quantity,
      unit_price: item.price,
      notes: item.notes || null,
    }))
    const { error: itemsError } = await supabase.from('order_items').insert(orderItems)
    if (itemsError) throw itemsError

    // Update table status to active
    await tableService.updateTableStatus(tableId, 'active')
    return order
  },

  async getActiveOrders(restaurantId) {
    const { data, error } = await supabase
      .from('orders')
      .select(`*, restaurant_tables(table_number, section), profiles(full_name),
        order_items(*, menu_items(name, is_veg))`)
      .eq('restaurant_id', restaurantId)
      .in('status', ['pending', 'preparing', 'ready', 'served'])
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  },

  async getOrderByTable(tableId) {
    const { data, error } = await supabase
      .from('orders')
      .select(`*, order_items(*, menu_items(name, price, is_veg, tax_rate))`)
      .eq('table_id', tableId)
      .in('status', ['pending', 'preparing', 'ready', 'served'])
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle()
    if (error) throw error
    return data
  },

  async updateOrderStatus(orderId, status) {
    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updateOrderItemStatus(itemId, status) {
    const { data, error } = await supabase
      .from('order_items')
      .update({ status })
      .eq('id', itemId)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async addItemsToOrder(orderId, items) {
    const orderItems = items.map(item => ({
      order_id: orderId,
      menu_item_id: item.id,
      quantity: item.quantity,
      unit_price: item.price,
      notes: item.notes || null,
    }))
    const { data, error } = await supabase.from('order_items').insert(orderItems).select()
    if (error) throw error
    return data
  },

  subscribeToOrders(restaurantId, callback) {
    return supabase
      .channel(`orders:${restaurantId}`)
      .on('postgres_changes', {
        event: '*', schema: 'public',
        table: 'orders',
        filter: `restaurant_id=eq.${restaurantId}`,
      }, callback)
      .on('postgres_changes', {
        event: '*', schema: 'public',
        table: 'order_items',
      }, callback)
      .subscribe()
  },
}
