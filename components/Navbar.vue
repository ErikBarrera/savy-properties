<template>
  <nav class="fixed top-0 w-full z-50 bg-white/40 backdrop-blur-lg border-b border-gray-200">
    <div class="max-w-7xl mx-auto px-6 flex justify-between items-center h-16">
      <NuxtLink :to="getLocalizedPath('/')" class="flex items-center gap-3 font-bold text-xl text-blue-600 hover:opacity-80 transition-opacity">
        <NuxtImg
          src="/images/logo_global_investments-removebg-preview.png"
          alt="Global Investments Logo"
          class="h-12 w-auto object-contain"
        />
      </NuxtLink>
      <div class="hidden md:flex gap-8 items-center text-sm font-medium">
        <NuxtLink :to="getLocalizedPath('/about')" class="hover:text-[#01265B] transition-colors">{{ $t('tabs.about') }}</NuxtLink>
        <NuxtLink :to="getLocalizedPath('/services')" class="hover:text-[#01265B] transition-colors">{{ $t('tabs.services') }}</NuxtLink>
        <NuxtLink :to="getLocalizedPath('/properties')" class="hover:text-[#01265B] transition-colors">{{ $t('tabs.properties') }}</NuxtLink>
        <NuxtLink :to="getLocalizedPath('/blog')" class="hover:text-[#01265B] transition-colors">{{ $t('tabs.blog') }}</NuxtLink>
        <NuxtLink :to="getLocalizedPath('/faqs')" class="hover:text-[#01265B] transition-colors">{{ $t('tabs.faqs') }}</NuxtLink>
        <NuxtLink :to="getLocalizedPath('/contact')" class="hover:text-[#01265B] transition-colors">{{ $t('tabs.contact') }}</NuxtLink>
        <button 
          @click="setLocale(currentLocale === 'en' ? 'es' : 'en')"
          class="px-3 py-1.5 rounded-lg border border-[#01265B] text-[#01265B] hover:bg-[#01265B] hover:text-white transition-all duration-200 text-sm font-medium"
        >
          {{ currentLocale === 'en' ? 'ES' : 'EN' }}
        </button>
        <NuxtLink to="/client/login" class="bg-gradient-to-r from-[#01265B] to-[#023a7a] text-white px-6 py-2.5 rounded-lg hover:from-[#011f4a] hover:to-[#01265B] transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-sm font-semibold">
          {{ $t('footer.links.login') }}
        </NuxtLink>
      </div>
      <button class="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors" @click="menuOpen = !menuOpen">
        <Menu class="w-6 h-6 text-gray-700" />
      </button>
    </div>
    <!-- Mobile Menu -->
    <div v-if="menuOpen" class="md:hidden bg-white px-6 py-4 border-t border-gray-200">
      <div class="space-y-3">
        <NuxtLink :to="getLocalizedPath('/about')" class="block py-2 hover:text-[#01265B] transition-colors">{{ $t('tabs.about') }}</NuxtLink>
        <NuxtLink :to="getLocalizedPath('/services')" class="block py-2 hover:text-[#01265B] transition-colors">{{ $t('tabs.services') }}</NuxtLink>
        <NuxtLink :to="getLocalizedPath('/properties')" class="block py-2 hover:text-[#01265B] transition-colors">{{ $t('tabs.properties') }}</NuxtLink>
        <NuxtLink :to="getLocalizedPath('/blog')" class="block py-2 hover:text-[#01265B] transition-colors">{{ $t('tabs.blog') }}</NuxtLink>
        <NuxtLink :to="getLocalizedPath('/faqs')" class="block py-2 hover:text-[#01265B] transition-colors">{{ $t('tabs.faqs') }}</NuxtLink>
        <NuxtLink :to="getLocalizedPath('/contact')" class="block py-2 hover:text-[#01265B] transition-colors">{{ $t('tabs.contact') }}</NuxtLink>
        <button 
          @click="setLocale(currentLocale === 'en' ? 'es' : 'en')"
          class="block w-full text-left py-2 font-medium text-[#01265B]"
        >
          {{ currentLocale === 'es' ? 'English' : 'Español' }}
        </button>
        <NuxtLink to="/client/login" class="block py-2 font-semibold text-[#01265B]">{{ $t('footer.links.login') }}</NuxtLink>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed } from 'vue'
import { Menu } from 'lucide-vue-next'

const menuOpen = ref(false)

const { locale, locales, setLocale } = useI18n()

const currentLocale = computed(() => locale.value)

const getLocalizedPath = (path) => {
  // If current locale is not English, prefix the path with the locale
  return currentLocale.value === 'en' ? path : `/${currentLocale.value}${path}`
}

const toggleLocale = () => {
  console.log('Toggle clicked! Current locale:', locale.value)
  
  // Simple toggle between 'en' and 'es'
  const newLocale = locale.value === 'es' ? 'en' : 'es'
  console.log('Switching to locale:', newLocale)
  
  locale.value = newLocale
}
</script> 