import { createRouter, createWebHistory } from 'vue-router'
import Accueil from '../views/Accueil.vue'
import Sessions from '../views/Sessions.vue'
import Apropos from '../views/Apropos.vue'
import { supabase } from '../lib/supabase' // ✅ ajoute cette ligne !

const routes = [
  { path: '/', component: Accueil },
  {
    path: '/sessions',
    name: 'Sessions',
    component: Sessions,
    beforeEnter: async (to, from, next) => {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (!session) {
        next('/') // Redirige vers l’accueil si non connecté
      } else {
        next()
      }
    },
  },
  { path: '/apropos', component: Apropos },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
