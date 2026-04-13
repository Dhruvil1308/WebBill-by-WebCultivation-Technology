import { supabase } from './supabase'

export const tableService = {
  async getTables(restaurantId) {
    const { data, error } = await supabase
      .from('restaurant_tables')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .order('table_number')
    if (error) throw error
    return data
  },

  async updateTableStatus(tableId, status) {
    const { data, error } = await supabase
      .from('restaurant_tables')
      .update({ status })
      .eq('id', tableId)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async createTable({ restaurantId, tableNumber, capacity, section }) {
    const { data, error } = await supabase
      .from('restaurant_tables')
      .insert([{ restaurant_id: restaurantId, table_number: tableNumber, capacity, section }])
      .select()
      .single()
    if (error) throw error
    return data
  },

  async deleteTable(tableId) {
    const { error } = await supabase
      .from('restaurant_tables')
      .delete()
      .eq('id', tableId)
    if (error) throw error
  },

  subscribeToTables(restaurantId, callback) {
    return supabase
      .channel(`tables:${restaurantId}`)
      .on('postgres_changes', {
        event: '*', schema: 'public',
        table: 'restaurant_tables',
        filter: `restaurant_id=eq.${restaurantId}`,
      }, callback)
      .subscribe()
  },
}
