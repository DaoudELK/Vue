<template>
  <div class="p-6">
    <PageHeader :breadcrumb="breadcrumb">
      Prise de présence du local {{ $route.params.roomLabel }}
      <span v-if="currentSupervisor"> par {{ currentSupervisor }}</span>
    </PageHeader>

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

    <!-- Section de recherche avancée -->
    <div class="mb-6 bg-gray-50 p-4 rounded-lg">
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <!-- Recherche générale -->
        <div>
          <label for="search-input" class="block mb-1 font-semibold">
            Recherche rapide
          </label>
          <input
            id="search-input"
            v-model="searchQuery"
            type="text"
            placeholder="Rechercher..."
            class="w-full border p-2 rounded"
            @input="handleSearch"
          />
          <!-- Suggestions de recherche -->
          <div v-if="showSuggestions && searchSuggestions.length > 0" 
               class="absolute z-10 bg-white border rounded-md shadow-lg mt-1 w-full max-h-60 overflow-y-auto">
            <div v-for="suggestion in searchSuggestions" 
                 :key="suggestion.matricule"
                 @click="selectSuggestion(suggestion)"
                 class="p-2 hover:bg-gray-100 cursor-pointer">
              {{ suggestion.matricule }} - {{ suggestion.nom }} {{ suggestion.prenom }}
            </div>
          </div>
        </div>

        <!-- Filtres spécifiques -->
        <div>
          <label for="group-filter" class="block mb-1 font-semibold">Groupe</label>
          <select
            id="group-filter"
            v-model="filters.group"
            class="w-full border p-2 rounded"
          >
            <option value="">Tous les groupes</option>
            <option v-for="group in uniqueGroups" :key="group" :value="group">
              {{ group }}
            </option>
          </select>
        </div>

        <div>
          <label for="presence-filter" class="block mb-1 font-semibold">Présence</label>
          <select
            id="presence-filter"
            v-model="filters.presence"
            class="w-full border p-2 rounded"
          >
            <option value="">Tous</option>
            <option value="present">Présents</option>
            <option value="absent">Absents</option>
          </select>
        </div>

        <div>
          <label for="sort-by" class="block mb-1 font-semibold">Trier par</label>
          <select
            id="sort-by"
            v-model="sortConfig.key"
            class="w-full border p-2 rounded"
          >
            <option value="matricule">Matricule</option>
            <option value="nom">Nom</option>
            <option value="prenom">Prénom</option>
            <option value="group">Groupe</option>
          </select>
          <button
            @click="toggleSortDirection"
            class="mt-2 text-sm text-blue-600 hover:text-blue-800"
          >
            {{ sortConfig.direction === 'asc' ? '↑' : '↓' }} {{ sortConfig.direction === 'asc' ? 'Croissant' : 'Décroissant' }}
          </button>
        </div>
      </div>
    </div>

    <!-- Table des étudiants -->
    <div class="overflow-x-auto">
      <table class="w-full border mt-6">
        <thead>
          <tr class="bg-gray-100">
            <th 
              v-for="header in tableHeaders" 
              :key="header.key"
              class="p-2 text-left cursor-pointer hover:bg-gray-200"
              @click="sortBy(header.key)"
            >
              {{ header.label }}
              <span v-if="sortConfig.key === header.key">
                {{ sortConfig.direction === 'asc' ? '↑' : '↓' }}
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="student in paginatedStudents"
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

    <!-- Pagination -->
    <div class="mt-4 flex justify-between items-center">
      <div class="text-sm text-gray-600">
        Affichage de {{ paginationStart }} à {{ paginationEnd }} sur {{ filteredStudents.length }} étudiants
      </div>
      <div class="flex gap-2">
        <button
          @click="currentPage--"
          :disabled="currentPage === 1"
          class="px-3 py-1 border rounded disabled:opacity-50"
        >
          Précédent
        </button>
        <span class="px-3 py-1">Page {{ currentPage }} sur {{ totalPages }}</span>
        <button
          @click="currentPage++"
          :disabled="currentPage === totalPages"
          class="px-3 py-1 border rounded disabled:opacity-50"
        >
          Suivant
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, onMounted, computed, watch } from 'vue'
import { useRoute } from 'vue-router'
import { supabase } from '@/lib/supabase'
import PageHeader from '@/components/PageHeader.vue'

export default {
  name: 'AttendanceView',
  components: {
    PageHeader
  },
  setup() {
    const route = useRoute()
    const eventId = parseInt(route.params.id)
    const roomLabel = route.params.roomLabel

    // États de base
    const teachers = ref([])
    const selectedSupervisor = ref('')
    const currentSupervisor = ref('')
    const students = ref([])
    const presentMatricules = ref([])
    const examinationRoomId = ref(null)
    const examinationRoomIds = ref([])
    const searchQuery = ref('')
    const showSuggestions = ref(false)
    const searchSuggestions = ref([])
    let searchTimeout = null

    // Ajout des variables manquantes
    const sessionId = ref(null)
    const sessionCompoId = ref(null)
    const ueCode = ref('')

    // Configuration du tri
    const sortConfig = ref({
      key: 'matricule',
      direction: 'asc'
    })

    // Filtres
    const filters = ref({
      group: '',
      presence: ''
    })

    // Pagination
    const currentPage = ref(1)
    const itemsPerPage = 10

    // Headers du tableau
    const tableHeaders = [
      { key: 'matricule', label: 'MATRICULE' },
      { key: 'group', label: 'GROUP' },
      { key: 'nom', label: 'NOM' },
      { key: 'prenom', label: 'PRÉNOM' }
    ]

    // Computed properties
    const uniqueGroups = computed(() => {
      return [...new Set(students.value.map(s => s.group))]
    })

    const breadcrumb = computed(() => [
      { label: 'Accueil', to: '/' },
      { label: 'Sessions', to: '/sessions' },
      { label: ueCode.value || 'UE', to: sessionId.value ? `/sessions/${sessionId.value}` : '' },
      { label: 'Épreuves', to: sessionId.value ? `/events/${sessionCompoId.value}` : '' },
      { label: 'Locaux', to: `/epreuve/${eventId}/${roomLabel}` },
      { label: 'Présence' },
    ])

    const filteredStudents = computed(() => {
      let result = students.value

      // Filtre de recherche
      if (searchQuery.value) {
        const query = searchQuery.value.toLowerCase()
        result = result.filter(student =>
          student.matricule.toLowerCase().includes(query) ||
          student.nom.toLowerCase().includes(query) ||
          student.prenom.toLowerCase().includes(query) ||
          student.group.toLowerCase().includes(query)
        )
      }

      // Filtre par groupe
      if (filters.value.group) {
        result = result.filter(student => student.group === filters.value.group)
      }

      // Filtre par présence
      if (filters.value.presence) {
        result = result.filter(student => {
          const isPresent = presentMatricules.value.includes(student.matricule)
          return filters.value.presence === 'present' ? isPresent : !isPresent
        })
      }

      // Tri
      result = [...result].sort((a, b) => {
        const aValue = a[sortConfig.value.key]
        const bValue = b[sortConfig.value.key]
        const modifier = sortConfig.value.direction === 'asc' ? 1 : -1
        return aValue.localeCompare(bValue) * modifier
      })

      return result
    })

    const totalPages = computed(() => 
      Math.ceil(filteredStudents.value.length / itemsPerPage)
    )

    const paginatedStudents = computed(() => {
      const start = (currentPage.value - 1) * itemsPerPage
      const end = start + itemsPerPage
      return filteredStudents.value.slice(start, end)
    })

    const paginationStart = computed(() => 
      (currentPage.value - 1) * itemsPerPage + 1
    )

    const paginationEnd = computed(() => 
      Math.min(currentPage.value * itemsPerPage, filteredStudents.value.length)
    )

    // Méthodes
    const handleSearch = () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout)
      }
      
      searchTimeout = setTimeout(() => {
        if (searchQuery.value.length >= 2) {
          const query = searchQuery.value.toLowerCase()
          searchSuggestions.value = students.value
            .filter(student =>
              student.matricule.toLowerCase().includes(query) ||
              student.nom.toLowerCase().includes(query) ||
              student.prenom.toLowerCase().includes(query)
            )
            .slice(0, 5)
          showSuggestions.value = true
        } else {
          showSuggestions.value = false
          searchSuggestions.value = []
        }
      }, 300)
    }

    const selectSuggestion = (suggestion) => {
      searchQuery.value = `${suggestion.matricule} - ${suggestion.nom} ${suggestion.prenom}`
      showSuggestions.value = false
    }

    const sortBy = (key) => {
      if (sortConfig.value.key === key) {
        sortConfig.value.direction = sortConfig.value.direction === 'asc' ? 'desc' : 'asc'
      } else {
        sortConfig.value.key = key
        sortConfig.value.direction = 'asc'
      }
    }

    const toggleSortDirection = () => {
      sortConfig.value.direction = sortConfig.value.direction === 'asc' ? 'desc' : 'asc'
    }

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

    // Watchers
    watch([filters, sortConfig], () => {
      currentPage.value = 1
    })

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

      const studentIds = paeData.map((p) => p.student_id)

      const { data: studentInfos } = await supabase
        .from('student')
        .select('student_id, firstname, lastname')
        .in('student_id', studentIds)

      students.value = paeData.map((p) => {
        const match = studentInfos.find((s) => s.student_id === p.student_id)
        return {
          matricule: p.student_id,
          group: p.group,
          nom: match?.lastname || '',
          prenom: match?.firstname || '',
        }
      })

      const { data: examData } = await supabase
        .from('examination')
        .select('student')
        .eq('examination_room', examinationRoomId.value)
      presentMatricules.value = (examData || []).map((e) => e.student)
    })

    return {
      teachers,
      selectedSupervisor,
      currentSupervisor,
      students,
      presentMatricules,
      examinationRoomId,
      examinationRoomIds,
      sessionId,
      sessionCompoId,
      ueCode,
      breadcrumb,
      togglePresence,
      updateSupervisor,
      searchQuery,
      showSuggestions,
      searchSuggestions,
      filters,
      sortConfig,
      currentPage,
      itemsPerPage,
      tableHeaders,
      uniqueGroups,
      filteredStudents,
      paginatedStudents,
      totalPages,
      paginationStart,
      paginationEnd,
      handleSearch,
      selectSuggestion,
      sortBy,
      toggleSortDirection
    }
  }
}
</script>

<style scoped>
.overflow-x-auto {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}
</style>