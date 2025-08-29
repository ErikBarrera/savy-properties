<template>
  <div class="fixed left-0 top-0 h-full bg-white border-r border-gray-200 z-40 transition-all duration-300"
       :class="isMobile ? 'w-full' : 'w-64'">
    <!-- Brand -->
    <div class="h-20 flex justify-between items-center px-6 border-b border-gray-200">
      <NuxtLink 
        :to="getLocalizedPath('/')" 
        class="flex items-center justify-center hover:opacity-80 transition-opacity"
      >
        <img
          src="/images/logo_global_investments-removebg-preview.png"
          alt="Global Investments Logo"
          class="h-12 w-auto object-contain"
        />
      </NuxtLink>
      
      <!-- Close Button - Only show on mobile -->
      <button 
        v-if="isMobile"
        @click="closeMobileMenu"
        class="p-2 rounded-lg hover:bg-gray-100 transition-colors"
      >
        <svg class="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
        </svg>
      </button>
    </div>
  
    <!-- User Profile -->
    <NuxtLink v-if="user" to="/client/profile" @click="isMobile && closeMobileMenu()" class="block px-6 py-6 transition-colors hover:bg-gray-100">
      <div class="flex items-center gap-3 mb-1">
        <div class="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
          <span class="text-sm font-medium text-gray-700">
            {{ user.user_metadata?.full_name?.charAt(0) || user.email?.charAt(0) || 'U' }}
          </span>
        </div>
        <div class="flex flex-col">
          <span class="text-sm font-semibold text-gray-900">{{ user.user_metadata?.full_name || user.email }}</span>
          <span class="text-xs text-gray-500">{{ user.email }}</span>
        </div>
      </div>
    </NuxtLink>
  
    <!-- Navigation -->
    <div class="px-4 py-2">
      <NuxtLink
        v-for="item in navItems"
        :key="item.to"
        :to="item.to"
        @click="isMobile && closeMobileMenu()"
        :class="[
          'flex items-center gap-3 px-4 py-3 rounded-lg my-1 transition-colors',
          currentPath === item.to 
            ? 'bg-blue-50 text-blue-600 font-bold' 
            : 'text-gray-700 hover:bg-gray-100'
        ]"
      >
        <span class="text-lg">{{ item.icon }}</span>
        <span class="text-sm font-medium">{{ item.label }}</span>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { useSupabaseUser, useI18n } from '#imports'
import { computed, inject } from 'vue'

const { locale, locales, setLocale, t } = useI18n()

const currentLocale = computed(() => locale.value)

const getLocalizedPath = (path) => {
  // If current locale is not English, prefix the path with the locale
  return currentLocale.value === 'en' ? path : `/${currentLocale.value}${path}`
}

const route = useRoute()
const currentPath = computed(() => route.path)
const user = useSupabaseUser()

// Get mobile state and functions from layout
const isMobile = inject('isMobile', ref(false))
const closeMobileMenu = inject('closeMobileMenu', () => {})

const navItems = [
  { to: getLocalizedPath('/client/profile'), label: t('clientSidebar.profile'), icon: '👤' },
  { to: getLocalizedPath('/client/onboarding'), label: t('clientSidebar.onboarding'), icon: '📋' },
  { to: getLocalizedPath('/client/forms'), label: t('clientSidebar.forms'), icon: '📝' },
]
</script>
