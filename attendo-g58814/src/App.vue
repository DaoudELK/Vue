<template>
  <div>
    <!-- Header -->
    <header class="bg-black text-purple-500 text-center py-4 text-3xl font-bold">
      <RouterLink to="/" class="hover: hover:text-purple-300 transition"> Attendo </RouterLink>
    </header>

    <!-- Navigation + Google Button -->
    <nav class="flex items-center justify-between bg-gray-100 px-6 py-3 shadow">
      <div class="flex space-x-6 text-gray-700 font-medium">
        <RouterLink
          to="/"
          class="hover:text-purple-600 border-b-2 border-transparent hover:border-purple-600 transition"
        >
          Accueil
        </RouterLink>
        <RouterLink
          v-if="user"
          to="/sessions"
          class="hover:text-purple-600 border-b-2 border-transparent hover:border-purple-600 transition"
        >
          Sessions
        </RouterLink>

        <RouterLink
          to="/apropos"
          class="hover:text-purple-600 border-b-2 border-transparent hover:border-purple-600 transition"
        >
          À propos
        </RouterLink>
      </div>

      <div class="flex items-center space-x-4">
        <span v-if="user" class="text-gray-700 font-semibold">{{ user.email }}</span>
        <button
          v-if="!user"
          @click="login"
          class="border border-gray-400 px-4 py-1 rounded bg-white text-gray-700 hover:bg-purple-600 hover:text-white transition"
        >
          Connexion avec Google
        </button>
        <button
          v-else
          @click="logout"
          class="border border-gray-400 px-4 py-1 rounded bg-white text-gray-700 hover:bg-red-500 hover:text-white transition"
        >
          Déconnexion
        </button>
      </div>
    </nav>

    <!-- Contenu des vues -->
    <main class="p-6">
      <RouterView />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { supabase } from './lib/supabase'
import { useRouter } from 'vue-router'

const user = ref(null)
const router = useRouter()

onMounted(async () => {
  const {
    data: { session },
  } = await supabase.auth.getSession()
  user.value = session?.user || null

  supabase.auth.onAuthStateChange((_event, session) => {
    user.value = session?.user || null
  })
})

const login = async () => {
  await supabase.auth.signInWithOAuth({ provider: 'google' })
}

const logout = async () => {
  await supabase.auth.signOut()
  router.push('/')
}
</script>
