<template>
  <div class="p-6">
    <PageHeader :breadcrumb="breadcrumb" titleClass="text-2xl font-bold text-gray-800">
      Sessions
    </PageHeader>

    <!-- Formulaire d'ajout -->
    <div class="mb-6 flex items-center space-x-4">
      <input
        v-model="newLabel"
        placeholder="Nom de la session"
        class="border px-4 py-2 rounded w-1/3"
      />
      <button
        @click="handleAdd"
        class="bg-purple-600 text-white px-4 py-2 rounded hover:bg-purple-700 transition"
      >
        Ajouter
      </button>
    </div>

    <!-- Table avec navigation -->
    <table class="w-full border rounded">
      <thead class="bg-gray-100">
        <tr>
          <th class="text-left px-4 py-2">Nom</th>
          <th class="text-left px-4 py-2">Détails</th>
          <th class="text-left px-4 py-2">Supprimer</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="session in sessions" :key="session.id" class="border-t">
          <td class="px-4 py-2">{{ session.label }}</td>
          <td class="px-4 py-2">
            <router-link :to="`/sessions/${session.id}`" class="text-blue-600 hover:underline">
              Voir détails
            </router-link>
          </td>
          <td class="px-4 py-2">
            <button @click="handleDelete(session.id)" class="text-red-600 hover:underline">
              Supprimer
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script>
import { getSessions, addSession, deleteSession } from '../service/listSessionsService'
import PageHeader from '@/components/PageHeader.vue'

export default {
  name: 'Sessions',
  components: {
    PageHeader
  },
  data() {
    return {
      sessions: [],
      newLabel: ''
    }
  },
  computed: {
    breadcrumb() {
      return [
        { label: 'Accueil', to: '/' },
        { label: 'Sessions' }
      ]
    }
  },
  mounted() {
    this.loadSessions()
  },
  methods: {
    async loadSessions() {
      this.sessions = await getSessions()
    },
    async handleAdd() {
      if (!this.newLabel) return
      await addSession(this.newLabel)
      this.newLabel = ''
      await this.loadSessions()
    },
    async handleDelete(id) {
      await deleteSession(id)
      await this.loadSessions()
    }
  }
}
</script>
