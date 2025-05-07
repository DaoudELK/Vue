<template>
  <div class="modal">
    <div class="modal-content">
      <h3 class="text-lg font-semibold mb-2">Choisir un surveillant</h3>

      <select v-model="selected" class="w-full border p-2 rounded mb-4">
        <option disabled value="">-- Sélectionnez --</option>
        <option v-for="s in supervisors" :key="s.acro" :value="s.acro">
          {{ s.names }}
        </option>
      </select>

      <div class="actions flex justify-end gap-2">
        <button @click="$emit('close')" class="bg-gray-300 px-4 py-2 rounded hover:bg-gray-400">
          Annuler
        </button>
        <button
          @click="save"
          class="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
        >
          Valider
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const emit = defineEmits(['close', 'save']) // ✅ essentiel

const supervisors = ref([])
const selected = ref('')

onMounted(async () => {
  try {
    const res = await fetch('/api/supervisors/')
    if (!res.ok) throw new Error(`Erreur serveur : ${res.status}`)
    supervisors.value = await res.json()
  } catch (err) {
    console.error('Erreur dans SupervisorModal:', err)
    supervisors.value = []
  }
})

function save() {
  if (selected.value) {
    emit('save', selected.value)
  }
}
</script>

<style>
.modal {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}
.modal-content {
  background: white;
  padding: 24px;
  border-radius: 8px;
  width: 300px;
}
</style>
