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
const segments = ref([])

onMounted(async () => {
  const pathParts = route.path.split('/').filter(Boolean)
  const tempSegments = []

  for (let index = 0; index < pathParts.length; index++) {
    const segment = pathParts[index]

    // /sessions/:id → afficher label session
    if (pathParts[0] === 'sessions' && index === 1) {
      const { data } = await supabase.from('session').select('label').eq('id', segment).single()
      tempSegments.push({
        label: data?.label || segment,
        path: '/' + pathParts.slice(0, index + 1).join('/'),
      })
    } else if (pathParts[0] === 'events' && index === 1) {
      const { data } = await supabase
        .from('session_compo')
        .select('ue, session')
        .eq('id', segment)
        .single()

      if (data) {
        tempSegments.push({
          label: 'sessions',
          path: `/sessions`,
        })
        tempSegments.push({
          label: data.ue,
          path: `/sessions/${data.session}`,
        })
        tempSegments.push({
          label: 'Épreuves',
          path: route.fullPath,
        })
        break
      }
    }

    // Cas standard : garder le nom brut
    else {
      tempSegments.push({
        label: segment,
        path: '/' + pathParts.slice(0, index + 1).join('/'),
      })
    }
  }

  segments.value = tempSegments
})
</script>
