import { createRouter, createWebHistory } from 'vue-router'

import Accueil from '../views/Accueil.vue'
import Sessions from '../views/Sessions.vue'
import Apropos from '../views/Apropos.vue'
import { supabase } from '../lib/supabase' // ✅ IMPORT CORRECT

const routes = [
  {
    path: '/',
    component: Accueil,
    meta: { breadcrumb: ['Accueil'] },
  },
  {
    path: '/sessions',
    name: 'Sessions',
    component: Sessions,
    beforeEnter: async (to, from, next) => {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (!session) {
        next('/')
      } else {
        next()
      }
    },
    meta: { breadcrumb: ['Accueil', 'Sessions'] },
  },
  {
    path: '/apropos',
    component: Apropos,
    meta: { breadcrumb: ['Accueil', 'À propos'] },
  },
  {
    path: '/sessions/:id',
    name: 'session-detail',
    component: () => import('@/views/SessionDetail.vue'),
    props: true
  }
  
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
