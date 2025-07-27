<template>
  <div class="min-h-screen bg-white text-gray-800">
    <!-- Navbar -->
    <Navbar />

    <!-- Hero Section -->
    <section class="relative pt-24 pb-16 px-6">
      <div class="max-w-7xl mx-auto">
        <div class="text-center mb-16">
          <div class="inline-flex items-center gap-2 bg-gradient-to-r from-[#01265B] to-[#01265B] text-white rounded-full px-6 py-3 mb-6 shadow-lg">
            <Users class="w-5 h-5" />
            <span class="text-sm font-semibold">{{ $t('about.badge') }}</span>
          </div>
          <h1 class="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-gray-900">
            <span class="bg-gradient-to-r from-[#01265B] to-[#01265B] bg-clip-text text-transparent">{{ $t('about.hero.titleHighlight') }}</span>
          </h1>
          <p class="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
            {{ $t('about.hero.subtitle') }}
          </p>
        </div>
        
        <!-- Team Photo -->
        <div class="relative mb-16">
          <div class="bg-gradient-to-br from-[#01265B]/10 via-[#01535B]/10 to-[#09015B]/10 rounded-3xl p-8">
            <NuxtImg
              src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80"
              alt="Global Investments Team"
              class="w-full h-96 sm:h-[500px] object-cover rounded-2xl shadow-2xl"
              format="webp"
              quality="80"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-2xl"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- Who We Are Section -->
    <section class="py-16 px-6 bg-gradient-to-br from-[#01265B]/5 via-[#01535B]/5 to-[#09015B]/5">
      <div class="max-w-7xl mx-auto">
        <div class="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <h2 class="text-3xl sm:text-4xl font-bold mb-6 text-gray-900">
              {{ $t('about.whoWeAre.title') }}
            </h2>
            <p class="text-lg text-gray-600 mb-6 leading-relaxed">
              {{ $t('about.whoWeAre.description') }}
            </p>
            <p class="text-lg text-gray-600 leading-relaxed">
              {{ $t('about.whoWeAre.mission') }}
            </p>
          </div>
          <div class="bg-white p-8 rounded-2xl shadow-lg border border-gray-200">
            <div class="flex items-center gap-4 mb-6">
              <div class="w-12 h-12 bg-gradient-to-br from-[#01265B] to-[#01265B] rounded-xl flex items-center justify-center">
                <Target class="w-6 h-6 text-white" />
              </div>
              <h3 class="text-2xl font-bold text-gray-900">{{ $t('about.whoWeAre.missionTitle') }}</h3>
            </div>
            <blockquote class="text-lg text-gray-700 italic border-l-4 border-[#01265B] pl-6">
              "{{ $t('about.whoWeAre.missionQuote') }}"
            </blockquote>
          </div>
        </div>
      </div>
    </section>

    <!-- What Makes Us Different Section -->
    <section class="py-16 px-6">
      <div class="max-w-7xl mx-auto">
        <div class="text-center mb-16">
          <h2 class="text-3xl sm:text-4xl font-bold mb-6 text-gray-900">
            {{ $t('about.different.title') }}
          </h2>
          <p class="text-xl text-gray-600 max-w-3xl mx-auto">
            {{ $t('about.different.subtitle') }}
          </p>
        </div>

        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div v-for="(feature, index) in differentiators" :key="index" 
               class="bg-white p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-200 hover:border-[#01265B]/30 group">
            <div class="w-16 h-16 bg-gradient-to-br from-[#01265B] to-[#01535B] rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <component :is="feature.icon" class="w-8 h-8 text-white" />
            </div>
            <h3 class="text-xl font-bold mb-4 text-gray-900">{{ $t(feature.titleKey) }}</h3>
            <p class="text-gray-600 leading-relaxed">{{ $t(feature.descriptionKey) }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Our Promise Section -->
    <section class="py-16 px-6 bg-gradient-to-br from-[#01535B]/5 via-[#01265B]/5 to-[#09015B]/5">
      <div class="max-w-7xl mx-auto">
        <div class="text-center mb-16">
          <h2 class="text-3xl sm:text-4xl font-bold mb-6 text-gray-900">
            {{ $t('about.promise.title') }}
          </h2>
          <p class="text-xl text-gray-600 max-w-3xl mx-auto">
            {{ $t('about.promise.subtitle') }}
          </p>
        </div>

        <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div v-for="(promise, index) in promises" :key="index" 
               class="bg-white p-6 rounded-2xl shadow-lg text-center hover:shadow-2xl transition-all duration-300 border border-gray-200 hover:border-[#01265B]/30">
            <div class="w-16 h-16 bg-gradient-to-br from-[#01265B] to-[#09015B] rounded-xl flex items-center justify-center mb-4 mx-auto group-hover:scale-110 transition-transform duration-300">
              <component :is="promise.icon" class="w-8 h-8 text-white" />
            </div>
            <h3 class="text-lg font-bold mb-3 text-gray-900">{{ $t(promise.titleKey) }}</h3>
            <p class="text-gray-600 text-sm leading-relaxed">{{ $t(promise.descriptionKey) }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Founders Section -->
    <section class="py-16 px-6">
      <div class="max-w-7xl mx-auto">
        <div class="text-center mb-16">
          <h2 class="text-3xl sm:text-4xl font-bold mb-6 text-gray-900">
            {{ $t('about.founders.title') }}
          </h2>
          <p class="text-xl text-gray-600 max-w-3xl mx-auto">
            {{ $t('about.founders.subtitle') }}
          </p>
        </div>

        <div class="grid md:grid-cols-2 gap-16">
          <div v-for="(founder, index) in founders" :key="index" 
               class="bg-white p-12 rounded-2xl shadow-lg border border-gray-200 hover:shadow-2xl transition-all duration-300">
            <div class="flex flex-col items-center text-center mb-8">
              <div class="w-40 h-40 rounded-full overflow-hidden ring-4 ring-[#01265B]/20 shadow-lg mb-6">
                <NuxtImg
                  :src="founder.photo"
                  :alt="`${$t(founder.nameKey)} - ${$t(founder.roleKey)}`"
                  class="w-full h-full object-cover"
                  format="webp"
                  quality="80"
                />
              </div>
              <div>
                <h3 class="text-3xl font-bold text-gray-900 mb-2">{{ $t(founder.nameKey) }}</h3>
                <p class="text-[#01265B] font-semibold text-lg">{{ $t(founder.roleKey) }}</p>
              </div>
            </div>
            <p class="text-gray-600 leading-relaxed text-lg text-center">{{ $t(founder.descriptionKey) }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="bg-gradient-to-br from-blue-600 via-blue-700 to-cyan-600 text-white py-20 px-6">
      <div class="max-w-4xl mx-auto text-center">
        <h2 class="text-3xl sm:text-4xl font-bold mb-6">{{ $t('about.cta.title') }}</h2>
        <p class="text-xl mb-8 text-blue-100 max-w-3xl mx-auto leading-relaxed">
          {{ $t('about.cta.subtitle') }}
        </p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <NuxtLink to="/client/login" class="bg-white text-[#01265B] px-8 py-4 rounded-xl font-semibold hover:bg-gray-100 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-lg">
            {{ $t('about.cta.primary') }}
          </NuxtLink>
          <NuxtLink to="/contact" class="border-2 border-white text-white px-8 py-4 rounded-xl font-semibold hover:bg-white hover:text-[#01265B] transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-lg">
            {{ $t('about.cta.secondary') }}
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <Footer />
  </div>
</template>

<script setup>
import { 
  Users, 
  Target, 
  ArrowRight, 
  Shield, 
  Zap, 
  Heart, 
  User, 
  CheckCircle,
  Building,
  Briefcase,
  Star
} from 'lucide-vue-next'

const differentiators = [
  {
    titleKey: 'about.different.endToEnd.title',
    descriptionKey: 'about.different.endToEnd.description',
    icon: ArrowRight
  },
  {
    titleKey: 'about.different.legal.title',
    descriptionKey: 'about.different.legal.description',
    icon: Shield
  },
  {
    titleKey: 'about.different.investment.title',
    descriptionKey: 'about.different.investment.description',
    icon: Building
  },
  {
    titleKey: 'about.different.concierge.title',
    descriptionKey: 'about.different.concierge.description',
    icon: Star
  },
  {
    titleKey: 'about.different.connection.title',
    descriptionKey: 'about.different.connection.description',
    icon: Heart
  }
]

const promises = [
  {
    titleKey: 'about.promise.clarity.title',
    descriptionKey: 'about.promise.clarity.description',
    icon: CheckCircle
  },
  {
    titleKey: 'about.promise.security.title',
    descriptionKey: 'about.promise.security.description',
    icon: Shield
  },
  {
    titleKey: 'about.promise.efficiency.title',
    descriptionKey: 'about.promise.efficiency.description',
    icon: Zap
  },
  {
    titleKey: 'about.promise.lifestyle.title',
    descriptionKey: 'about.promise.lifestyle.description',
    icon: Heart
  }
]

const founders = [
  {
    nameKey: 'about.founders.rodrigo.name',
    roleKey: 'about.founders.rodrigo.role',
    descriptionKey: 'about.founders.rodrigo.description',
    photo: '/images/foto_rodrigo.png'
  },
  {
    nameKey: 'about.founders.victor.name',
    roleKey: 'about.founders.victor.role',
    descriptionKey: 'about.founders.victor.description',
    photo: '/images/foto_victor.png'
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