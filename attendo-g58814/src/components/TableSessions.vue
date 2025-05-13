<template>
  <table class="w-full table-auto border-collapse">
    <thead>
      <tr class="bg-gray-200 text-left">
        <th v-for="attr in attributes" :key="attr" class="p-2 border capitalize">
          {{ attr }}
        </th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="session in data" :key="session.id" class="hover:bg-gray-50">
        <td v-for="attr in attributes" :key="attr" class="p-2 border">
          <slot :name="attr" :value="session[attr]">
            {{ session[attr] }}
          </slot>
        </td>
      </tr>
    </tbody>
  </table>
</template>

<script>
export default {
  name: 'TableSessions',
  props: {
    data: {
      type: Array,
      required: true
    },
    attributes: {
      type: Array,
      required: true
    }
  }
}
</script>
