<template>
  <div class="text-center mt-10">
    <PageHeader>
      Bienvenue sur Attendo 👋
    </PageHeader>

    <div v-if="!user" class="text-gray-600 text-lg">
      Veuillez vous connecter pour accéder aux sessions et aux fonctionnalités complètes.
    </div>

    <div v-else class="text-green-600 text-lg">
      Vous êtes connecté en tant que <strong>{{ user.email }}</strong
      >. Bon retour !
    </div>
  </div>
</template>

<script>
import { supabase } from '../lib/supabase'
import PageHeader from '@/components/PageHeader.vue'

export default {
  name: 'Accueil',
  components: {
    PageHeader
  },
  data() {
    return {
      user: null
    }
  },
  mounted() {
    this.initializeAuth()
  },
  methods: {
    async initializeAuth() {
      const { data: { session } } = await supabase.auth.getSession()
      this.user = session?.user || null

      supabase.auth.onAuthStateChange((_event, session) => {
        this.user = session?.user || null
      })
    }
  }
}
</script>
