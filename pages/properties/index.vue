<template>
  <div class="min-h-screen bg-white text-gray-800">
    <!-- Navbar -->
    <Navbar />

    <!-- Hero Section -->
    <section class="relative py-24 sm:py-20 lg:py-24 bg-gradient-to-br from-[#01265B]/5 via-[#09015B]/5 to-[#01535B]/5 px-6">
      <div class="max-w-7xl mx-auto text-center">
        <div class="inline-flex items-center gap-2 bg-gradient-to-r from-[#01265B] to-[#01265B] text-white rounded-full px-6 py-3 mb-6 shadow-lg">
          <Building class="w-4 h-4 sm:w-5 sm:h-5" />
          <span class="text-xs sm:text-sm font-semibold">{{ $t('properties.badge') }}</span>
        </div>
        <h1 class="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-4 sm:mb-6 text-[#01265B]">
          {{ $t('properties.hero.title') }}
          <span class="bg-gradient-to-r from-[#01265B] to-[#01265B] bg-clip-text text-transparent">{{ $t('properties.hero.titleHighlight') }}</span>
        </h1>
        <p class="text-base sm:text-lg lg:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed px-4">
          {{ $t('properties.hero.subtitle') }}
        </p>
      </div>
    </section>

    <!-- Filters Section -->
    <section class="bg-white border-b border-gray-200 px-4 sm:px-6 py-4 sm:py-6">
      <div class="max-w-7xl mx-auto">
        <div class="bg-white rounded-2xl shadow-lg p-4 sm:p-6 border border-gray-200">
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
            <!-- Search -->
            <div>
              <label class="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">{{ $t('properties.filters.search') }}</label>
              <input
                v-model="filters.search"
                type="text"
                :placeholder="$t('properties.filters.search')"
                class="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#01265B] focus:border-transparent text-sm sm:text-base"
              />
            </div>

            <!-- Location -->
            <div>
              <label class="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">{{ $t('properties.filters.location') }}</label>
              <input
                v-model="filters.location"
                type="text"
                placeholder="Cancún, Playa del Carmen..."
                class="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#01265B] focus:border-transparent text-sm sm:text-base"
              />
            </div>

            <!-- Property Type -->
            <div>
              <label class="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">{{ $t('properties.filters.type') }}</label>
              <select
                v-model="filters.type"
                class="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#01265B] focus:border-transparent text-sm sm:text-base"
              >
                <option value="all">{{ $t('properties.filters.types.all') }}</option>
                <option value="Casa">{{ $t('properties.filters.types.house') }}</option>
                <option value="Departamento">{{ $t('properties.filters.types.apartment') }}</option>
                <option value="Terreno">{{ $t('properties.filters.types.condo') }}</option>
                <option value="Comercial">{{ $t('properties.filters.types.villa') }}</option>
                <option value="Industrial">{{ $t('properties.filters.types.land') }}</option>
              </select>
            </div>

            <!-- Objective -->
            <div>
              <label class="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">{{ $t('properties.filters.objective') }}</label>
              <select
                v-model="filters.objective"
                class="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#01265B] focus:border-transparent text-sm sm:text-base"
              >
                <option value="all">{{ $t('properties.filters.objectives.all') }}</option>
                <option value="Venta">{{ $t('properties.filters.objectives.sale') }}</option>
                <option value="Renta">{{ $t('properties.filters.objectives.rent') }}</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
            <!-- Price Range Slider -->
            <div>
              <label class="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">{{ $t('properties.filters.priceRange') }}</label>
              <div class="px-2">
                <v-range-slider
                  v-model="filters.priceRange"
                  :min="0"
                  :max="maxPrice"
                  :step="stepSize"
                  color="#01265B"
                  track-color="#e5e7eb"
                  thumb-color="#01265B"
                  hide-details
                  class="mt-2"
                >
                  <template v-slot:prepend>
                    <div class="text-xs text-gray-600">
                      {{ formatPrice(filters.priceRange[0], isSpanish ? 'MXN' : 'USD') }}
                    </div>
                  </template>
                  <template v-slot:append>
                    <div class="text-xs text-gray-600">
                      {{ formatPrice(filters.priceRange[1], isSpanish ? 'MXN' : 'USD') }}
                    </div>
                  </template>
                </v-range-slider>
              </div>
            </div>

            <!-- Bedrooms -->
            <div>
              <label class="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">{{ $t('properties.filters.bedrooms') }}</label>
              <select
                v-model.number="filters.minBedrooms"
                class="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#01265B] focus:border-transparent text-sm sm:text-base"
              >
                <option :value="0">Any</option>
                <option :value="1">1+</option>
                <option :value="2">2+</option>
                <option :value="3">3+</option>
                <option :value="4">4+</option>
                <option :value="5">5+</option>
              </select>
            </div>

            <!-- Bathrooms -->
            <div>
              <label class="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">{{ $t('properties.filters.bathrooms') }}</label>
              <select
                v-model.number="filters.minBathrooms"
                class="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#01265B] focus:border-transparent text-sm sm:text-base"
              >
                <option :value="0">Any</option>
                <option :value="1">1+</option>
                <option :value="2">2+</option>
                <option :value="3">3+</option>
                <option :value="4">4+</option>
              </select>
            </div>

            <!-- Sort -->
            <div>
              <label class="block text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">{{ $t('properties.sort.title') }}</label>
              <select
                v-model="sortBy"
                class="w-full px-3 sm:px-4 py-2 sm:py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#01265B] focus:border-transparent text-sm sm:text-base"
              >
                <option value="newest">{{ $t('properties.sort.newest') }}</option>
                <option value="oldest">{{ $t('properties.sort.oldest') }}</option>
                <option value="priceLow">{{ $t('properties.sort.priceLow') }}</option>
                <option value="priceHigh">{{ $t('properties.sort.priceHigh') }}</option>
              </select>
            </div>


          </div>

          <div class="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-between items-center">
            <div class="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
              <button
                @click="applyFilters"
                class="bg-gradient-to-r from-[#01265B] to-[#01265B] text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold hover:from-[#09015B] hover:to-[#09015B] transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-sm sm:text-base"
              >
                {{ $t('properties.filters.apply') }}
              </button>
              <button
                @click="clearFilters"
                class="border-2 border-[#01265B] text-[#01265B] px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold hover:bg-[#01265B] hover:text-white transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-sm sm:text-base"
              >
                {{ $t('properties.filters.clear') }}
              </button>
            </div>

            <!-- View Toggle -->
            <div class="flex bg-gray-100 rounded-lg p-1 w-full sm:w-auto justify-center">
              <button
                @click="viewMode = 'list'"
                :class="[
                  'px-3 sm:px-4 py-2 rounded-md font-medium transition-all duration-200 text-sm sm:text-base',
                  viewMode === 'list' 
                    ? 'bg-white text-[#01265B] shadow-md' 
                    : 'text-gray-600 hover:text-[#01265B]'
                ]"
              >
                <List class="w-3 h-3 sm:w-4 sm:h-4 inline mr-1 sm:mr-2" />
                {{ $t('properties.viewToggle.list') }}
              </button>
              <button
                @click="viewMode = 'map'"
                :class="[
                  'px-3 sm:px-4 py-2 rounded-md font-medium transition-all duration-200 text-sm sm:text-base',
                  viewMode === 'map' 
                    ? 'bg-white text-[#01265B] shadow-md' 
                    : 'text-gray-600 hover:text-[#01265B]'
                ]"
              >
                <MapPin class="w-3 h-3 sm:w-4 sm:h-4 inline mr-1 sm:mr-2" />
                {{ $t('properties.viewToggle.map') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Results Section -->
    <section class="px-4 sm:px-6 py-6 sm:py-8">
      <div class="max-w-7xl mx-auto">
        <!-- Results Count -->
        <div class="flex justify-between items-center mb-4 sm:mb-6">
          <p class="text-base sm:text-lg text-gray-600">
            <span class="font-semibold text-[#01265B]">{{ totalProperties }}</span> {{ $t('properties.results.found') }}
          </p>
        </div>

        <!-- Loading State -->
        <div v-if="loading" class="text-center py-8 sm:py-12">
          <div class="inline-flex items-center gap-2 text-[#01265B]">
            <div class="animate-spin rounded-full h-5 w-5 sm:h-6 sm:w-6 border-b-2 border-[#01265B]"></div>
            <span class="text-base sm:text-lg">Loading properties...</span>
          </div>
        </div>

        <!-- Error State -->
        <div v-else-if="error" class="text-center py-8 sm:py-12">
          <div class="text-red-600">
            <AlertCircle class="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4" />
            <p class="text-base sm:text-lg font-semibold mb-2">Error loading properties</p>
            <p class="text-sm sm:text-base text-gray-600">{{ error }}</p>
          </div>
        </div>

        <!-- No Results -->
        <div v-else-if="totalProperties === 0" class="text-center py-8 sm:py-12">
          <div class="text-gray-600">
            <Search class="w-10 h-10 sm:w-12 sm:h-12 mx-auto mb-3 sm:mb-4" />
            <p class="text-base sm:text-lg font-semibold mb-2">{{ $t('properties.results.noResults') }}</p>
            <p class="text-sm sm:text-base text-gray-500">{{ $t('properties.results.noResultsDesc') }}</p>
          </div>
        </div>

        <!-- List View -->
        <div v-else-if="viewMode === 'list'">
          <!-- Properties Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            <div
              v-for="property in properties"
              :key="property.id"
              class="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-200 hover:border-[#01265B]/30 overflow-hidden group"
            >
              <!-- Property Image Gallery -->
              <PropertyImageGallery :property="property" />

              <!-- Property Details -->
              <div class="p-4 sm:p-6">
                <h3 class="text-lg sm:text-xl font-bold text-gray-900 mb-2 group-hover:text-[#01265B] transition-colors duration-200">
                  {{ property.name }}
                </h3>
                <p class="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4 line-clamp-2">{{ property.description }}</p>
                
                <div class="flex items-center gap-2 text-gray-500 mb-3 sm:mb-4">
                  <MapPin class="w-3 h-3 sm:w-4 sm:h-4" />
                  <span class="text-xs sm:text-sm">{{ property.city }}, {{ property.state }}</span>
                </div>

                <!-- Property Stats -->
                <div class="grid grid-cols-3 gap-2 sm:gap-4 mb-3 sm:mb-4 text-center">
                  <div>
                    <div class="text-base sm:text-lg font-bold text-[#01265B]">{{ property.bedrooms }}</div>
                    <div class="text-xs text-gray-500">{{ $t('properties.card.bedrooms') }}</div>
                  </div>
                  <div>
                    <div class="text-base sm:text-lg font-bold text-[#01265B]">{{ property.bathrooms }}</div>
                    <div class="text-xs text-gray-500">{{ $t('properties.card.bathrooms') }}</div>
                  </div>
                  <div>
                    <div class="text-base sm:text-lg font-bold text-[#01265B]">
                      {{ measurement === 'feet' ? property.foot_sq : property.meters_build }}
                    </div>
                                      <div class="text-xs text-gray-500">
                    {{ measurement === 'feet' ? $t('properties.card.sqft') : $t('properties.card.sqm') }}
                  </div>
                  </div>
                </div>

                <!-- Price -->
                <div class="mb-3 sm:mb-4">
                  <div class="text-xl sm:text-2xl font-bold text-[#01265B]">
                    {{ currency === 'USD' 
                      ? (property.formattedPriceUSD || formatPrice(property.cost_public_usd || property.cost_min_usd)) + ' USD'
                      : (property.formattedPriceMXN || formatPrice(property.cost_public_mxn || property.cost_min_mxn, 'MXN')) + ' MXN'
                    }}
                  </div>

                </div>

                <!-- Actions -->
                <div class="flex flex-col sm:flex-row gap-2 sm:gap-3">
                  <NuxtLink 
                    :to="getLocalizedPath(`/properties/${property.id}`)"
                    class="flex-1 bg-gradient-to-r from-[#01265B] to-[#01265B] text-white px-3 sm:px-4 py-2 rounded-lg font-semibold hover:from-[#09015B] hover:to-[#09015B] transition-all duration-200 text-center text-sm sm:text-base"
                  >
                    {{ $t('properties.card.viewDetails') }}
                  </NuxtLink>
                  <button class="px-3 sm:px-4 py-2 border border-[#01265B] text-[#01265B] rounded-lg font-semibold hover:bg-[#01265B] hover:text-white transition-all duration-200 text-sm sm:text-base">
                    {{ $t('properties.card.contactAgent') }}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Pagination -->
          <div v-if="totalPages > 1" class="mt-8 sm:mt-12">
            <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
              <!-- Results Info -->
              <div class="text-sm text-gray-600">
                Showing {{ ((currentPage - 1) * propertiesPerPage) + 1 }} to {{ Math.min(currentPage * propertiesPerPage, totalProperties) }} of {{ totalProperties }} properties
              </div>

              <!-- Pagination Controls -->
              <div class="flex items-center gap-2">
                <!-- Previous Button -->
                <button
                  @click="prevPage"
                  :disabled="currentPage === 1"
                  :class="[
                    'px-3 py-2 rounded-lg font-medium transition-all duration-200 text-sm',
                    currentPage === 1
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-[#01265B] hover:bg-[#01265B] hover:text-white'
                  ]"
                >
                  Previous
                </button>

                <!-- Page Numbers -->
                <div class="flex items-center gap-1">
                  <!-- First page -->
                  <button
                    v-if="currentPage > 3"
                    @click="goToPage(1)"
                    class="px-3 py-2 rounded-lg font-medium text-[#01265B] hover:bg-[#01265B] hover:text-white transition-all duration-200 text-sm"
                  >
                    1
                  </button>
                  
                  <!-- Ellipsis -->
                  <span v-if="currentPage > 4" class="px-2 text-gray-400">...</span>

                  <!-- Pages around current -->
                  <button
                    v-for="page in getVisiblePages()"
                    :key="page"
                    @click="goToPage(page)"
                    :class="[
                      'px-3 py-2 rounded-lg font-medium transition-all duration-200 text-sm',
                      page === currentPage
                        ? 'bg-[#01265B] text-white'
                        : 'text-[#01265B] hover:bg-[#01265B] hover:text-white'
                    ]"
                  >
                    {{ page }}
                  </button>

                  <!-- Ellipsis -->
                  <span v-if="currentPage < totalPages - 3" class="px-2 text-gray-400">...</span>

                  <!-- Last page -->
                  <button
                    v-if="currentPage < totalPages - 2"
                    @click="goToPage(totalPages)"
                    class="px-3 py-2 rounded-lg font-medium text-[#01265B] hover:bg-[#01265B] hover:text-white transition-all duration-200 text-sm"
                  >
                    {{ totalPages }}
                  </button>
                </div>

                <!-- Next Button -->
                <button
                  @click="nextPage"
                  :disabled="currentPage === totalPages"
                  :class="[
                    'px-3 py-2 rounded-lg font-medium transition-all duration-200 text-sm',
                    currentPage === totalPages
                      ? 'text-gray-400 cursor-not-allowed'
                      : 'text-[#01265B] hover:bg-[#01265B] hover:text-white'
                  ]"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Map View -->
        <div v-else>
          <PropertyMap :properties="properties" />
        </div>
      </div>
    </section>

    <!-- Footer -->
    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { 
  Building, 
  List, 
  MapPin, 
  Search, 
  AlertCircle 
} from 'lucide-vue-next'
import PropertyImageGallery from '~/components/PropertyImageGallery.vue'
import PropertyMap from '~/components/PropertyMap.vue'

// Set page title
useHead({
  title: 'Properties - Global Investments',
  meta: [
    { name: 'description', content: 'Discover exclusive properties in Mexico\'s most desirable locations' }
  ]
})

const { locale } = useI18n()

const currentLocale = computed(() => locale.value)

const getLocalizedPath = (path) => {
  // If current locale is not English, prefix the path with the locale
  return currentLocale.value === 'en' ? path : `/${currentLocale.value}${path}`
}

// Use properties composable
const {
  properties,
  loading,
  error,
  filters,
  sortBy,
  totalProperties,
  currentPage,
  totalPages,
  propertiesPerPage,
  fetchProperties,
  goToPage,
  nextPage,
  prevPage,
  clearFilters,
  applyFilters,
  formatPrice,
  getPropertyImage,
  maxPrice,
  stepSize,
  isSpanish
} = useProperties()

// View mode (list or map)
const viewMode = ref('list')

// Computed currency and measurement based on locale
const currency = computed(() => locale.value === 'es' ? 'MXN' : 'USD')
const measurement = computed(() => locale.value === 'es' ? 'meters' : 'feet')

// Get visible page numbers for pagination
const getVisiblePages = () => {
  const pages = []
  const start = Math.max(1, currentPage.value - 1)
  const end = Math.min(totalPages.value, currentPage.value + 1)
  
  for (let i = start; i <= end; i++) {
    pages.push(i)
  }
  
  return pages
}

// Fetch properties on mount
onMounted(() => {
  fetchProperties()
})
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style> 