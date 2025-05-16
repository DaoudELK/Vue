<template>
  <div class="p-6">
    <PageHeader :breadcrumb="breadcrumb">
      Session <em>{{ sessionName }}</em>
    </PageHeader>

    <div v-for="(ueGroup, year) in groupedUe" :key="year" class="mb-8">
      <h3 class="text-xl font-semibold mb-2">{{ year }}</h3>
      <table class="w-full border">
        <thead>
          <tr class="bg-gray-200">
            <th class="p-2 text-left">UE</th>
            <th class="p-2 text-right">Action</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="compo in ueGroup" :key="compo.id">
            <td class="p-2 border-t">
              <router-link :to="`/events/${compo.id}`" class="text-blue-600 hover:underline">
                {{ compo.ue }}
              </router-link>
            </td>
            <td class="p-2 border-t text-right">
              <button @click="removeUe(compo.ue)" class="text-red-600 hover:underline">
                Supprimer
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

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

<script>
import { supabase } from '@/lib/supabase'
import PageHeader from '@/components/PageHeader.vue'

export default {
  name: 'SessionDetail',
  components: {
    PageHeader
  },
  data() {
    return {
      sessionName: '',
      ueList: [],
      allUe: [],
      selectedUe: ''
    }
  },
  computed: {
    breadcrumb() {
      return [
        { label: 'Accueil', to: '/' },
        { label: 'Sessions', to: '/sessions' },
        { label: this.sessionName || '...' }
      ]
    },
    groupedUe() {
      const groups = {}
      for (const compo of this.ueList) {
        const year = this.getYearLabel(compo.ue)
        if (!groups[year]) groups[year] = []
        groups[year].push(compo)
      }
      return groups
    },
    availableUe() {
      return this.allUe.filter((ue) => !this.ueList.map((c) => c.ue).includes(ue))
    }
  },
  created() {
    this.sessionId = this.$route.params.id.split(':')[0]
  },
  mounted() {
    this.initializeData()
  },
  methods: {
    getYearLabel(code) {
      if (code.startsWith('1') || code.startsWith('2') ) return '1ère année'
      if (code.startsWith('3') || code.startsWith('4')) return '2ème année'
      return '3ème'
    },
    async initializeData() {
      const { data: session } = await supabase
        .from('session')
        .select()
        .eq('id', this.sessionId)
        .single()
      this.sessionName = session?.label || 'inconnue'

      const { data: compos } = await supabase
        .from('session_compo')
        .select('id, ue')
        .eq('session', this.sessionId)

      this.ueList = compos || []

      const { data: all } = await supabase.from('ue').select('ue')
      this.allUe = all ? all.map((ue) => ue.ue) : []
    },
    async addUe() {
      if (!this.selectedUe) return

      const { data } = await supabase
        .from('session_compo')
        .insert({
          session: this.sessionId,
          ue: this.selectedUe
        })
        .select()

      if (data && data.length > 0) {
        this.ueList.push(data[0])
        this.selectedUe = ''
      }
    },
    async removeUe(ueName) {
      const { error } = await supabase
        .from('session_compo')
        .delete()
        .eq('session', this.sessionId)
        .eq('ue', ueName)

      if (!error) {
        this.ueList = this.ueList.filter((ue) => ue.ue !== ueName)
      }
    }
  }
}
</script>
