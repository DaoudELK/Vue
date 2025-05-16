import { supabase } from '@/lib/supabase'

export const examinationRoomService = {
  // Toutes les opérations liées à la table 'examination_room'
  async getByEventId(eventId) {
    const { data, error } = await supabase
      .from('examination_room')
      .select('*')
      .eq('event', eventId)
    
    if (error) throw error
    return data
  },

  async add(eventId, roomLabel) {
    const { data, error } = await supabase
      .from('examination_room')
      .insert({
        event: eventId,
        room: roomLabel,
        supervisor: null
      })
      .select()
    
    if (error) throw error
    return data
  },

  async remove(id) {
    const { error } = await supabase
      .from('examination_room')
      .delete()
      .eq('id', id)
    
    if (error) throw error
  },

  async checkExists(eventId, roomLabel) {
    const { data, error } = await supabase
      .from('examination_room')
      .select('id')
      .eq('event', eventId)
      .eq('room', roomLabel)
    
    if (error) throw error
    return data && data.length > 0
  }
}
