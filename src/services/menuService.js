import { supabase } from './supabase'

export const menuService = {
  async getCategories(restaurantId) {
    const { data, error } = await supabase
      .from('menu_categories')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .order('display_order')
    if (error) throw error
    return data
  },

  async getMenuItems(restaurantId) {
    const { data, error } = await supabase
      .from('menu_items')
      .select('*, menu_categories(name, icon)')
      .eq('restaurant_id', restaurantId)
      .order('name')
    if (error) throw error
    return data
  },

  async getAvailableItems(restaurantId) {
    const { data, error } = await supabase
      .from('menu_items')
      .select('*, menu_categories(name, icon)')
      .eq('restaurant_id', restaurantId)
      .eq('is_available', true)
      .order('name')
    if (error) throw error
    return data
  },

  async createMenuItem({ restaurantId, categoryId, name, description, price, taxRate, isVeg }) {
    const { data, error } = await supabase
      .from('menu_items')
      .insert([{
        restaurant_id: restaurantId,
        category_id: categoryId,
        name, description, price,
        tax_rate: taxRate,
        is_veg: isVeg,
      }])
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updateMenuItem(itemId, updates) {
    const { data, error } = await supabase
      .from('menu_items')
      .update(updates)
      .eq('id', itemId)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async toggleAvailability(itemId, isAvailable) {
    const { data, error } = await supabase
      .from('menu_items')
      .update({ is_available: isAvailable })
      .eq('id', itemId)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async deleteMenuItem(itemId) {
    const { error } = await supabase.from('menu_items').delete().eq('id', itemId)
    if (error) throw error
  },
}
