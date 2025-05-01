<template>
  <div class="p-6">
    <Breadcrumb :items="breadcrumb" />

    <h2 class="text-2xl font-bold mb-4">
      Session <em>{{ sessionName }}</em>
    </h2>

    <table class="w-full border">
      <thead>
        <tr class="bg-gray-200">
          <th class="p-2 text-left">UE</th>
          <th class="p-2 text-left">Action</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="compo in ueList" :key="compo.id">
          <td class="p-2 border-t">
            <router-link :to="`/events/${compo.id}`" class="text-blue-600 hover:underline">
              {{ compo.ue }}
            </router-link>
          </td>
          <td class="p-2 border-t">
            <button @click="removeUe(compo.ue)" class="text-red-600 hover:underline">
              Supprimer
            </button>
          </td>
        </tr>
      </tbody>
    </table>

    <div class="mt-6">
      <label class="block mb-2">Ajouter une UE :</label>
      <div class="flex gap-2">
        <select v-model="selectedUe" class="border p-2">
          <option disabled value="">Choisis une UE</option>
          <option v-for="ue in availableUe" :key="ue" :value="ue">
            {{ ue }}
          </option>
        </select>
        <button @click="addUe" class="bg-blue-500 text-white px-4 py-1">Ajouter</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { supabase } from '@/lib/supabase'
import Breadcrumb from '@/components/Breadcrumb.vue'

const route = useRoute()
const sessionId = route.params.id.split(':')[0]

const sessionName = ref('')
const ueList = ref([])
const allUe = ref([])
const selectedUe = ref('')

const breadcrumb = computed(() => [
  { label: 'Accueil', to: '/' },
  { label: 'Sessions', to: '/sessions' },
  { label: sessionName.value || '...' },
])

const availableUe = computed(() =>
  allUe.value.filter((ue) => !ueList.value.map((c) => c.ue).includes(ue)),
)

onMounted(async () => {
  const { data: session } = await supabase.from('session').select().eq('id', sessionId).single()
  sessionName.value = session?.label || 'inconnue'

  const { data: compos } = await supabase
    .from('session_compo')
    .select('id, ue')
    .eq('session', sessionId)

  ueList.value = compos || []

  const { data: all } = await supabase.from('ue').select('ue')
  allUe.value = all ? all.map((ue) => ue.ue) : []
})

const addUe = async () => {
  if (!selectedUe.value) return

  const { data } = await supabase
    .from('session_compo')
    .insert({
      session: sessionId,
      ue: selectedUe.value,
    })
    .select()

  if (data && data.length > 0) {
    ueList.value.push(data[0])
    selectedUe.value = ''
  }
}

const removeUe = async (ueName) => {
  const { error } = await supabase
    .from('session_compo')
    .delete()
    .eq('session', sessionId)
    .eq('ue', ueName)

  if (!error) {
    ueList.value = ueList.value.filter((ue) => ue.ue !== ueName)
  }
}
</script>
