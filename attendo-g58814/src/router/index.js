import { createRouter, createWebHistory } from 'vue-router'

import Accueil from '../views/Accueil.vue'
import Sessions from '../views/Sessions.vue'
import Apropos from '../views/Apropos.vue'

const routes = [
  { path: '/', component: Accueil },
  { path: '/sessions', component: Sessions },
  { path: '/apropos', component: Apropos },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
