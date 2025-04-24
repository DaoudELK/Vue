<template>
  <nav class="text-sm text-gray-600 mb-4">
    <ul class="flex space-x-2 items-center">
      <li>
        <router-link to="/" class="hover:underline text-blue-600">Accueil</router-link>
        <span>/</span>
      </li>
      <li v-for="(segment, index) in segments" :key="index">
        <template v-if="index < segments.length - 1">
          <router-link :to="segment.path" class="hover:underline text-blue-600">
            {{ segment.label }}
          </router-link>
          <span>/</span>
        </template>
        <template v-else>
          <span class="text-gray-900 font-semibold">{{ segment.label }}</span>
        </template>
      </li>
    </ul>
  </nav>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { supabase } from '@/lib/supabase'
import { onMounted, ref } from 'vue'

const route = useRoute()
const sessionLabel = ref(null)

const pathParts = route.path.split('/').filter(Boolean)

const segments = ref([])

onMounted(async () => {
  const tempSegments = []

  for (let index = 0; index < pathParts.length; index++) {
    const segment = pathParts[index]

    // cas particulier : on est dans /sessions/:id → on va chercher le label
    if (pathParts[0] === 'sessions' && index === 1) {
      const id = segment
      const { data: session } = await supabase.from('session').select('label').eq('id', id).single()
      tempSegments.push({
        label: session?.label || segment,
        path: '/' + pathParts.slice(0, index + 1).join('/'),
      })
    } else {
      tempSegments.push({
        label: segment,
        path: '/' + pathParts.slice(0, index + 1).join('/'),
      })
    }
  }

  segments.value = tempSegments
})

onMounted(async () => {
  if (route.name === 'session-detail') {
    const id = route.params.id.split(':')[0]
    const { data: session } = await supabase.from('session').select().eq('id', id).single()
    sessionLabel.value = session?.label || 'inconnue'
  }
})
</script>
