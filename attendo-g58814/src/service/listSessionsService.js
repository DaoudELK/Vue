import { supabase } from '../lib/supabase'

const tableName = 'session'

export const getSessions = async () => {
  const { data } = await supabase.from(tableName).select('*')
  return data || []
}

export const addSession = async (label) => {
  const { data } = await supabase.from(tableName).insert([{ label }])
  return data
}

export const deleteSession = async (id) => {
  await supabase.from(tableName).delete().eq('id', id)
}
const addEvent = async () => {
  if (!newEventLabel.value) return

  const { data, error } = await supabase.from('event').insert([
    {
      label: newEventLabel.value,
      session_compo: sessionCompoId,
      completed: false,
    },
  ])

  if (error) {
    alert("Erreur à l'insertion : " + error.message)
    return
  }

  if (data && data.length > 0) {
    eventList.value.push(data[0])
    newEventLabel.value = ''
  }
}
const removeUe = async (ueName) => {
  if (!confirm(`Supprimer l'UE ${ueName} de cette session ?`)) return

  const { error } = await supabase
    .from('session_compo')
    .delete()
    .eq('session', sessionId)
    .eq('ue', ueName)

  if (!error) {
    ueList.value = ueList.value.filter((ue) => ue !== ueName)
  }
}
