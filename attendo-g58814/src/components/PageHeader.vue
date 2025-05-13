<template>
  <div>
    <Breadcrumb v-if="breadcrumb" :items="breadcrumb" />
    <h2 :class="['mb-4', titleClass]">
      <slot></slot>
    </h2>
  </div>
</template>

<script>
import Breadcrumb from './Breadcrumb.vue'

export default {
  name: 'PageHeader',
  components: {
    Breadcrumb
  },
  props: {
    breadcrumb: {
      type: Array,
      required: false,
      default: null
    },
    titleClass: {
      type: String,
      default: 'text-2xl font-bold'
    }
  }
}
</script> 