<template>
  <div class="p-6">
    <PageHeader :breadcrumb="breadcrumb">
      Liste des épreuves de {{ ueCode }} (session : {{ sessionLabel }})
    </PageHeader>

    <div class="flex gap-4 flex-wrap mb-6">
      <router-link
        v-for="event in eventList"
        :key="event.id"
        :to="`/epreuve/${event.id}/${event.label}`"
        class="w-40 h-24 border rounded flex items-center justify-center text-center shadow text-lg bg-white hover:shadow-lg transition"
      >
        {{ event.label }}
      </router-link>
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

<script>
import { supabase } from '@/lib/supabase'
import PageHeader from '@/components/PageHeader.vue'

export default {
  name: 'EventList',
  components: {
    PageHeader
  },
  data() {
    return {
      eventList: [],
      newEventLabel: '',
      ueCode: '',
      sessionLabel: '',
      sessionId: null,
      sessionCompoId: parseInt(this.$route.params.sessionCompoId)
    }
  },
  computed: {
    breadcrumb() {
      return [
        { label: 'Accueil', to: '/' },
        { label: 'Sessions', to: '/sessions' },
        { label: this.ueCode || 'UE', to: this.sessionId ? `/sessions/${this.sessionId}` : '' },
        { label: 'Épreuves' }
      ]
    }
  },
  mounted() {
    this.initializeData()
  },
  methods: {
    async initializeData() {
      const { data: events } = await supabase
        .from('event')
        .select('*')
        .eq('session_compo', this.sessionCompoId)

      this.eventList = events || []

      const { data: compo } = await supabase
        .from('session_compo')
        .select('ue, session')
        .eq('id', this.sessionCompoId)
        .single()

      if (compo) {
        this.ueCode = compo.ue
        this.sessionId = compo.session

        const { data: session } = await supabase
          .from('session')
          .select('label')
          .eq('id', compo.session)
          .single()

        this.sessionLabel = session?.label || ''
      }
    },
    async addEvent() {
      if (!this.newEventLabel) return

      const { data } = await supabase
        .from('event')
        .insert([
          {
            label: this.newEventLabel,
            session_compo: this.sessionCompoId,
            completed: false
          }
        ])
        .select()

      if (data && data.length > 0) {
        this.eventList.push(data[0])
        this.newEventLabel = ''
      }
    }
  }
}
</script>
