<!-- 📄 src/pages/EventList.vue -->
<template>
  <div class="p-6">
    <Breadcrumb />

    <h2 class="text-2xl font-bold mb-4">
      Liste des épreuves de {{ ueCode }} (session : {{ sessionLabel }})
    </h2>

    <div class="flex gap-4 flex-wrap mb-6">
      <div
        v-for="event in eventList"
        :key="event.id"
        class="w-40 h-24 border rounded flex items-center justify-center text-center shadow text-lg"
      >
        {{ event.label }}
      </div>
    </div>

    <div>
      <label class="block mb-2 font-semibold">Ajouter une épreuve</label>
      <div class="flex gap-2">
        <input
          v-model="newEventLabel"
          placeholder="bilan, projet, examen..."
          class="border p-2 rounded w-full"
        />
        <button
          @click="addEvent"
          class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
        >
          Créer
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { supabase } from '@/lib/supabase'
import Breadcrumb from '@/components/Breadcrumb.vue'

const route = useRoute()
const sessionCompoId = parseInt(route.params.sessionCompoId)

const eventList = ref([])
const newEventLabel = ref('')
const ueCode = ref('')
const sessionLabel = ref('')

onMounted(async () => {
  const { data: events } = await supabase
    .from('event')
    .select('*')
    .eq('session_compo', sessionCompoId)

  eventList.value = events || []

  const { data: compo } = await supabase
    .from('session_compo')
    .select('ue, session')
    .eq('id', sessionCompoId)
    .single()

  if (compo) {
    ueCode.value = compo.ue

    const { data: session } = await supabase
      .from('session')
      .select('label')
      .eq('id', compo.session)
      .single()

    sessionLabel.value = session?.label || ''
  }
})

const addEvent = async () => {
  if (!newEventLabel.value) return

  const { data } = await supabase
    .from('event')
    .insert([
      {
        label: newEventLabel.value,
        session_compo: sessionCompoId,
        completed: false,
      },
    ])
    .select()

  if (data && data.length > 0) {
    eventList.value.push(data[0])
    newEventLabel.value = ''
  }
}
</script>
