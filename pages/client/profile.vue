<script setup>
import ClientSidebar from '~/components/client/ClientSidebar.vue'
import ClientNavbar from '~/components/client/ClientNavbar.vue'
import { inject } from 'vue'

const supabase = useSupabaseClient()
const user = useSupabaseUser()
const { t } = useI18n()

definePageMeta({
  layout: 'client',
  middleware: 'client'
})

// Get mobile state from layout
const isMobile = inject('isMobile', ref(false))

// Get mobile menu functions from layout
const openMobileMenu = inject('openMobileMenu', () => {})
const closeMobileMenu = inject('closeMobileMenu', () => {})

const handleLogout = async () => {
  try {
    await supabase.auth.signOut()
    navigateTo('/client/login')
  } catch (error) {
    console.error('Error signing out:', error)
  }
}
</script>

<template>
  <div class="flex h-screen">
    <!-- Sidebar - Only rendered on desktop -->
    <ClientSidebar v-if="!isMobile" />
    
    <!-- Main Content -->
    <div class="flex-1 flex flex-col transition-all duration-300"
         :class="isMobile ? 'ml-0' : 'ml-64'">
      <!-- Navbar -->
      <ClientNavbar :title="t('clientProfile.title')" />
      
      <!-- Content Area -->
      <div class="flex-1 bg-gray-50 flex items-center justify-center px-4 py-8 transition-all duration-300"
           :class="isMobile ? 'mt-16' : 'mt-16'">
        <div class="max-w-md w-full bg-white rounded-lg shadow-lg p-8 mx-4">
          <!-- Profile Header -->
          <div class="text-center mb-8">
            <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ t('clientProfile.header.title') }}</h1>
            <p class="text-gray-600">{{ t('clientProfile.header.subtitle') }}</p>
          </div>
          
          <!-- Profile Information Display -->
          <div class="space-y-6 mb-8">
            <div class="grid grid-cols-1 gap-4">
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">{{ t('clientProfile.fields.name') }}</label>
                <div class="px-4 py-2 bg-gray-50 rounded border border-gray-200 text-gray-900">
                  {{ user?.user_metadata?.full_name || t('clientProfile.notConfigured') }}
                </div>
              </div>
              
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">{{ t('clientProfile.fields.email') }}</label>
                <div class="px-4 py-2 bg-gray-50 rounded border border-gray-200 text-gray-900">
                  {{ user?.email || t('clientProfile.notConfigured') }}
                </div>
              </div>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">{{ t('clientProfile.fields.userType') }}</label>
              <div class="px-4 py-2 bg-gray-50 rounded border border-gray-200 text-gray-900">
                {{ t('clientProfile.userType') }}
              </div>
            </div>
          </div>

          <!-- Logout Button -->
          <button
            @click="handleLogout"
            class="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 rounded shadow transition"
          >
            {{ t('clientProfile.logout') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
