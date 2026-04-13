import { supabase } from './supabase'

export const customerService = {
  async getCustomers(restaurantId) {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .order('total_spent', { ascending: false })
    if (error) throw error
    return data
  },

  async upsertCustomer({ restaurantId, phone, name, spent }) {
    const { data: existing } = await supabase
      .from('customers')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .eq('phone', phone)
      .maybeSingle()

    if (existing) {
      const { data, error } = await supabase
        .from('customers')
        .update({
          name: name || existing.name,
          total_visits: existing.total_visits + 1,
          loyalty_points: existing.loyalty_points + Math.floor(spent / 100),
          total_spent: existing.total_spent + spent,
          last_visit: new Date().toISOString(),
        })
        .eq('id', existing.id)
        .select()
        .single()
      if (error) throw error
      return data
    } else {
      const { data, error } = await supabase
        .from('customers')
        .insert([{
          restaurant_id: restaurantId,
          phone,
          name,
          total_visits: 1,
          loyalty_points: Math.floor(spent / 100),
          total_spent: spent,
          last_visit: new Date().toISOString(),
        }])
        .select()
        .single()
      if (error) throw error
      return data
    }
  },

  async searchCustomer(restaurantId, phone) {
    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .ilike('phone', `%${phone}%`)
      .limit(5)
    if (error) throw error
    return data
  },
}
