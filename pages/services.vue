<template>
  <div class="min-h-screen bg-white text-gray-800">
    <!-- Navbar -->
    <Navbar />

    <!-- Hero Section -->
    <section class="relative pt-24 pb-16 px-6">
      <div class="max-w-7xl mx-auto">
        <div class="text-center mb-16">
          <div class="inline-flex items-center gap-2 bg-gradient-to-r from-[#01265B] to-[#01265B] text-white rounded-full px-6 py-3 mb-6 shadow-lg">
            <Briefcase class="w-5 h-5" />
            <span class="text-sm font-semibold">{{ $t('servicesPage.badge') }}</span>
          </div>
          <h1 class="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-gray-900">
            <span class="bg-gradient-to-r from-[#01265B] to-[#01265B] bg-clip-text text-transparent">{{ $t('servicesPage.hero.titleHighlight') }}</span>
          </h1>
          <p class="text-xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
            {{ $t('servicesPage.hero.subtitle') }}
          </p>
        </div>
        
        <!-- Services Overview Image -->
        <div class="relative mb-16">
          <div class="bg-gradient-to-br from-[#01265B]/10 via-[#01535B]/10 to-[#09015B]/10 rounded-3xl p-8">
            <NuxtImg
              src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1200&q=80"
              alt="Global Investments Services"
              class="w-full h-96 sm:h-[500px] object-cover rounded-2xl shadow-2xl"
              format="webp"
              quality="80"
            />
            <div class="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-2xl"></div>
          </div>
        </div>
      </div>
    </section>

    <!-- Services Section -->
    <section class="py-16 px-6 bg-gradient-to-br from-[#01265B]/5 via-[#01535B]/5 to-[#09015B]/5">
      <div class="max-w-7xl mx-auto">
        <div class="text-center mb-16">
          <h2 class="text-3xl sm:text-4xl font-bold mb-6 text-gray-900">
            {{ $t('servicesPage.services.title') }}
          </h2>
          <p class="text-xl text-gray-600 max-w-3xl mx-auto">
            {{ $t('servicesPage.services.subtitle') }}
          </p>
        </div>

        <div class="grid lg:grid-cols-2 gap-12">
          <div v-for="(service, index) in services" :key="index" 
               class="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 hover:shadow-2xl transition-all duration-300">
            <div class="flex items-center gap-4 mb-6">
              <div class="w-12 h-12 bg-gradient-to-br from-[#01265B] to-[#01535B] rounded-xl flex items-center justify-center">
                <component :is="service.icon" class="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 class="text-2xl font-bold text-gray-900">{{ $t(service.titleKey) }}</h3>
                <p class="text-gray-600">{{ $t(service.descriptionKey) }}</p>
              </div>
            </div>
            <div class="space-y-4">
              <div v-for="(item, itemIndex) in service.items" :key="itemIndex" 
                   class="flex items-start gap-3 p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors duration-200">
                <div class="w-2 h-2 bg-[#01265B] rounded-full mt-2 flex-shrink-0"></div>
                <div>
                  <h4 class="font-semibold text-gray-900 mb-1">{{ $t(item.titleKey) }}</h4>
                  <p class="text-sm text-gray-600">{{ $t(item.descriptionKey) }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Partnerships Section -->
    <section class="py-16 px-6">
      <div class="max-w-7xl mx-auto">
        <div class="text-center mb-16">
          <h2 class="text-3xl sm:text-4xl font-bold mb-6 text-gray-900">
            {{ $t('servicesPage.partnerships.title') }}
          </h2>
          <p class="text-xl text-gray-600 max-w-3xl mx-auto">
            {{ $t('servicesPage.partnerships.subtitle') }}
          </p>
        </div>
        <div class="grid lg:grid-cols-3 gap-8">
          <div v-for="(partnership, index) in partnerships" :key="index"
               class="bg-white p-8 rounded-2xl shadow-lg border border-gray-200 hover:shadow-2xl transition-all duration-300">
            <Carousel :wrap-around="false" :autoplay="false">
              <Slide>
                <div class="flex flex-col items-center justify-center h-56">
                  <img :src="partnership.logo" :alt="$t(partnership.nameKey) + ' logo'" class="h-32 object-contain mb-4" />
                  <h3 class="text-xl font-bold text-gray-900 text-center">{{ $t(partnership.nameKey) }}</h3>
                </div>
              </Slide>
              <Slide>
                <div class="flex flex-col items-center justify-center h-56">
                  <h4 class="font-semibold text-gray-900 mb-2">{{ $t('servicesPage.partnerships.whatTheyDoTitle') }}</h4>
                  <p class="text-gray-600 text-center">{{ $t(partnership.whatTheyDoKey) }}</p>
                </div>
              </Slide>
              <Slide>
                <div class="flex flex-col items-center justify-center h-56">
                  <h4 class="font-semibold text-gray-900 mb-2">{{ $t('servicesPage.partnerships.roleWithGlobalTitle') }}</h4>
                  <p class="text-gray-600 text-center">{{ $t(partnership.roleWithGlobalKey) }}</p>
                </div>
              </Slide>
              <template #addons>
                <Navigation />
                <Pagination />
              </template>
            </Carousel>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="bg-gradient-to-br from-blue-600 via-blue-700 to-cyan-600 text-white py-20 px-6">
      <div class="max-w-4xl mx-auto text-center">
        <h2 class="text-3xl sm:text-4xl font-bold mb-6">{{ $t('servicesPage.cta.title') }}</h2>
        <p class="text-xl mb-8 text-blue-100 max-w-3xl mx-auto leading-relaxed">
          {{ $t('servicesPage.cta.subtitle') }}
        </p>
        <div class="flex flex-col sm:flex-row gap-4 justify-center">
          <NuxtLink to="/client/login" class="bg-white text-[#01265B] px-8 py-4 rounded-xl font-semibold hover:bg-gray-100 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-lg">
            {{ $t('servicesPage.cta.primary') }}
          </NuxtLink>
          <NuxtLink :to="getLocalizedPath('/contact')" class="border-2 border-white text-white px-8 py-4 rounded-xl font-semibold hover:bg-white hover:text-[#01265B] transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 text-lg">
            {{ $t('servicesPage.cta.secondary') }}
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
  Briefcase, 
  Building, 
  Shield, 
  Gavel, 
  Calculator, 
  Scale, 
  Home, 
  Heart 
} from 'lucide-vue-next'
import { Carousel, Slide, Navigation, Pagination } from 'vue3-carousel'
import 'vue3-carousel/carousel.css'

const { locale } = useI18n()

const currentLocale = computed(() => locale.value)

const getLocalizedPath = (path) => {
  // If current locale is not English, prefix the path with the locale
  return currentLocale.value === 'en' ? path : `/${currentLocale.value}${path}`
}

const services = [
  {
    titleKey: 'servicesPage.services.realEstate.title',
    descriptionKey: 'servicesPage.services.realEstate.description',
    icon: Building,
    items: [
      {
        titleKey: 'servicesPage.services.realEstate.items.0.title',
        descriptionKey: 'servicesPage.services.realEstate.items.0.description'
      },
      {
        titleKey: 'servicesPage.services.realEstate.items.1.title',
        descriptionKey: 'servicesPage.services.realEstate.items.1.description'
      },
      {
        titleKey: 'servicesPage.services.realEstate.items.2.title',
        descriptionKey: 'servicesPage.services.realEstate.items.2.description'
      },
      {
        titleKey: 'servicesPage.services.realEstate.items.3.title',
        descriptionKey: 'servicesPage.services.realEstate.items.3.description'
      }
    ]
  },
  {
    titleKey: 'servicesPage.services.immigration.title',
    descriptionKey: 'servicesPage.services.immigration.description',
    icon: Shield,
    items: [
      {
        titleKey: 'servicesPage.services.immigration.items.0.title',
        descriptionKey: 'servicesPage.services.immigration.items.0.description'
      },
      {
        titleKey: 'servicesPage.services.immigration.items.1.title',
        descriptionKey: 'servicesPage.services.immigration.items.1.description'
      },
      {
        titleKey: 'servicesPage.services.immigration.items.2.title',
        descriptionKey: 'servicesPage.services.immigration.items.2.description'
      }
    ]
  },
  {
    titleKey: 'servicesPage.services.business.title',
    descriptionKey: 'servicesPage.services.business.description',
    icon: Briefcase,
    items: [
      {
        titleKey: 'servicesPage.services.business.items.0.title',
        descriptionKey: 'servicesPage.services.business.items.0.description'
      },
      {
        titleKey: 'servicesPage.services.business.items.1.title',
        descriptionKey: 'servicesPage.services.business.items.1.description'
      },
      {
        titleKey: 'servicesPage.services.business.items.2.title',
        descriptionKey: 'servicesPage.services.business.items.2.description'
      },
      {
        titleKey: 'servicesPage.services.business.items.3.title',
        descriptionKey: 'servicesPage.services.business.items.3.description'
      }
    ]
  },
  {
    titleKey: 'servicesPage.services.taxPlanning.title',
    descriptionKey: 'servicesPage.services.taxPlanning.description',
    icon: Calculator,
    items: [
      {
        titleKey: 'servicesPage.services.taxPlanning.items.0.title',
        descriptionKey: 'servicesPage.services.taxPlanning.items.0.description'
      },
      {
        titleKey: 'servicesPage.services.taxPlanning.items.1.title',
        descriptionKey: 'servicesPage.services.taxPlanning.items.1.description'
      },
      {
        titleKey: 'servicesPage.services.taxPlanning.items.2.title',
        descriptionKey: 'servicesPage.services.taxPlanning.items.2.description'
      },
      {
        titleKey: 'servicesPage.services.taxPlanning.items.3.title',
        descriptionKey: 'servicesPage.services.taxPlanning.items.3.description'
      }
    ]
  },
  {
    titleKey: 'servicesPage.services.legal.title',
    descriptionKey: 'servicesPage.services.legal.description',
    icon: Gavel,
    items: [
      {
        titleKey: 'servicesPage.services.legal.items.0.title',
        descriptionKey: 'servicesPage.services.legal.items.0.description'
      },
      {
        titleKey: 'servicesPage.services.legal.items.1.title',
        descriptionKey: 'servicesPage.services.legal.items.1.description'
      },
      {
        titleKey: 'servicesPage.services.legal.items.2.title',
        descriptionKey: 'servicesPage.services.legal.items.2.description'
      },
      {
        titleKey: 'servicesPage.services.legal.items.3.title',
        descriptionKey: 'servicesPage.services.legal.items.3.description'
      }
    ]
  },
  {
    titleKey: 'servicesPage.services.concierge.title',
    descriptionKey: 'servicesPage.services.concierge.description',
    icon: Heart,
    items: [
      {
        titleKey: 'servicesPage.services.concierge.items.0.title',
        descriptionKey: 'servicesPage.services.concierge.items.0.description'
      },
      {
        titleKey: 'servicesPage.services.concierge.items.1.title',
        descriptionKey: 'servicesPage.services.concierge.items.1.description'
      },
      {
        titleKey: 'servicesPage.services.concierge.items.2.title',
        descriptionKey: 'servicesPage.services.concierge.items.2.description'
      }
    ]
  } 
]

const partnerships = [
  {
    nameKey: 'servicesPage.partnerships.dzenotik.name',
    logo: '/images/dzenotik_logo.png',
    whatTheyDoKey: 'servicesPage.partnerships.dzenotik.whatTheyDo',
    roleWithGlobalKey: 'servicesPage.partnerships.dzenotik.roleWithGlobal'
  },
  {
    nameKey: 'servicesPage.partnerships.dgh.name',
    logo: '/images/dgh_logo.png',
    whatTheyDoKey: 'servicesPage.partnerships.dgh.whatTheyDo',
    roleWithGlobalKey: 'servicesPage.partnerships.dgh.roleWithGlobal'
  },
  {
    nameKey: 'servicesPage.partnerships.notaria28.name',
    logo: '/images/notaria28_logo.png',
    whatTheyDoKey: 'servicesPage.partnerships.notaria28.whatTheyDo',
    roleWithGlobalKey: 'servicesPage.partnerships.notaria28.roleWithGlobal'
  },
  {
    nameKey: 'servicesPage.partnerships.hairinmexico.name',
    logo: '/images/hair_logo.png',
    whatTheyDoKey: 'servicesPage.partnerships.hairinmexico.whatTheyDo',
    roleWithGlobalKey: 'servicesPage.partnerships.hairinmexico.roleWithGlobal'
  },
  {
    nameKey: 'servicesPage.partnerships.gvv.name',
    logo: '/images/GVV-04.webp',
    whatTheyDoKey: 'servicesPage.partnerships.gvv.whatTheyDo',
    roleWithGlobalKey: 'servicesPage.partnerships.gvv.roleWithGlobal'
  },
  {
    nameKey: 'servicesPage.partnerships.hanani.name',
    logo: '/images/hana_logo.png',
    whatTheyDoKey: 'servicesPage.partnerships.hanani.whatTheyDo',
    roleWithGlobalKey: 'servicesPage.partnerships.hanani.roleWithGlobal'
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