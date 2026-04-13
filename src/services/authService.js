import { supabase } from './supabase'

export const authService = {
  async createRestaurantSetup({ userId, fullName, restaurantName }) {
    const restaurantId = crypto.randomUUID()

    // Create restaurant
    const { error: restError } = await supabase
      .from('restaurants')
      .insert([{ id: restaurantId, name: restaurantName }])
    if (restError) throw restError

    // Link profile to restaurant
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ restaurant_id: restaurantId, full_name: fullName, role: 'owner' })
      .eq('id', userId)
    if (profileError) throw profileError

    // Seed default tables (1-10)
    const tables = Array.from({ length: 10 }, (_, i) => ({
      restaurant_id: restaurantId,
      table_number: i + 1,
      capacity: 4,
      section: 'Main',
    }))
    const { error: tablesError } = await supabase.from('restaurant_tables').insert(tables)
    if (tablesError) throw tablesError

    // Seed default menu categories
    const categories = [
      { restaurant_id: restaurantId, name: 'Starters', display_order: 1, icon: '🥗' },
      { restaurant_id: restaurantId, name: 'Main Course', display_order: 2, icon: '🍛' },
      { restaurant_id: restaurantId, name: 'Beverages', display_order: 3, icon: '🥤' },
      { restaurant_id: restaurantId, name: 'Desserts', display_order: 4, icon: '🍰' },
    ]
    const { data: cats, error: catsError } = await supabase.from('menu_categories').insert(categories).select()
    if (catsError) throw catsError

    // Seed default menu items
    if (cats) {
      const starter = cats.find(c => c.name === 'Starters')
      const main = cats.find(c => c.name === 'Main Course')
      const bev = cats.find(c => c.name === 'Beverages')
      const dess = cats.find(c => c.name === 'Desserts')
      const items = [
        { restaurant_id: restaurantId, category_id: starter?.id, name: 'Paneer Tikka', price: 280, tax_rate: 5, is_veg: true },
        { restaurant_id: restaurantId, category_id: starter?.id, name: 'Veg Spring Roll', price: 180, tax_rate: 5, is_veg: true },
        { restaurant_id: restaurantId, category_id: main?.id, name: 'Dal Makhani', price: 220, tax_rate: 5, is_veg: true },
        { restaurant_id: restaurantId, category_id: main?.id, name: 'Butter Chicken', price: 320, tax_rate: 5, is_veg: false },
        { restaurant_id: restaurantId, category_id: main?.id, name: 'Veg Biryani', price: 260, tax_rate: 5, is_veg: true },
        { restaurant_id: restaurantId, category_id: bev?.id, name: 'Masala Chai', price: 40, tax_rate: 5, is_veg: true },
        { restaurant_id: restaurantId, category_id: bev?.id, name: 'Cold Coffee', price: 120, tax_rate: 5, is_veg: true },
        { restaurant_id: restaurantId, category_id: dess?.id, name: 'Gulab Jamun', price: 80, tax_rate: 5, is_veg: true },
      ]
      const { error: itemsError } = await supabase.from('menu_items').insert(items)
      if (itemsError) throw itemsError
    }

    return { id: restaurantId, name: restaurantName }
  },

  async ensureOnboardingComplete(user) {
    const fullName = user?.user_metadata?.full_name || ''
    const preferredRestaurantName = user?.user_metadata?.restaurant_name || ''

    const { data: profile, error: profileReadError } = await supabase
      .from('profiles')
      .select('id, restaurant_id, full_name')
      .eq('id', user.id)
      .maybeSingle()
    if (profileReadError) throw profileReadError

    if (!profile) {
      const { error: profileInsertError } = await supabase
        .from('profiles')
        .insert([{ id: user.id, full_name: fullName, role: 'owner' }])
      if (profileInsertError) throw profileInsertError
    } else if (!profile.full_name && fullName) {
      const { error: profileNameError } = await supabase
        .from('profiles')
        .update({ full_name: fullName })
        .eq('id', user.id)
      if (profileNameError) throw profileNameError
    }

    if (profile?.restaurant_id) {
      return null
    }

    const restaurant = await this.createRestaurantSetup({
      userId: user.id,
      fullName,
      restaurantName: preferredRestaurantName || 'My Restaurant',
    })

    return restaurant
  },

  async signUp({ email, password, fullName, restaurantName }) {
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, restaurant_name: restaurantName } },
    })
    if (authError) throw authError

    let restaurant = null
    const hasSession = Boolean(authData?.session?.access_token)
    if (hasSession && authData.user) {
      restaurant = await this.createRestaurantSetup({
        userId: authData.user.id,
        fullName,
        restaurantName,
      })
    }

    return {
      user: authData.user,
      restaurant,
      requiresEmailVerification: !hasSession,
    }
  },

  async signIn({ email, password }) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) throw error

    if (data?.user) {
      await this.ensureOnboardingComplete(data.user)
    }

    return data
  },

  async signOut() {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  },

  async getSession() {
    const { data, error } = await supabase.auth.getSession()
    if (error) throw error
    return data.session
  },

  async getProfile(userId) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*, restaurants(*)')
      .eq('id', userId)
      .single()
    if (error) throw error
    return data
  },

  onAuthStateChange(callback) {
    return supabase.auth.onAuthStateChange(callback)
  },
}
