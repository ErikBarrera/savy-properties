<template>
  <div 
    class="border-b border-gray-200 fixed top-0 z-20 bg-white transition-all duration-300"
    :class="[
      isMobile ? 'left-0 w-full' : 'left-64 w-[calc(100%-16rem)]'
    ]"
  >
    <div class="max-w-[1400px] mx-auto px-4 h-16 flex justify-between items-center w-full">
      <!-- Mobile Menu Button -->
      <button 
        v-if="isMobile"
        @click="openMobileMenu"
        class="p-2 rounded-lg hover:bg-gray-100 transition-colors md:hidden"
      >
        <svg class="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
        </svg>
      </button>
      
      <!-- Page Title -->
      <h1 class="text-lg font-semibold text-gray-700">
        {{ title }}
      </h1>
      
      <!-- Language Switcher -->
      <button 
        @click="setLocale(currentLocale === 'en' ? 'es' : 'en')"
        class="px-3 py-1.5 rounded-lg border border-[#01265B] text-[#01265B] hover:bg-[#01265B] hover:text-white transition-all duration-200 text-sm font-medium"
      >
        {{ currentLocale === 'en' ? 'ES' : 'EN' }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, inject } from 'vue'

const { locale, setLocale } = useI18n()

const currentLocale = computed(() => locale.value)
const isMobile = inject('isMobile', ref(false))
const openMobileMenu = inject('openMobileMenu', () => {})

const emit = defineEmits(['openMobileMenu'])

defineProps({
  title: {
    type: String,
    required: true
  }
})


</script>


