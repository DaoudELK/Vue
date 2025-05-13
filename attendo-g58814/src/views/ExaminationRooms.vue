<template>
  <div class="p-6">
    <PageHeader :breadcrumb="breadcrumb">
      Liste des locaux pour Épreuve - {{ eventLabel }}
    </PageHeader>

    <div class="flex flex-wrap gap-4 mb-6">
      <div
        v-for="room in assignedRooms"
        :key="room.id"
        class="border p-4 rounded shadow w-40 text-center bg-white relative"
      >
        <div class="text-xl font-semibold">{{ room.label }}</div>
        <div
          class="text-sm mb-2"
          :class="isRoomFull(room) ? 'text-red-600 font-bold' : 'text-gray-500'"
        >
          {{ getRoomOccupancy(room) }} / {{ room.capacity }}
          <span
            v-if="isRoomFull(room)"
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
            :to="getAttendanceRoute(room)"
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

<script>
import { supabase } from '@/lib/supabase'
import PageHeader from '@/components/PageHeader.vue'

export default {
  name: 'ExaminationRooms',
  components: {
    PageHeader
  },
  data() {
    return {
      allRooms: [],
      assignedRooms: [],
      selectedRoom: '',
      sessionId: null,
      ueCode: '',
      sessionCompoId: null,
      examinationByRoom: {},
      eventId: parseInt(this.$route.params.id),
      eventLabel: this.$route.params.label
    }
  },
  computed: {
    breadcrumb() {
      return [
        { label: 'Accueil', to: '/' },
        { label: 'Sessions', to: '/sessions' },
        { label: this.ueCode || 'UE', to: this.sessionId ? `/sessions/${this.sessionId}` : '' },
        { label: 'Épreuves', to: this.sessionId ? `/events/${this.sessionCompoId}` : '' },
        { label: 'Locaux' }
      ]
    },
    availableRooms() {
      return this.allRooms.filter((room) => !this.assignedRooms.some((r) => r.room === room.label))
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    isRoomFull(room) {
      return (this.examinationByRoom[room.id] || 0) >= room.capacity
    },
    getRoomOccupancy(room) {
      return this.examinationByRoom[room.id] || 0
    },
    getAttendanceRoute(room) {
      return {
        name: 'attendance',
        params: {
          id: this.eventId,
          roomLabel: room.label,
        },
      }
    },
    async loadData() {
      try {
        const { data: event } = await this.fetchEventData()
        if (!event) return

        this.sessionCompoId = event?.session_compo || null

        const { data: compos } = await this.fetchCompositionData()
        if (compos) {
          this.ueCode = compos.ue
          this.sessionId = compos.session
        }

        const { data: rooms } = await this.fetchAllRooms()
        this.allRooms = rooms || []

        const { data: examRooms } = await this.fetchAssignedRooms()
        this.assignedRooms = this.mapAssignedRooms(examRooms, rooms)

        if (examRooms?.length > 0) {
          const { data: examinations } = await this.fetchExaminations(examRooms)
          this.examinationByRoom = this.countExaminationsByRoom(examinations)
        }
      } catch (error) {
        console.error('Erreur lors du chargement des données:', error)
        alert('Une erreur est survenue lors du chargement des données')
      }
    },
    async fetchEventData() {
      return await supabase
        .from('event')
        .select('label, session_compo')
        .eq('id', this.eventId)
        .single()
    },
    async fetchCompositionData() {
      return await supabase
        .from('session_compo')
        .select('ue, session')
        .eq('id', this.sessionCompoId)
        .single()
    },
    async fetchAllRooms() {
      return await supabase.from('room').select('*')
    },
    async fetchAssignedRooms() {
      return await supabase
        .from('examination_room')
        .select('*')
        .eq('event', this.eventId)
    },
    async fetchExaminations(examRooms) {
      return await supabase
        .from('examination')
        .select('examination_room')
        .in('examination_room', examRooms.map(r => r.id))
    },
    mapAssignedRooms(examRooms, allRooms) {
      return (examRooms || []).map(r => {
        const roomInfo = allRooms.find(room => room.label === r.room)
        return {
          id: r.id,
          room: r.room,
          label: r.room,
          supervisor: r.supervisor,
          capacity: roomInfo?.capacity || 0
        }
      })
    },
    countExaminationsByRoom(examinations) {
      const counts = {}
      for (const e of examinations || []) {
        counts[e.examination_room] = (counts[e.examination_room] || 0) + 1
      }
      return counts
    },
    async addRoom() {
      try {
        if (!this.selectedRoom) return

        const exists = await this.checkRoomExists()
        if (exists) {
          alert('Ce local est déjà assigné à cet événement')
          return
        }

        const { error } = await supabase
          .from('examination_room')
          .insert({
            event: this.eventId,
            room: this.selectedRoom,
            supervisor: null
          })

        if (error) throw error

        await this.loadData()
        this.selectedRoom = ''
      } catch (error) {
        console.error('Erreur lors de l\'ajout du local:', error)
        alert('Erreur lors de l\'ajout du local')
      }
    },
    async checkRoomExists() {
      const { data } = await supabase
        .from('examination_room')
        .select('id')
        .eq('event', this.eventId)
        .eq('room', this.selectedRoom)
      return data && data.length > 0
    },
    async removeRoom(examinationRoomId) {
      try {
        const { error } = await supabase
          .from('examination_room')
          .delete()
          .eq('id', examinationRoomId)

        if (error) throw error
        await this.loadData()
      } catch (error) {
        console.error('Erreur lors de la suppression du local:', error)
        alert('Erreur lors de la suppression du local')
      }
    }
  }
}
</script>
