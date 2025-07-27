<template>
  <div class="min-h-screen bg-white text-gray-800">
    <!-- Navbar -->
    <Navbar />

    <!-- Hero -->
    <section class="relative sm:h-screen flex mt-16 sm:mt-16 items-center justify-center text-center text-white px-6">
      <NuxtImg
        src="/images/hero.jpg"
        alt="Hero background"
        class="absolute left-0 right-0 mt-0 sm:mt-0 w-full h-full object-cover object-center z-0"
        format="webp"
        quality="80"
        preload
        priority
      />
      <div class="absolute left-0 right-0 mt-0 sm:mt-0 w-full h-full bg-gradient-to-br from-black/70 via-black/50 to-blue-900/60 z-0"></div>
      <div class="relative z-10 max-w-4xl">
        <div class="mb-8 sm:mb-16 mt-8 sm:mt-0">
          <div class="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
            <Star class="w-4 h-4 text-yellow-400"  />
            <span class="text-sm font-medium">{{ $t('hero.badge') }}</span>
          </div>
        </div>
        <h1 class="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
          {{ $t('hero.title') }}
          <span class="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">{{ $t('hero.titleHighlight') }}</span>
        </h1>
        <p class="text-xl sm:text-2xl mb-8 text-gray-200 max-w-3xl mx-auto leading-relaxed">
          {{ $t('hero.subtitle') }}
        </p>
        <div class="flex flex-col sm:flex-row justify-center gap-4 mb-12">
          <NuxtLink to="/client/login" class="bg-gradient-to-r from-[#01265B] to-[#01265B] text-white px-8 py-4 rounded-xl font-semibold hover:from-[#09015B] hover:to-[#09015B] transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-lg">
            {{ $t('hero.ctaPrimary') }}
          </NuxtLink>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-6 max-w-2xl mx-auto">
          <div class="text-center">
            <div class="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">50+</div>
            <div class="text-sm text-gray-300">{{ $t('hero.stats.properties') }}</div>
          </div>
          <div class="text-center">
            <div class="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">100+</div>
            <div class="text-sm text-gray-300">{{ $t('hero.stats.clients') }}</div>
          </div>
          <div class="text-center">
            <div class="text-3xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">10+</div>
            <div class="text-sm text-gray-300">{{ $t('hero.stats.experience') }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Services -->
    <section id="services" class="py-24 bg-gradient-to-br from-[#01265B]/5 via-[#09015B]/5 to-[#01535B]/5 px-6">
      <div class="max-w-7xl mx-auto">
        <div class="text-center mb-16">
          <h2 class="text-4xl sm:text-5xl font-bold mb-6 text-gray-900">
            {{ $t('services.title') }}
            <span class="bg-gradient-to-r from-[#01265B] to-[#01535B] bg-clip-text text-transparent">{{ $t('services.titleHighlight') }}</span>
          </h2>
          <p class="text-xl text-gray-600 max-w-3xl mx-auto">
            {{ $t('services.subtitle') }}
          </p>
        </div>
        <div class="grid md:grid-cols-3 gap-8">
          <div v-for="(s, index) in services" :key="s.title" 
               class="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 group border border-gray-200 hover:border-[#01265B]/30 relative overflow-hidden">
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#01265B] to-[#01535B]"></div>
            <div class="w-16 h-16 bg-gradient-to-br from-[#01265B] to-[#09015B] rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 shadow-lg">
              <component :is="s.icon" class="w-8 h-8 text-white" />
            </div>
            <h3 class="text-2xl font-bold mb-4 text-gray-900">{{ $t(s.titleKey) }}</h3>
            <p class="text-gray-600 leading-relaxed">{{ $t(s.descKey) }}</p>
            <div class="mt-6 flex items-center text-[#01265B] font-semibold group-hover:translate-x-2 transition-transform duration-300">
              {{ $t('services.cta') }}
              <ArrowRight class="w-4 h-4 ml-2" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Features Section -->
    <section class="py-24 bg-gradient-to-br from-[#01535B]/5 via-[#01265B]/5 to-[#09015B]/5 px-6">
      <div class="max-w-7xl mx-auto">
        <div class="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <div class="inline-flex items-center gap-2 bg-gradient-to-r from-[#01535B] to-[#01265B] text-white rounded-full px-6 py-3 mb-6 shadow-lg">
              <CheckCircle class="w-5 h-5" />
              <span class="text-sm font-semibold">{{ $t('features.badge') }}</span>
            </div>
            <h2 class="text-4xl sm:text-5xl font-bold mb-6 text-gray-900">
              {{ $t('features.title') }}
              <span class="bg-gradient-to-r from-[#01535B] to-[#01265B] bg-clip-text text-transparent">{{ $t('features.titleHighlight') }}</span>
            </h2>
            <p class="text-xl text-gray-600 mb-8 leading-relaxed">
              {{ $t('features.subtitle') }}
            </p>
            <div class="space-y-6">
              <div v-for="feature in features" :key="feature.titleKey" class="flex items-start gap-4 p-4 rounded-xl bg-white/60 backdrop-blur-sm border border-[#01535B]/20 hover:border-[#01265B]/30 transition-all duration-300">
                <div class="w-10 h-10 bg-gradient-to-br from-[#01535B] to-[#01265B] rounded-lg flex items-center justify-center flex-shrink-0 mt-1 shadow-lg">
                  <Check class="w-5 h-5 text-white" />
                </div>
                <div>
                  <h3 class="font-semibold text-gray-900 mb-2">{{ $t(feature.titleKey) }}</h3>
                  <p class="text-gray-600">{{ $t(feature.descKey) }}</p>
                </div>
              </div>
            </div>
          </div>
          <div class="relative">
            <div class="bg-gradient-to-br from-[#01535B] to-[#01265B] rounded-2xl p-8 text-white shadow-2xl">
              <div class="absolute inset-0 bg-gradient-to-br from-[#01265B]/20 to-[#09015B]/20 rounded-2xl"></div>
              <div class="relative z-10 grid grid-cols-2 gap-6">
                <div class="text-center p-4 rounded-xl bg-white/10 backdrop-blur-sm">
                  <div class="text-4xl font-bold mb-2">92%</div>
                  <div class="text-sm opacity-90">{{ $t('features.stats.satisfaction') }}</div>
                </div>
                <div class="text-center p-4 rounded-xl bg-white/10 backdrop-blur-sm">
                  <div class="text-4xl font-bold mb-2">24/7</div>
                  <div class="text-sm opacity-90">{{ $t('features.stats.support') }}</div>
                </div>
                <div class="text-center p-4 rounded-xl bg-white/10 backdrop-blur-sm">
                  <div class="text-4xl font-bold mb-2">50+</div>
                  <div class="text-sm opacity-90">{{ $t('features.stats.properties') }}</div>
                </div>
                <div class="text-center p-4 rounded-xl bg-white/10 backdrop-blur-sm">
                  <div class="text-4xl font-bold mb-2">10+</div>
                  <div class="text-sm opacity-90">{{ $t('features.stats.years') }}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Testimonials -->
    <section id="testimonials" class="bg-gradient-to-br from-[#09015B]/5 via-[#01265B]/5 to-[#01535B]/5 py-24 px-6">
      <div class="max-w-7xl mx-auto">
        <div class="text-center mb-16">
          <div class="inline-flex items-center gap-2 bg-gradient-to-r from-[#09015B] to-[#01265B] text-white rounded-full px-6 py-3 mb-6 shadow-lg">
            <MessageSquare class="w-5 h-5" />
            <span class="text-sm font-semibold">{{ $t('testimonials.badge') }}</span>
          </div>
          <h2 class="text-4xl sm:text-5xl font-bold mb-6 text-gray-900">
            {{ $t('testimonials.title') }}
            <span class="bg-gradient-to-r from-[#09015B] to-[#01535B] bg-clip-text text-transparent">{{ $t('testimonials.titleHighlight') }}</span>
            {{ $t('testimonials.titleSuffix') }}
          </h2>
          <p class="text-xl text-gray-600 max-w-3xl mx-auto">
            {{ $t('testimonials.subtitle') }}
          </p>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div
            v-for="(t, index) in testimonials"
            :key="index"
            class="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-200 hover:border-[#09015B]/30 relative overflow-hidden group"
          >
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#09015B] to-[#01265B]"></div>
            <div class="flex items-center mb-4">
              <div class="flex text-yellow-400">
                <Star v-for="i in 5" :key="i" class="w-4 h-4 fill-current" />
              </div>
            </div>
            <p class="text-gray-700 mb-6 leading-relaxed italic relative z-10">"{{ $t(`testimonials.items.${index}.quote`) }}"</p>
            <div class="flex items-center gap-4 relative z-10">
              <img :src="t.avatar" alt="avatar" class="w-12 h-12 rounded-full object-cover ring-2 ring-[#09015B]/30" />
              <div>
                <p class="font-semibold text-gray-900">{{ $t(`testimonials.items.${index}.name`) }}</p>
                <p class="text-sm text-gray-500">{{ $t(`testimonials.items.${index}.role`) }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="bg-gradient-to-br from-blue-600 via-blue-700 to-cyan-600 text-white py-20 px-6">
      <div class="max-w-4xl mx-auto text-center">
        <h2 class="text-4xl sm:text-5xl font-bold mb-6">{{ $t('cta.title') }}</h2>
        <p class="text-xl mb-8 text-blue-100 max-w-2xl mx-auto">
          {{ $t('cta.subtitle') }}
        </p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <NuxtLink to="/client/login" class="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold hover:bg-gray-100 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-lg">
            {{ $t('cta.primary') }}
          </NuxtLink>
          <NuxtLink :to="getLocalizedPath('/contact')" class="border-2 border-white text-white px-8 py-4 rounded-xl font-semibold hover:bg-white hover:text-[#01265B] transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-lg">
            {{ $t('cta.secondary') }}
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Newsletter -->
    <section class="bg-white py-16 px-6">
      <div class="max-w-3xl mx-auto text-center">
        <h2 class="text-3xl font-bold mb-4 text-gray-900">{{ $t('newsletter.title') }}</h2>
        <p class="mb-8 text-gray-600">{{ $t('newsletter.subtitle') }}</p>
        <form class="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
          <input 
            type="email" 
            :placeholder="$t('newsletter.placeholder')" 
            class="flex-1 px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent" 
          />
          <button type="submit" class="bg-gradient-to-r from-[#01265B] to-[#01265B] text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5">
            {{ $t('newsletter.button') }}
          </button>
        </form>
      </div>
    </section>

    <!-- Footer -->
    <Footer />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { 
  MapPin, 
  Users, 
  Settings, 
  Building, 
  Star, 
  ArrowRight, 
  CheckCircle, 
  Check, 
  MessageSquare
} from 'lucide-vue-next'

const { locale } = useI18n()

const currentLocale = computed(() => locale.value)

const getLocalizedPath = (path) => {
  // If current locale is not English, prefix the path with the locale
  return currentLocale.value === 'en' ? path : `/${currentLocale.value}${path}`
}

const services = [
  {
    titleKey: 'services.items.personalized.title',
    descKey: 'services.items.personalized.description',
    icon: Users
  },
  {
    titleKey: 'services.items.legal.title',
    descKey: 'services.items.legal.description',
    icon: Settings
  },
  {
    titleKey: 'services.items.catalog.title',
    descKey: 'services.items.catalog.description',
    icon: Building
  }
]

const features = [
  {
    titleKey: 'features.items.experience.title',
    descKey: 'features.items.experience.description'
  },
  {
    titleKey: 'features.items.support.title',
    descKey: 'features.items.support.description'
  },
  {
    titleKey: 'features.items.transparency.title',
    descKey: 'features.items.transparency.description'
  },
  {
    titleKey: 'features.items.network.title',
    descKey: 'features.items.network.description'
  }
]

const testimonials = [
  {
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&q=80'
  },
  {
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=150&q=80'
  },
  {
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&w=150&q=80'
  }
]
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
