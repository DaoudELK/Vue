import { supabase } from '@/lib/supabase'

export const sessionCompoService = {
  // Toutes les opérations liées à la table 'session_compo'
  async getById(id) {
    const { data, error } = await supabase
      .from('session_compo')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  },

  async getWithUeAndSession(id) {
    const { data, error } = await supabase
      .from('session_compo')
      .select('ue, session')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }
}
