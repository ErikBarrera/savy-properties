<script setup>
import { useSupabaseUser, useI18n } from '#imports'
import { ref, provide, onMounted, onUnmounted } from 'vue'

const loading = ref(true)
const isMobile = ref(false)
const isMobileMenuOpen = ref(false)
const user = useSupabaseUser()

const checkMobile = () => {
  isMobile.value = window.innerWidth < 768
}

const closeMobileMenu = () => {
  isMobileMenuOpen.value = false
}

const openMobileMenu = () => {
  isMobileMenuOpen.value = true
}

loading.value = false
provide('themeLoading', loading)
provide('isMobile', isMobile)
provide('isMobileMenuOpen', isMobileMenuOpen)
provide('openMobileMenu', openMobileMenu)
provide('closeMobileMenu', closeMobileMenu)

const { t } = useI18n()

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})
</script>

<template>
  <div class="min-h-screen w-full bg-gray-100">
    <!-- Desktop Sidebar - Always visible on desktop -->
    <ClientSidebar v-if="!isMobile" />
    
    <!-- Mobile Sidebar - Only visible when menu is open -->
    <ClientSidebar v-if="isMobile && isMobileMenuOpen" />
    
    <!-- Mobile Sidebar Overlay -->
    <div 
      v-if="isMobile && isMobileMenuOpen"
      @click="closeMobileMenu"
      class="fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden"
    ></div>
    
    <slot v-if="!loading" />
  </div>
</template>
