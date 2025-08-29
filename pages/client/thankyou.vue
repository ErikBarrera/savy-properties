<script setup>
import ClientSidebar from '~/components/client/ClientSidebar.vue'
import ClientNavbar from '~/components/client/ClientNavbar.vue'
import { inject } from 'vue'

const { t } = useI18n()

definePageMeta({
  layout: 'client',
  middleware: 'client'
})

const isMobile = inject('isMobile', ref(false))

// Get mobile menu functions from layout
const openMobileMenu = inject('openMobileMenu', () => {})
const closeMobileMenu = inject('closeMobileMenu', () => {})
</script>

<template>
  <div class="flex h-screen">
    <!-- Sidebar - Only rendered on desktop -->
    <ClientSidebar v-if="!isMobile" />
    
    <!-- Main Content -->
    <div class="flex-1 flex flex-col transition-all duration-300"
         :class="isMobile ? 'ml-0' : 'ml-64'">
      <!-- Navbar -->
      <ClientNavbar 
        :title="t('clientThankYou.title')"
      />
      
      <!-- Content Area -->
      <div class="flex-1 bg-gray-50 flex items-center justify-center px-2 sm:px-4 py-4 sm:py-8 transition-all duration-300"
           :class="isMobile ? 'mt-16' : 'mt-16'">
        <div class="w-full max-w-2xl bg-white rounded-lg shadow-lg p-4 sm:p-6 lg:p-8 mx-2 sm:mx-4">
          
          <!-- Success Icon -->
          <div class="text-center mb-8">
            <div class="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
              <svg class="h-8 w-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
              </svg>
            </div>
          </div>

          <!-- Thank You Message -->
          <div class="text-center mb-8">
            <h1 class="text-3xl font-bold text-gray-900 mb-4">
              {{ t('clientThankYou.thankYouTitle') }}
            </h1>
            <p class="text-lg text-gray-600 leading-relaxed">
              {{ t('clientThankYou.thankYouMessage') }}
            </p>
          </div>

          <!-- Representative Communication Note -->
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
            <div class="flex items-start">
              <div class="flex-shrink-0">
                <svg class="h-6 w-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <div class="ml-3">
                <h3 class="text-lg font-medium text-blue-900 mb-2">
                  {{ t('clientThankYou.representativeTitle') }}
                </h3>
                <p class="text-blue-700 leading-relaxed">
                  {{ t('clientThankYou.representativeMessage') }}
                </p>
              </div>
            </div>
          </div>

          <!-- Contact Information -->
          <div class="bg-gray-50 border border-gray-200 rounded-lg p-6 mb-8">
            <h3 class="text-lg font-medium text-gray-900 mb-4 text-center">
              {{ t('clientThankYou.contactTitle') }}
            </h3>
            
            <div class="space-y-4">
              <!-- Phone -->
              <div class="flex items-center justify-center">
                <div class="flex items-center">
                  <svg class="h-5 w-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
                  </svg>
                  <span class="text-gray-700 font-medium">{{ t('clientThankYou.phone') }}</span>
                </div>
              </div>

              <!-- Email -->
              <div class="flex items-center justify-center">
                <div class="flex items-center">
                  <svg class="h-5 w-5 text-gray-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                  </svg>
                  <span class="text-gray-700 font-medium">{{ t('clientThankYou.email').replace('[at]', '@') }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Action Buttons -->
          <div class="flex flex-col sm:flex-row gap-4 justify-center">
            <NuxtLink 
              to="/client/profile"
              class="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors"
            >
              {{ t('clientThankYou.goToProfile') }}
            </NuxtLink>
            
            <NuxtLink 
              to="/"
              class="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
            >
              {{ t('clientThankYou.backToHome') }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Mobile-specific styles to prevent horizontal overflow */
@media (max-width: 640px) {
  .max-w-2xl {
    max-width: calc(100vw - 1rem);
  }
}
</style>
