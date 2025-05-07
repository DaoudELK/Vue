<template>
  <div class="p-6">
    <Breadcrumb :items="breadcrumb" />

    <h2 class="text-2xl font-bold mb-4">Liste des locaux pour Épreuve - {{ eventLabel }}</h2>

    <div class="flex flex-wrap gap-4 mb-6">
      <div
        v-for="room in assignedRooms"
        :key="room.id"
        class="border p-4 rounded shadow w-40 text-center bg-white relative"
      >
        <div class="text-xl font-semibold">{{ room.label }}</div>
        <div
          class="text-sm mb-2"
          :class="
            (examinationByRoom[room.id] || 0) >= room.capacity
              ? 'text-red-600 font-bold'
              : 'text-gray-500'
          "
        >
          {{ examinationByRoom[room.id] || 0 }} / {{ room.capacity }}
          <span
            v-if="(examinationByRoom[room.id] || 0) >= room.capacity"
            class="ml-1 bg-red-100 text-red-700 text-xs font-semibold px-2 py-0.5 rounded-full"
          >
            Salle pleine
          </span>
        </div>

        <div class="font-bold">Surveillant</div>
        <div class="uppercase text-xs mb-2">{{ room.supervisor || '-' }}</div>

        <div class="mt-3">
          <button
            @click="removeRoom(room.id)"
            class="w-full text-white text-sm bg-red-600 px-2 py-1 rounded hover:bg-red-700 transition"
          >
            Supprimer
          </button>

          <router-link
            :to="{
              name: 'attendance',
              params: {
                id: eventId,
                roomLabel: room.label,
              },
            }"
            class="block w-full text-center mt-2 text-white bg-blue-600 px-2 py-1 rounded hover:bg-blue-700 transition"
          >
            Prise de présence
          </router-link>
        </div>
      </div>
    </div>

    <div>
      <label class="block mb-2 font-semibold">Ajouter un local</label>
      <div class="flex gap-2">
        <select v-model="selectedRoom" class="border p-2 rounded w-full">
          <option disabled value="">Choisissez un local</option>
          <option v-for="room in availableRooms" :key="room.label" :value="room.label">
            {{ room.label }}
          </option>
        </select>
        <button
          @click="addRoom"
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
const eventId = parseInt(route.params.id)
const eventLabel = route.params.label

const allRooms = ref([])
const assignedRooms = ref([])
const selectedRoom = ref('')
const sessionId = ref(null)
const ueCode = ref('')
const sessionCompoId = ref(null)
const examinationByRoom = ref({})

const breadcrumb = computed(() => [
  { label: 'Accueil', to: '/' },
  { label: 'Sessions', to: '/sessions' },
  { label: ueCode.value || 'UE', to: sessionId.value ? `/sessions/${sessionId.value}` : '' },
  { label: 'Épreuves', to: sessionId.value ? `/events/${sessionCompoId.value}` : '' },
  { label: 'Locaux' },
])

const availableRooms = computed(() =>
  allRooms.value.filter((room) => !assignedRooms.value.some((r) => r.room === room.label)),
)

onMounted(async () => {
  await loadData()
})

const loadData = async () => {
  const { data: event } = await supabase
    .from('event')
    .select('label, session_compo')
    .eq('id', eventId)
    .single()
  sessionCompoId.value = event?.session_compo || null

  const { data: compos } = await supabase
    .from('session_compo')
    .select('ue, session')
    .eq('id', sessionCompoId.value)
    .single()

  if (compos) {
    ueCode.value = compos.ue
    sessionId.value = compos.session
  }

  const { data: rooms } = await supabase.from('room').select('*')
  allRooms.value = rooms || []

  const { data: examRooms } = await supabase
    .from('examination_room')
    .select('*')
    .eq('event', eventId)

  assignedRooms.value = (examRooms || []).map((r) => {
    const roomInfo = rooms.find((room) => room.label === r.room)
    return {
      id: r.id,
      room: r.room,
      label: r.room,
      supervisor: r.supervisor,
      capacity: roomInfo?.capacity || 0,
    }
  })

  const { data: examinations } = await supabase
    .from('examination')
    .select('examination_room')
    .in(
      'examination_room',
      examRooms.map((r) => r.id),
    )

  const counts = {}
  for (const e of examinations || []) {
    counts[e.examination_room] = (counts[e.examination_room] || 0) + 1
  }
  examinationByRoom.value = counts
}

const addRoom = async () => {
  if (!selectedRoom.value) return

  const insertResult = await supabase
    .from('examination_room')
    .insert({
      event: eventId,
      room: selectedRoom.value,
      supervisor: 'ABE',
    })
    .select()

  const inserted = insertResult.data
  const insertError = insertResult.error

  if (!insertError && inserted && inserted.length > 0) {
    await loadData() // recharge tout proprement
    selectedRoom.value = ''
  }
}

const removeRoom = async (examinationRoomId) => {
  const { error } = await supabase.from('examination_room').delete().eq('id', examinationRoomId)

  if (!error) {
    await loadData() // recharge la liste
  }
}
</script>
