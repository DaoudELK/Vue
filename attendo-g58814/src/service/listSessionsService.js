// src/service/listSessionsService.js
import { supabase } from '../lib/supabase'
const tableName = 'session'

// Récupération des sessions (plus besoin de ORDER BY mois)
export const getSessions = async () => {
  const { data, error } = await supabase.from(tableName).select('*')
  if (error) {
    console.error('Erreur getSessions:', error.message)
    return []
  }
  return data
}

// Ajout d'une session (uniquement avec nom)
export const addSession = async (label) => {
  const { data, error } = await supabase.from(tableName).insert([{ label }])
  if (error) {
    console.error('Erreur addSession:', error.message)
    return null
  }
  return data
}
export const deleteSession = async (id) => {
  await supabase.from('session').delete().eq('id', id)
}
