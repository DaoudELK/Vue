<template>
  <div class="text-center mt-10">
    <h2 class="text-2xl font-semibold text-gray-800 mb-4">Bienvenue sur Attendo 👋</h2>

    <div v-if="!user" class="text-gray-600 text-lg">
      Veuillez vous connecter pour accéder aux sessions et aux fonctionnalités complètes.
    </div>

    <div v-else class="text-green-600 text-lg">
      Vous êtes connecté en tant que <strong>{{ user.email }}</strong
      >. Bon retour !
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from '../lib/supabase'

const user = ref(null)

onMounted(async () => {
  const {
    data: { session },
  } = await supabase.auth.getSession()
  user.value = session?.user || null

  supabase.auth.onAuthStateChange((_event, session) => {
    user.value = session?.user || null
  })
})
</script>
