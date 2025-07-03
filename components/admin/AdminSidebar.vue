<template>
  <ColorScheme placeholder="">
    <v-navigation-drawer
      app
      permanent
      :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
      :key="colorMode.value"
      width="256"
    >
      <!-- Brand -->
      <div class="h-20 flex justify-center items-center">
        <img
          v-if="colorMode.value === 'dark'"
          src="/images/logo_global_inverted.png"
          alt="Global Investments Logo Dark"
          class="h-12 w-auto object-contain"
        />
        <img
          v-else
          src="/images/logo_global_investments-removebg-preview.png"
          alt="Global Investments Logo"
          class="h-12 w-auto object-contain"
        />
      </div>
    
      <!-- User Profile -->
      <NuxtLink v-if="user" to="/admin/profile" class="block px-6 py-6 transition-colors hover:bg-gray-100 dark:hover:bg-gray-800">
        <div class="flex items-center gap-3 mb-1">
          <v-avatar size="40" color="grey-lighten-1">
            <v-img
              :src="user.user_metadata?.avatar_url || 'https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y'"
              alt="User Avatar"
            />
          </v-avatar>
          <div class="flex flex-col">
            <span class="text-sm font-semibold text-gray-900 dark:text-white">{{ user.user_metadata?.full_name || user.email }}</span>
            <span class="text-xs text-gray-500 dark:text-gray-400">{{ user.email }}</span>
          </div>
        </div>
      </NuxtLink>
    
      <!-- Navigation -->
      <v-list nav density="comfortable">
        <v-list-item
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :active="currentPath === item.to"
          :class="item.to === currentPath ? 'bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-300 font-bold' : ''"
          class="rounded-lg my-1"
          link
          exact
        >
          <template #prepend>
            <v-icon size="20">{{ item.icon }}</v-icon>
          </template>
          <v-list-item-title>{{ item.label }}</v-list-item-title>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>
  </ColorScheme>
</template>

<script setup>
import { useRoute } from 'vue-router'
import { useSupabaseUser, useColorMode } from '#imports'
import { computed } from 'vue'

const colorMode = useColorMode()

onMounted(() => {
  // Force a repaint
  document.body.style.display = 'none'
  void document.body.offsetHeight // trigger reflow
  document.body.style.display = ''
})

const route = useRoute()
const currentPath = computed(() => route.path)
const user = useSupabaseUser()

const navItems = [
  { to: '/admin/users', label: 'Usuarios', icon: 'mdi-account-group' },
  { to: '/admin/clients', label: 'Clientes', icon: 'mdi-domain' },
  { to: '/admin/process', label: 'Seguimiento', icon: 'mdi-chart-timeline-variant' },
  { to: '/admin/properties', label: 'Propiedades', icon: 'mdi-home' },
  { to: '/admin/services', label: 'Servicios', icon: 'mdi-briefcase' },
  { to: '/admin/forms', label: 'Formularios', icon: 'mdi-form-select' },
  { to: '/admin/tools', label: 'Herramientas', icon: 'mdi-tools' },
]

console.log('Sidebar colorMode.value:', colorMode.value)
</script>

<style>
.v-app-bar {
  background-color: var(--v-theme-surface) !important;
}
</style> 