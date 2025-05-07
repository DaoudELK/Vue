<template>
  <div class="p-6">
    <Breadcrumb :items="breadcrumb" />

    <h2 class="text-2xl font-bold mb-4">
      Prise de présence du local {{ roomLabel }}
      <span v-if="currentSupervisor"> par {{ currentSupervisor }}</span>
    </h2>

    <div class="mb-4">
      <label for="supervisor-select" class="block mb-1 font-semibold">
        Choisir/modifier le surveillant
      </label>
      <div class="flex gap-2">
        <select
          id="supervisor-select"
          name="supervisor"
          v-model="selectedSupervisor"
          class="border p-2 rounded"
        >
          <option disabled value="">-- Sélectionnez un surveillant --</option>
          <option v-for="t in teachers" :key="t.acro" :value="t.acro">
            {{ t.acro }} - {{ t.names }}
          </option>
        </select>
        <button
          @click="updateSupervisor"
          class="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700"
        >
          Définir le surveillant
        </button>
      </div>
    </div>

    <table class="w-full border mt-6">
      <thead>
        <tr class="bg-gray-100">
          <th class="p-2 text-left">MATRICULE</th>
          <th class="p-2 text-left">GROUP</th>
          <th class="p-2 text-left">NOM</th>
          <th class="p-2 text-left">PRÉNOM</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="student in students"
          :key="student.matricule"
          :class="{
            'bg-blue-100': presentMatricules.includes(student.matricule),
            'cursor-pointer': true,
          }"
          @click="togglePresence(student.matricule)"
        >
          <td class="p-2 border-t">{{ student.matricule }}</td>
          <td class="p-2 border-t">{{ student.group }}</td>
          <td class="p-2 border-t">{{ student.nom }}</td>
          <td class="p-2 border-t">{{ student.prenom }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute } from 'vue-router'
import { supabase } from '@/lib/supabase'
import Breadcrumb from '@/components/Breadcrumb.vue'

const route = useRoute()
const eventId = parseInt(route.params.id)
const roomLabel = route.params.roomLabel

const teachers = ref([])
const selectedSupervisor = ref('')
const currentSupervisor = ref('')
const students = ref([])
const presentMatricules = ref([])
const examinationRoomId = ref(null)
const examinationRoomIds = ref([])

const sessionId = ref(null)
const sessionCompoId = ref(null)
const ueCode = ref('')

const breadcrumb = computed(() => [
  { label: 'Accueil', to: '/' },
  { label: 'Sessions', to: '/sessions' },
  { label: ueCode.value || 'UE', to: sessionId.value ? `/sessions/${sessionId.value}` : '' },
  { label: 'Épreuves', to: sessionId.value ? `/events/${sessionCompoId.value}` : '' },
  { label: 'Locaux', to: `/epreuve/${eventId}/${roomLabel}` },
  { label: 'Présence' },
])

onMounted(async () => {
  const { data: teacherData } = await supabase.from('teacher').select('acro, names')
  teachers.value = teacherData || []

  const { data: examRoom } = await supabase
    .from('examination_room')
    .select('*')
    .eq('event', eventId)
    .eq('room', roomLabel)
    .single()
  if (!examRoom) return
  examinationRoomId.value = examRoom.id
  selectedSupervisor.value = examRoom.supervisor || ''
  currentSupervisor.value = examRoom.supervisor || ''

  const { data: allRooms } = await supabase
    .from('examination_room')
    .select('id')
    .eq('event', eventId)
  examinationRoomIds.value = (allRooms || []).map((r) => r.id)

  const { data: eventData } = await supabase
    .from('event')
    .select('session_compo')
    .eq('id', eventId)
    .single()
  if (!eventData) return
  sessionCompoId.value = eventData.session_compo

  const { data: compo } = await supabase
    .from('session_compo')
    .select('ue, session')
    .eq('id', sessionCompoId.value)
    .single()
  ueCode.value = compo?.ue || ''
  sessionId.value = compo?.session || null

  const { data: paeData } = await supabase
    .from('pae')
    .select('student_id, group')
    .eq('ue', ueCode.value)

  console.log("paeData:", paeData);

  const studentIds = paeData.map((p) => p.student_id)

  const { data: studentInfos } = await supabase
    .from('student')
    .select('student_id, firstname, lastname')
    .in('student_id', studentIds)

  console.log('studentIds:', studentIds)
  students.value = paeData.map((p) => {
    const match = studentInfos.find((s) => s.student_id === p.student_id)
    return {
      matricule: p.student_id,
      group: p.group,
      nom: match?.lastname || '',
      prenom: match?.firstname || '',
    }
  })
  console.log("studentInfos récupérés :", studentInfos);


  console.log('Étudiants trouvés :', students.value)

  const { data: examData } = await supabase
    .from('examination')
    .select('student')
    .eq('examination_room', examinationRoomId.value)
  presentMatricules.value = (examData || []).map((e) => e.student)
})

const togglePresence = async (matricule) => {
  const index = presentMatricules.value.indexOf(matricule)

  if (index === -1) {
    await supabase
      .from('examination')
      .delete()
      .eq('student', matricule)
      .in('examination_room', examinationRoomIds.value)

    await supabase
      .from('examination')
      .insert({ student: matricule, examination_room: examinationRoomId.value })

    presentMatricules.value.push(matricule)
  } else {
    await supabase
      .from('examination')
      .delete()
      .match({ student: matricule, examination_room: examinationRoomId.value })
    presentMatricules.value.splice(index, 1)
  }
}

const updateSupervisor = async () => {
  if (!selectedSupervisor.value || !examinationRoomId.value) return

  await supabase
    .from('examination_room')
    .update({ supervisor: selectedSupervisor.value })
    .eq('id', examinationRoomId.value)

  currentSupervisor.value = selectedSupervisor.value
}
</script>
