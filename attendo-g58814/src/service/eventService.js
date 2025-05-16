import { supabase } from '@/lib/supabase'

export const eventService = {
  async getEventById(id) {
    const { data, error } = await supabase
      .from('event')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  },

  async getWithSessionCompo(id) {
    const { data, error } = await supabase
      .from('event')
      .select('label, session_compo')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }
}
