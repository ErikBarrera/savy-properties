<template>
  <div class="bg-gray-100 rounded-2xl p-8 text-center">
    <div class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#01265B] to-[#01535B] rounded-full mb-6">
      <MapPin class="w-8 h-8 text-white" />
    </div>
    <h3 class="text-xl font-semibold text-gray-900 mb-2">Interactive Map Coming Soon</h3>
    <p class="text-gray-600">Map view will be available in the next update</p>
  </div>
</template>

<script setup>
import { MapPin } from 'lucide-vue-next'

defineProps({
  properties: {
    type: Array,
    default: () => []
  }
})
</script>

<style scoped>
/* Map styles will be added when implementing the actual map */
</style> 