<template>
  <nav class="text-sm text-gray-600 mb-4">
    <ul class="flex space-x-2 items-center">
      <li v-for="(segment, index) in items" :key="index">
        <template v-if="segment.to && index < items.length - 1">
          <router-link :to="segment.to" class="hover:underline text-blue-600">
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

<script>
export default {
  name: 'Breadcrumb',
  props: {
    items: {
      type: Array,
      required: true
    }
  }
}
</script>