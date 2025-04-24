<template>
  <div class="p-6">
    <Breadcrumb />

    <h2 class="text-2xl font-bold mb-4">
      Session <em>{{ sessionName }}</em>
    </h2>

    <table class="w-full border">
      <thead>
        <tr class="bg-gray-200">
          <th class="p-2 text-left">UE</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="ueName in ueList" :key="ueName">
          <td class="p-2 border-t">
            <router-link :to="`/ue/${ueName}`" class="text-blue-600 hover:underline">
              {{ ueName }}
            </router-link>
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
        <button
          @click="addUe"
          class="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 transition"
        >
          Ajouter
        </button>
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

const availableUe = computed(() => allUe.value.filter((ue) => !ueList.value.includes(ue)))

onMounted(async () => {
  const { data: session } = await supabase.from('session').select().eq('id', sessionId).single()

  sessionName.value = session?.label || 'inconnue'

  const { data: compo } = await supabase.from('session_compo').select('ue').eq('session', sessionId)

  ueList.value = compo ? compo.map((c) => c.ue) : []

  const { data: all } = await supabase.from('ue').select('ue')
  allUe.value = all ? all.map((ue) => ue.ue) : []
})

const addUe = async () => {
  if (!selectedUe.value) return

  await supabase.from('session_compo').insert({
    session: sessionId,
    ue: selectedUe.value,
  })

  ueList.value.push(selectedUe.value)
  selectedUe.value = ''
}
</script>
