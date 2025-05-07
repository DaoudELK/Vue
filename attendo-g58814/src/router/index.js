// 📄 src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'

import Accueil from '../views/Accueil.vue'
import Sessions from '../views/Sessions.vue'
import Apropos from '../views/Apropos.vue'
import EventList from '../views/EventList.vue'
import ExaminationRooms from '../views/ExaminationRooms.vue'

import { supabase } from '../lib/supabase'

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
    path: '/epreuve/:id/:label',
    name: 'examination-rooms',
    component: () => import('@/views/ExaminationRooms.vue'),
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
    props: true,
  },
  {
    path: '/events/:id/room/:roomLabel/attendance',
    name: 'attendance',
    component: () => import('@/views/AttendanceView.vue'),
    props: true,
  },

  {
    path: '/events/:sessionCompoId',
    name: 'event-list',
    component: EventList,
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

export default router
