import { supabase } from '@/lib/supabase'

export const roomService = {
  async getAll() {
    const { data, error } = await supabase
      .from('room')
      .select('*')
    
    if (error) throw error
    return data
  },

  async getById(id) {
    const { data, error } = await supabase
      .from('room')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }
}
