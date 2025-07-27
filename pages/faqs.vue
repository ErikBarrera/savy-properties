<template>
  <div class="min-h-screen bg-white text-gray-800">
    <!-- Navbar -->
    <Navbar />

    <!-- Hero Section -->
    <section class="relative py-24 bg-gradient-to-br from-[#01265B]/5 via-[#09015B]/5 to-[#01535B]/5 px-6">
      <div class="max-w-7xl mx-auto text-center">
        <div class="inline-flex items-center gap-2 bg-gradient-to-r from-[#01265B] to-[#01265B] text-white rounded-full px-6 py-3 mb-6 shadow-lg">
          <HelpCircle class="w-5 h-5" />
          <span class="text-sm font-semibold">{{ $t('faqs.badge') }}</span>
        </div>
        <h1 class="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-[#01265B]">
          {{ $t('faqs.title') }}
          <span class="bg-gradient-to-r from-[#01265B] to-[#01265B] bg-clip-text text-transparent">{{ $t('faqs.titleHighlight') }}</span>
        </h1>
        <p class="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          {{ $t('faqs.subtitle') }}
        </p>
      </div>
    </section>

    <!-- Video Section -->
    <section class="py-24 bg-white px-6">
      <div class="max-w-7xl mx-auto">
        <div class="text-center mb-16">
          <h2 class="text-3xl sm:text-4xl font-bold mb-6 text-gray-900">
            {{ $t('faqs.videoSection.title') }}
            <span class="bg-gradient-to-r from-[#01265B] to-[#01535B] bg-clip-text text-transparent">{{ $t('faqs.videoSection.titleHighlight') }}</span>
          </h2>
          <p class="text-xl text-gray-600 max-w-3xl mx-auto">
            {{ $t('faqs.videoSection.subtitle') }}
          </p>
        </div>
        
        <div class="max-w-4xl mx-auto">
          <div class="bg-gradient-to-br from-[#01265B]/5 via-[#09015B]/5 to-[#01535B]/5 rounded-2xl p-8 shadow-lg border border-[#01265B]/20">
            <div class="mb-6">
              <h3 class="text-2xl font-bold text-gray-900 mb-2">{{ $t('faqs.videoSection.video1.title') }}</h3>
            </div>
            <LazyYouTubeVideo video-id="NUrFOSDppbE" />
          </div>
        </div>
      </div>
    </section>

    <!-- FAQ Content Section -->
    <section class="py-24 bg-gradient-to-br from-[#01535B]/5 via-[#01265B]/5 to-[#09015B]/5 px-6">
      <div class="max-w-4xl mx-auto">
        <div class="text-center mb-16">
          <h2 class="text-3xl sm:text-4xl font-bold mb-6 text-gray-900">
            {{ $t('faqs.contentSection.title') }}
            <span class="bg-gradient-to-r from-[#01535B] to-[#01265B] bg-clip-text text-transparent">{{ $t('faqs.contentSection.titleHighlight') }}</span>
          </h2>
          <p class="text-xl text-gray-600">
            {{ $t('faqs.contentSection.subtitle') }}
          </p>
        </div>
        
        <!-- Placeholder for FAQ content -->
        <div class="bg-white rounded-2xl p-8 shadow-lg border border-gray-200">
          <div class="text-center text-gray-500">
            <HelpCircle class="w-16 h-16 mx-auto mb-4 text-gray-300" />
            <p class="text-lg">{{ $t('faqs.contentSection.placeholder') }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="bg-gradient-to-br from-blue-600 via-blue-700 to-cyan-600 text-white py-20 px-6">
      <div class="max-w-4xl mx-auto text-center">
        <h2 class="text-4xl sm:text-5xl font-bold mb-6">{{ $t('faqs.cta.title') }}</h2>
        <p class="text-xl mb-8 text-blue-100 max-w-2xl mx-auto">
          {{ $t('faqs.cta.subtitle') }}
        </p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <NuxtLink to="/client/login" class="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold hover:bg-gray-100 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-lg">
            {{ $t('faqs.cta.primary') }}
          </NuxtLink>
          <NuxtLink to="/" class="border-2 border-white text-white px-8 py-4 rounded-xl font-semibold hover:bg-white hover:text-blue-600 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-lg">
            {{ $t('faqs.cta.secondary') }}
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer id="footer" class="bg-gray-900 text-white py-16 px-6">
      <div class="max-w-7xl mx-auto">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
          <div>
            <div class="flex items-center gap-3 font-bold text-xl text-blue-400 mb-4">
              <img
                src="/images/logo_global_inverted.png"
                alt="Global Investments Logo Dark"
                class="h-12 w-auto object-contain"
              />
            </div>
            <p class="text-gray-400 mb-4">{{ $t('footer.description') }}</p>
            <div class="flex gap-4">
              <a href="#" class="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-blue-600 transition-colors">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24">
                  <rect x="2" y="2" width="20" height="20" rx="5" stroke="currentColor" fill="none"/>
                  <circle cx="12" cy="12" r="5" stroke="currentColor" fill="none"/>
                  <circle cx="17" cy="7" r="1.5" fill="currentColor" stroke="none"/>
                </svg>
              </a>
              <a href="#" class="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-blue-600 transition-colors">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M22.675 0h-21.35C.595 0 0 .592 0 1.326v21.348C0 23.408.595 24 1.325 24h11.495v-9.294H9.692V11.01h3.128V8.413c0-3.1 1.893-4.788 4.659-4.788 1.325 0 2.463.099 2.797.143v3.24l-1.918.001c-1.504 0-1.797.715-1.797 1.763v2.313h3.587l-.467 3.696h-3.12V24h6.116C23.406 24 24 23.408 24 22.674V1.326C24 .592 23.406 0 22.675 0"/>
                </svg>
              </a>
              <a href="#" class="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-blue-600 transition-colors">
                <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
              </a>
            </div>
          </div>
          <div>
            <h4 class="font-bold text-lg mb-4">{{ $t('footer.links.title') }}</h4>
            <ul class="space-y-3 text-gray-400">
              <li><NuxtLink to="/" class="hover:text-white transition-colors">{{ $t('footer.links.home') }}</NuxtLink></li>
              <li><NuxtLink to="#services" class="hover:text-white transition-colors">{{ $t('footer.links.services') }}</NuxtLink></li>
              <li><NuxtLink to="#testimonials" class="hover:text-white transition-colors">{{ $t('footer.links.testimonials') }}</NuxtLink></li>
              <li><NuxtLink to="/client/login" class="hover:text-white transition-colors">{{ $t('footer.links.login') }}</NuxtLink></li>
            </ul>
          </div>
          <div>
            <h4 class="font-bold text-lg mb-4">{{ $t('footer.services.title') }}</h4>
            <ul class="space-y-3 text-gray-400">
              <li><a href="#" class="hover:text-white transition-colors">{{ $t('footer.services.advisory') }}</a></li>
              <li><a href="#" class="hover:text-white transition-colors">{{ $t('footer.services.legal') }}</a></li>
              <li><a href="#" class="hover:text-white transition-colors">{{ $t('footer.services.properties') }}</a></li>
              <li><a href="#" class="hover:text-white transition-colors">{{ $t('footer.services.immigration') }}</a></li>
            </ul>
          </div>
          <div>
            <h4 class="font-bold text-lg mb-4">{{ $t('footer.contact.title') }}</h4>
            <div class="space-y-3 text-gray-400">
              <p class="flex items-center gap-2">
                <Mail class="w-4 h-4" />
                <a :href="`mailto:${$t('footer.contact.email').replace('[at]', '@')}`" class="hover:text-white transition-colors">
                  {{ $t('footer.contact.email').replace('[at]', '@') }}
                </a>
              </p>
              <p class="flex items-center gap-2">
                <Phone class="w-4 h-4" />
                {{ $t('footer.contact.phone') }}
              </p>
              <p class="flex items-center gap-2">
                <MapPin class="w-4 h-4" />
                {{ $t('footer.contact.location') }}
              </p>
            </div>
          </div>
        </div>
        <div class="border-t border-gray-800 pt-8 text-center text-gray-500 text-sm">
          {{ $t('footer.copyright', { year: new Date().getFullYear() }) }}
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { HelpCircle, Mail, Phone, MapPin } from 'lucide-vue-next'
import LazyYouTubeVideo from '~/components/LazyYouTubeVideo.vue'

// SEO structured data for the video
useHead({
  script: [
    {
      type: 'application/ld+json',
      children: JSON.stringify({
        "@context": "https://schema.org",
        "@type": "VideoObject",
        "name": "Why Invest in Tulum",
        "description": "Discover the benefits of real estate investment in the Riviera Maya.",
        "thumbnailUrl": "https://img.youtube.com/vi/NUrFOSDppbE/hqdefault.jpg",
        "uploadDate": "2025-01-28T08:00:00+00:00",
        "contentUrl": "https://www.youtube.com/watch?v=NUrFOSDppbE",
        "embedUrl": "https://www.youtube.com/embed/NUrFOSDppbE"
      })
    }
  ]
})
</script>

<style scoped>
/* Custom scrollbar for webkit browsers */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f5f9;
}

::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style> 