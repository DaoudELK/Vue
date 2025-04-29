<template>
  <div class="p-6">
    <h2 class="text-2xl font-bold mb-4">Liste des locaux pour Examen - {{ eventCode }}</h2>

    <div class="flex flex-wrap gap-4 mb-6">
      <div
        v-for="room in assignedRooms"
        :key="room.room"
        class="border p-4 rounded shadow w-40 text-center"
      >
        <div class="text-xl font-semibold">{{ room.label }}</div>
        <div class="text-sm text-gray-500 mb-2">0 / {{ room.capacity }}</div>
        <div class="font-bold">Surveillant</div>
        <div class="uppercase text-xs">{{ room.supervisor }}</div>
      </div>
    </div>

    <div>
      <label class="block mb-2 font-semibold">Ajouter un local</label>
      <div class="flex gap-2">
        <select v-model="selectedRoom" class="border p-2 rounded">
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

const route = useRoute()
const eventId = route.params.id
const eventCode = ref('') // à remplir si tu veux afficher "4WEB3D" dynamiquement

const allRooms = ref([])
const assignedRooms = ref([])
const selectedRoom = ref('')

const availableRooms = computed(() =>
  allRooms.value.filter((room) => !assignedRooms.value.some((r) => r.room === room.label)),
)

onMounted(async () => {
  // Charger tous les locaux
  const { data: rooms } = await supabase.from('room').select('*')
  allRooms.value = rooms || []

  // Charger les locaux déjà assignés à l’épreuve
  const { data: examRooms } = await supabase
    .from('examination_room')
    .select('*')
    .eq('event', eventId)

  assignedRooms.value = (examRooms || []).map((r) => {
    const roomInfo = rooms.find((room) => room.label === r.room)
    return {
      ...r,
      label: r.room,
      capacity: roomInfo?.capacity || 0,
    }
  })
})

const addRoom = async () => {
  if (!selectedRoom.value) return

  await supabase.from('examination_room').insert({
    event: eventId,
    room: selectedRoom.value,
    supervisor: '', // champ vide par défaut
  })

  const roomInfo = allRooms.value.find((r) => r.label === selectedRoom.value)
  assignedRooms.value.push({
    room: selectedRoom.value,
    label: selectedRoom.value,
    supervisor: '',
    capacity: roomInfo?.capacity || 0,
  })

  selectedRoom.value = ''
}
</script>
