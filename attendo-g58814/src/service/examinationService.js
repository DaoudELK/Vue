import { supabase } from '@/lib/supabase'

export const examinationService = {
  // Toutes les opérations liées à la table 'examination'
  async getByRoomIds(roomIds) {
    const { data, error } = await supabase
      .from('examination')
      .select('examination_room')
      .in('examination_room', roomIds)
    
    if (error) throw error
    return data
  }
}
