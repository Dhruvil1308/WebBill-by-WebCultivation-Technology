import { supabase } from './supabase'

export const inventoryService = {
  async getInventory(restaurantId) {
    const { data, error } = await supabase
      .from('inventory')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .order('item_name')
    if (error) throw error
    return data
  },

  async getLowStock(restaurantId) {
    const { data, error } = await supabase
      .from('inventory')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .gt('min_quantity', 0)
    if (error) throw error
    return (data || []).filter(item => Number(item.quantity) <= Number(item.min_quantity))
  },

  async addItem({ restaurantId, itemName, quantity, unit, minQuantity, costPerUnit }) {
    const { data, error } = await supabase
      .from('inventory')
      .insert([{
        restaurant_id: restaurantId,
        item_name: itemName,
        quantity,
        unit,
        min_quantity: minQuantity,
        cost_per_unit: costPerUnit,
      }])
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updateQuantity(itemId, quantity) {
    const { data, error } = await supabase
      .from('inventory')
      .update({ quantity, updated_at: new Date().toISOString() })
      .eq('id', itemId)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async deleteItem(itemId) {
    const { error } = await supabase.from('inventory').delete().eq('id', itemId)
    if (error) throw error
  },
}
