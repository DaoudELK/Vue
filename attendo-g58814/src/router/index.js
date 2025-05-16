// 📄 src/router/index.js
import { createRouter, createWebHistory } from 'vue-router'
import { supabase } from '../lib/supabase'

// Import des composants
const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/Accueil.vue'),
    meta: { 
      breadcrumb: ['Accueil'],
      requiresAuth: false 
    }
  },
  {
    path: '/sessions',
    name: 'sessions',
    component: () => import('@/views/Sessions.vue'),
    meta: { 
      breadcrumb: ['Accueil', 'Sessions'],
      requiresAuth: true 
    }
  },
  {
    path: '/sessions/:id',
    name: 'session-detail',
    component: () => import('@/views/SessionDetail.vue'),
    props: true,
    meta: { 
      breadcrumb: ['Accueil', 'Sessions', 'Détails'],
      requiresAuth: true 
    }
  },
  {
    path: '/epreuve/:id/:label',
    name: 'examination-rooms',
    component: () => import('@/views/ExaminationRooms.vue'),
    meta: { 
      breadcrumb: ['Accueil', 'Sessions', 'Salles'],
      requiresAuth: true 
    }
  },
  {
    path: '/events/:sessionCompoId',
    name: 'event-list',
    component: () => import('@/views/EventList.vue'),
    meta: { 
      breadcrumb: ['Accueil', 'Sessions', 'Événements'],
      requiresAuth: true 
    }
  },
  {
    path: '/events/:id/room/:roomLabel/attendance',
    name: 'attendance',
    component: () => import('@/views/AttendanceView.vue'),
    props: true,
    meta: { 
      breadcrumb: ['Accueil', 'Sessions', 'Présence'],
      requiresAuth: true 
    }
  },
  {
    path: '/apropos',
    name: 'about',
    component: () => import('@/views/Apropos.vue'),
    meta: { 
      breadcrumb: ['Accueil', 'À propos'],
      requiresAuth: false 
    }
  }
]

// Middleware d'authentification
const authMiddleware = async (to, from, next) => {
  const { data: { session } } = await supabase.auth.getSession()
  
  if (to.meta.requiresAuth && !session) {
    next({ name: 'home' })
  } else {
    next()
  }
}

// Configuration du router
const router = createRouter({
  history: createWebHistory(),
  routes
})

// Application du middleware global
router.beforeEach(authMiddleware)

export default router
