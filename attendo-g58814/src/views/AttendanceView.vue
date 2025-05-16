<template>
  <div class="p-6">
    <PageHeader :breadcrumb="breadcrumb">
      Prise de présence du local {{ $route.params.roomLabel }}
      <span v-if="currentSupervisor"> par {{ currentSupervisor }}</span>
    </PageHeader>

    <!-- Compteur d'étudiants basé sur la capacité de la salle -->
    <div class="mb-4 p-4 bg-gray-50 rounded-lg">
      <div class="flex justify-between items-center">
        <div>
          <div class="text-sm font-medium text-gray-600">Occupation de la salle</div>
          <div class="text-2xl font-bold" :class="getOccupancyClass()">
            {{ presentMatricules.length }} / {{ roomCapacity }}
          </div>
        </div>
        <div class="text-right">
          <div class="text-sm font-medium text-gray-600">Taux d'occupation</div>
          <div class="text-2xl font-bold" :class="getOccupancyClass()">
            {{ getOccupancyRate() }}%
          </div>
        </div>
      </div>
    </div>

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
          <div class="flex gap-2">
            <select 
              v-model="searchType" 
              class="border p-2 rounded"
              @change="searchQuery = ''"
            >
              <option value="matricule">Par matricule</option>
              <option value="nom">Par nom</option>
              <option value="prenom">Par prénom</option>
            </select>
            <input
              id="search-input"
              v-model="searchQuery"
              type="text"
              :placeholder="`Rechercher par ${searchType}...`"
              class="w-full border p-2 rounded"
              @input="handleSearch"
            />
          </div>
          <!-- Suggestions de recherche -->
          <div v-if="showSuggestions && searchSuggestions.length > 0" 
               class="absolute z-10 bg-white border rounded-md shadow-lg mt-1 w-full max-h-60 overflow-y-auto">
            <div v-for="suggestion in searchSuggestions" 
                 :key="suggestion.matricule"
                 @click="selectSuggestion(suggestion)"
                 class="p-2 hover:bg-gray-100 cursor-pointer">
              <div class="font-semibold">{{ suggestion.matricule }}</div>
              <div class="text-sm text-gray-600">
                {{ suggestion.nom }} {{ suggestion.prenom }}
              </div>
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

    <!-- Modal de confirmation avec fond clair -->
    <div v-if="showConfirmationModal" class="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-50">
      <div class="bg-white p-6 rounded-lg shadow-xl max-w-md w-full mx-4 border border-gray-200">
        <div class="flex items-center gap-3 mb-4">
          <div class="p-2 bg-blue-100 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-gray-800">Confirmation de transfert</h3>
        </div>

        <div class="mb-6">
          <p class="text-gray-600 mb-2">
            {{ transferType === 'supervisor' ? 'Le surveillant' : 'L\'étudiant' }} 
            <span class="font-semibold text-gray-800">{{ selectedStudent?.matricule }} - {{ selectedStudent?.nom }} {{ selectedStudent?.prenom }}</span> 
            est déjà présent dans une autre salle.
          </p>
          <p class="text-sm text-gray-500">
            Voulez-vous le transférer dans cette salle ?
          </p>
        </div>

        <div class="flex justify-end gap-3">
          <button
            @click="cancelTransfer"
            class="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Annuler
          </button>
          <button
            @click="confirmTransfer"
            class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Confirmer le transfert
          </button>
        </div>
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

    // Ajout d'un nouveau ref pour le type de recherche
    const searchType = ref('matricule') // 'matricule', 'nom', ou 'prenom'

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
            .filter(student => {
              switch (searchType.value) {
                case 'matricule':
                  return student.matricule.includes(searchQuery.value)
                case 'nom':
                  return student.nom.toLowerCase().includes(query)
                case 'prenom':
                  return student.prenom.toLowerCase().includes(query)
                default:
                  return false
              }
            })
            .slice(0, 5)
          showSuggestions.value = true
        } else {
          showSuggestions.value = false
          searchSuggestions.value = []
        }
      }, 300)
    }

    const selectSuggestion = (suggestion) => {
      switch (searchType.value) {
        case 'matricule':
          searchQuery.value = suggestion.matricule
          break
        case 'nom':
          searchQuery.value = suggestion.nom
          break
        case 'prenom':
          searchQuery.value = suggestion.prenom
          break
      }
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

    const showConfirmationModal = ref(false)
    const selectedStudent = ref(null)
    const transferType = ref('student') // 'student' ou 'supervisor'

    const togglePresence = async (matricule) => {
      const index = presentMatricules.value.indexOf(matricule)

      if (index === -1) {
        // Vérifier si l'étudiant est déjà dans une autre salle
        const { data: existingExams } = await supabase
          .from('examination')
          .select('examination_room')
          .eq('student', matricule)
          .in('examination_room', examinationRoomIds.value)
          .neq('examination_room', examinationRoomId.value)

        if (existingExams && existingExams.length > 0) {
          // L'étudiant est dans une autre salle, afficher la modal
          selectedStudent.value = students.value.find(s => s.matricule === matricule)
          transferType.value = 'student' // Définir le type comme étudiant
          showConfirmationModal.value = true
          return
        }

        // Si l'étudiant n'est dans aucune autre salle, procéder normalement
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

    const confirmTransfer = async () => {
      if (!selectedStudent.value) return

      // Vérifier si c'est un surveillant ou un étudiant
      const isSupervisor = teachers.value.some(t => t.acro === selectedStudent.value.matricule)

      if (isSupervisor) {
        // Supprimer le surveillant de toutes les autres salles
        await supabase
          .from('examination_room')
          .update({ supervisor: null })
          .eq('supervisor', selectedStudent.value.matricule)
          .in('id', examinationRoomIds.value)

        // Ajouter le surveillant à la salle actuelle
        await supabase
          .from('examination_room')
          .update({ supervisor: selectedStudent.value.matricule })
          .eq('id', examinationRoomId.value)

        currentSupervisor.value = selectedStudent.value.matricule
      } else {
        // Supprimer l'étudiant de toutes les autres salles
        await supabase
          .from('examination')
          .delete()
          .eq('student', selectedStudent.value.matricule)
          .in('examination_room', examinationRoomIds.value)

        // Ajouter l'étudiant à la salle actuelle
        await supabase
          .from('examination')
          .insert({ 
            student: selectedStudent.value.matricule, 
            examination_room: examinationRoomId.value 
          })

        presentMatricules.value.push(selectedStudent.value.matricule)
      }
      
      // Réinitialiser et fermer la modal
      selectedStudent.value = null
      showConfirmationModal.value = false
    }

    const cancelTransfer = () => {
      selectedStudent.value = null
      showConfirmationModal.value = false
    }

    const updateSupervisor = async () => {
      if (!selectedSupervisor.value || !examinationRoomId.value) return

      const { data: existingRooms } = await supabase
        .from('examination_room')
        .select('id, room')
        .eq('supervisor', selectedSupervisor.value)
        .in('id', examinationRoomIds.value)
        .neq('id', examinationRoomId.value)

      if (existingRooms && existingRooms.length > 0) {
        selectedStudent.value = {
          matricule: selectedSupervisor.value,
          nom: teachers.value.find(t => t.acro === selectedSupervisor.value)?.names || '',
          prenom: ''
        }
        transferType.value = 'supervisor' // Définir le type comme surveillant
        showConfirmationModal.value = true
        return
      }

      // Si le surveillant n'est pas assigné ailleurs, procéder normalement
      await supabase
        .from('examination_room')
        .update({ supervisor: selectedSupervisor.value })
        .eq('id', examinationRoomId.value)

      currentSupervisor.value = selectedSupervisor.value
    }

    // Nouvelles méthodes
    const roomCapacity = ref(0)

    const getOccupancyRate = () => {
      if (roomCapacity.value === 0) return 0
      return Math.round((presentMatricules.value.length / roomCapacity.value) * 100)
    }

    const getOccupancyClass = () => {
      const rate = getOccupancyRate()
      if (rate >= 100) return 'text-red-600'
      if (rate >= 80) return 'text-yellow-600'
      return 'text-green-600'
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
        .select('*, room:room(label, capacity)')
        .eq('event', eventId)
        .eq('room', roomLabel)
        .single()
      if (!examRoom) return
      examinationRoomId.value = examRoom.id
      selectedSupervisor.value = examRoom.supervisor || ''
      currentSupervisor.value = examRoom.supervisor || ''
      roomCapacity.value = examRoom.room?.capacity || 0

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
      toggleSortDirection,
      roomCapacity,
      getOccupancyRate,
      getOccupancyClass,
      showConfirmationModal,
      selectedStudent,
      confirmTransfer,
      cancelTransfer,
      searchType,
      transferType
    }
  }
}
</script>

<style scoped>
.overflow-x-auto {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
}

/* Animation pour la modal */
.fixed {
  animation: fadeIn 0.2s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}
</style>