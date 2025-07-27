<template>
  <div class="min-h-screen bg-white text-gray-800">
    <!-- Navbar -->
    <Navbar />

    <!-- Loading State -->
    <div v-if="loading" class="pt-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div class="text-center">
          <div class="inline-flex items-center gap-2 text-[#01265B]">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-[#01265B]"></div>
            <span class="text-lg">Loading property details...</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Error State -->
    <div v-else-if="error" class="pt-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div class="text-center">
          <div class="text-red-600">
            <AlertCircle class="w-16 h-16 mx-auto mb-4" />
            <p class="text-lg font-semibold mb-2">Error loading property</p>
            <p class="text-gray-600">{{ error }}</p>
            <NuxtLink to="/properties" class="inline-block mt-4 bg-[#01265B] text-white px-6 py-3 rounded-lg hover:bg-[#09015B] transition-colors">
              Back to Properties
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>

    <!-- Property Details -->
    <div v-else-if="property" class="pt-16">
      <!-- Breadcrumb -->
      <div class="bg-gray-50 border-b">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 py-4">
          <nav class="flex items-center flex-wrap gap-1 sm:gap-2 text-sm text-gray-600">
            <NuxtLink :to="getLocalizedPath('/')" class="hover:text-[#01265B]">Home</NuxtLink>
            <ChevronRight class="w-4 h-4 flex-shrink-0" />
            <NuxtLink :to="getLocalizedPath('/properties')" class="hover:text-[#01265B]">Properties</NuxtLink>
            <ChevronRight class="w-4 h-4 flex-shrink-0" />
            <span class="text-gray-900 break-words">{{ property.name }}</span>
          </nav>
        </div>
      </div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <!-- Header Section -->
        <div class="mb-8">
          <div class="flex flex-col lg:flex-row justify-between items-start gap-6">
            <div class="flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2 sm:gap-3 mb-4">
                <span class="bg-[#01265B] text-white px-3 sm:px-4 py-2 rounded-full text-sm font-semibold">
                  {{ property.objective }}
                </span>
                <span class="bg-gray-100 text-gray-800 px-3 sm:px-4 py-2 rounded-full text-sm font-semibold">
                  {{ property.type }}
                </span>
              </div>
              <h1 class="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-4 break-words">{{ property.name }}</h1>
              <div class="flex items-start gap-2 text-gray-600 mb-4">
                <MapPin class="w-5 h-5 flex-shrink-0 mt-0.5" />
                <span class="break-words">{{ property.address }}, {{ property.city }}, {{ property.state }}</span>
              </div>
            </div>
            
            <!-- Price Section -->
            <div class="bg-white rounded-xl shadow-lg p-4 border border-gray-200 w-full lg:w-80">
              <div class="text-center mb-4">
                <div class="text-2xl sm:text-3xl font-bold text-[#01265B] mb-1 break-words">
                  {{ currency === 'USD' 
                    ? (property.formattedPriceUSD || formatPrice(property.cost_public_usd || property.cost_min_usd)) + ' USD'
                    : (property.formattedPriceMXN || formatPrice(property.cost_public_mxn || property.cost_min_mxn, 'MXN')) + ' MXN'
                  }}
                </div>
              </div>
              
              <!-- Quick Stats -->
              <div class="mt-4 pt-4 border-t border-gray-200">
                <div class="grid grid-cols-3 gap-2 sm:gap-4 text-center">
                  <div>
                    <div class="text-lg sm:text-xl font-bold text-[#01265B]">{{ property.bedrooms }}</div>
                    <div class="text-xs sm:text-sm text-gray-600">{{ $t('properties.card.bedrooms') }}</div>
                  </div>
                  <div>
                    <div class="text-lg sm:text-xl font-bold text-[#01265B]">{{ property.bathrooms }}</div>
                    <div class="text-xs sm:text-sm text-gray-600">{{ $t('properties.card.bathrooms') }}</div>
                  </div>
                  <div>
                    <div class="text-lg sm:text-xl font-bold text-[#01265B]">
                      {{ measurement === 'feet' ? property.foot_sq : property.meters_build }}
                    </div>
                    <div class="text-xs sm:text-sm text-gray-600">
                      {{ measurement === 'feet' ? $t('properties.card.sqft') : $t('properties.card.sqm') }}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Photo Gallery -->
        <div class="mb-12">
          <div v-if="property.media && property.media.length > 0" class="relative">
            <!-- Main Large Image -->
            <div class="relative h-64 sm:h-96 lg:h-[500px] rounded-2xl overflow-hidden">
              <NuxtImg
                :src="currentImage"
                :alt="property.name"
                class="w-full h-full object-cover"
                format="webp"
                quality="90"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
              
              <!-- Photo counter -->
              <div v-if="totalImages > 1" class="absolute bottom-4 left-4">
                <span class="bg-black/70 text-white px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium flex items-center gap-1">
                  {{ currentImageIndex + 1 }}
                  <Camera class="w-3 h-3 sm:w-4 sm:h-4" />
                  {{ totalImages }}
                </span>
              </div>
              
              <!-- Navigation arrows -->
              <div v-if="totalImages > 1" class="absolute inset-0 flex items-center justify-between p-2 sm:p-4">
                <!-- Previous button -->
                <button
                  @click="previousImage"
                  class="bg-white/80 hover:bg-white text-gray-800 p-2 sm:p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                  :class="{ 'opacity-50 cursor-not-allowed': currentImageIndex === 0 }"
                  :disabled="currentImageIndex === 0"
                >
                  <ChevronLeft class="w-4 h-4 sm:w-6 sm:h-6" />
                </button>
                
                <!-- Next button -->
                <button
                  @click="nextImage"
                  class="bg-white/80 hover:bg-white text-gray-800 p-2 sm:p-3 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
                  :class="{ 'opacity-50 cursor-not-allowed': currentImageIndex === totalImages - 1 }"
                  :disabled="currentImageIndex === totalImages - 1"
                >
                  <ChevronRight class="w-4 h-4 sm:w-6 sm:h-6" />
                </button>
              </div>
              
              <!-- Video indicator -->
              <div v-if="property.videoCount && property.videoCount > 0" class="absolute bottom-4 right-4">
                <span class="bg-red-600 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                  <Play class="w-3 h-3" />
                  {{ property.videoCount }} videos
                </span>
              </div>
            </div>
          </div>
          
          <!-- Fallback Image -->
          <div v-else class="h-64 sm:h-96 lg:h-[500px] rounded-2xl overflow-hidden bg-gray-100">
            <NuxtImg
              :src="getFallbackImage()"
              :alt="property.name"
              class="w-full h-full object-cover"
              format="webp"
              quality="80"
            />
          </div>
        </div>

        <!-- Property Details Grid -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 mb-12">
          <!-- Main Details -->
          <div class="lg:col-span-2">
            <div class="bg-white rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8 border border-gray-200 h-full">
              <!-- Header with Title and Toggle Buttons -->
              <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <h2 class="text-xl sm:text-2xl font-bold text-gray-900">{{ $t('properties.detail.propertyDetails') }}</h2>
                
                <!-- Segmented Toggle Control -->
                <div class="bg-gray-100 rounded-lg p-1 flex w-full sm:w-auto">
                  <button
                    @click="activeTab = 'details'"
                    :class="[
                      'flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-all duration-200 flex-1 sm:flex-none',
                      activeTab === 'details'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-800'
                    ]"
                  >
                    <List class="w-3 h-3 sm:w-4 sm:h-4" />
                    <span class="hidden sm:inline">{{ $t('properties.detail.tabs.details') }}</span>
                    <span class="sm:hidden">Details</span>
                  </button>
                  <button
                    @click="activeTab = 'description'"
                    :class="[
                      'flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-all duration-200 flex-1 sm:flex-none',
                      activeTab === 'description'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-800'
                    ]"
                  >
                    <FileText class="w-3 h-3 sm:w-4 sm:h-4" />
                    <span class="hidden sm:inline">{{ $t('properties.detail.tabs.description') }}</span>
                    <span class="sm:hidden">Desc</span>
                  </button>
                  <button
                    @click="activeTab = 'services'"
                    :class="[
                      'flex items-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-all duration-200 flex-1 sm:flex-none',
                      activeTab === 'services'
                        ? 'bg-white text-gray-900 shadow-sm'
                        : 'text-gray-600 hover:text-gray-800'
                    ]"
                  >
                    <Settings class="w-3 h-3 sm:w-4 sm:h-4" />
                    <span class="hidden sm:inline">{{ $t('properties.detail.tabs.services') }}</span>
                    <span class="sm:hidden">Services</span>
                  </button>
                </div>
              </div>
              
              <!-- Details Tab -->
              <div v-if="activeTab === 'details'" class="h-[330px] overflow-y-auto">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                  <div class="space-y-4">
                    <div class="flex justify-between items-center py-3 border-b border-gray-100">
                      <span class="text-gray-600 text-sm sm:text-base">{{ $t('properties.detail.propertyType') }}</span>
                      <span class="font-semibold text-sm sm:text-base break-words text-right">{{ property.type }}</span>
                    </div>
                    <div class="flex justify-between items-center py-3 border-b border-gray-100">
                      <span class="text-gray-600 text-sm sm:text-base">{{ $t('properties.detail.bedrooms') }}</span>
                      <span class="font-semibold text-sm sm:text-base">{{ property.bedrooms }}</span>
                    </div>
                    <div class="flex justify-between items-center py-3 border-b border-gray-100">
                      <span class="text-gray-600 text-sm sm:text-base">{{ $t('properties.detail.bathrooms') }}</span>
                      <span class="font-semibold text-sm sm:text-base">{{ property.bathrooms }}</span>
                    </div>
                    <div class="flex justify-between items-center py-3 border-b border-gray-100">
                      <span class="text-gray-600 text-sm sm:text-base">{{ $t('properties.detail.parking_roof') }}</span>
                      <span class="font-semibold text-sm sm:text-base">{{ property.parking_roof || 0 }}</span>
                    </div>
                    <div class="flex justify-between items-center py-3 border-b border-gray-100">
                      <span class="text-gray-600 text-sm sm:text-base">{{ $t('properties.detail.parking_no_roof') }}</span>
                      <span class="font-semibold text-sm sm:text-base">{{ property.parking_no_roof || 0 }}</span>
                    </div>
                  </div>
                  
                  <div class="space-y-4">
                    <div class="flex justify-between items-center py-3 border-b border-gray-100">
                      <span class="text-gray-600 text-sm sm:text-base">{{ measurement === 'feet' ? $t('properties.detail.squareFeet') : $t('properties.detail.squareMeters') }}</span>
                      <span class="font-semibold text-sm sm:text-base break-words text-right">
                        {{ measurement === 'feet' ? property.foot_build : property.meters_build }} 
                        {{ measurement === 'feet' ? $t('properties.card.sqft') : $t('properties.card.sqm') }}
                      </span>
                    </div>
                    <div class="flex justify-between items-center py-3 border-b border-gray-100">
                      <span class="text-gray-600 text-sm sm:text-base">{{ measurement === 'feet' ? $t('properties.detail.squareMeters') : $t('properties.detail.squareFeet') }}</span>
                      <span class="font-semibold text-sm sm:text-base break-words text-right">
                        {{ measurement === 'feet' ? property.meters_sq : property.foot_sq }} 
                        {{ measurement === 'feet' ? $t('properties.card.sqm') : $t('properties.card.sqft') }}
                      </span>
                    </div>
                    <div class="flex justify-between items-center py-3 border-b border-gray-100">
                      <span class="text-gray-600 text-sm sm:text-base">{{ $t('properties.detail.pets') }}</span>
                      <span class="font-semibold text-sm sm:text-base break-words text-right">{{ property.pets || $t('properties.card.noPets') }}</span>
                    </div>
                    <div class="flex justify-between items-center py-3 border-b border-gray-100">
                      <span class="text-gray-600 text-sm sm:text-base">{{ $t('properties.detail.status') }}</span>
                      <span class="font-semibold text-sm sm:text-base">{{ property.private ? $t('properties.card.yes') : $t('properties.card.no') }}</span>
                    </div>
                    <div class="flex justify-between items-center py-3 border-b border-gray-100">
                      <span class="text-gray-600 text-sm sm:text-base">{{ $t('properties.detail.years') }}</span>
                      <span class="font-semibold text-sm sm:text-base">{{ property.years }}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Description Tab -->
              <div v-if="activeTab === 'description'" :class="showFullDescription ? 'h-auto' : 'h-[330px]'">
                <div class="prose max-w-none">
                  <p v-if="property.description" class="text-gray-700 leading-relaxed whitespace-pre-wrap text-sm sm:text-base">
                    {{ showFullDescription ? property.description : truncatedDescription }}
                  </p>
                  <p v-else class="text-gray-500 italic text-sm sm:text-base">
                    {{ $t('properties.detail.noDescription') }}
                  </p>
                </div>
                <button
                  v-if="property.description && property.description.length > 300"
                  @click="showFullDescription = !showFullDescription"
                  class="mt-4 text-[#01265B] hover:text-[#09015B] font-medium transition-colors text-sm sm:text-base"
                >
                  {{ showFullDescription ? $t('properties.detail.showLess') : $t('properties.detail.showMore') }}
                </button>
              </div>
              
              <!-- Services Tab -->
              <div v-if="activeTab === 'services'" class="h-[330px] overflow-y-auto">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
                  <!-- Amenities -->
                  <div>
                    <h3 class="text-base sm:text-lg font-semibold text-gray-900 mb-4">{{ $t('properties.detail.amenities') }}</h3>
                    <div v-if="property.amenities" class="space-y-2">
                      <div v-for="amenity in amenitiesList" :key="amenity" class="flex items-center gap-2">
                        <div class="w-2 h-2 bg-[#01265B] rounded-full flex-shrink-0"></div>
                        <span class="text-gray-700 text-sm sm:text-base break-words">{{ amenity }}</span>
                      </div>
                    </div>
                    <p v-else class="text-gray-500 italic text-sm sm:text-base">{{ $t('properties.detail.noAmenities') }}</p>
                  </div>
                  
                  <!-- Equipment -->
                  <div>
                    <h3 class="text-base sm:text-lg font-semibold text-gray-900 mb-4">{{ $t('properties.detail.equipment') }}</h3>
                    <div v-if="property.equipment" class="space-y-2">
                      <div v-for="item in equipmentList" :key="item" class="flex items-center gap-2">
                        <div class="w-2 h-2 bg-[#01265B] rounded-full flex-shrink-0"></div>
                        <span class="text-gray-700 text-sm sm:text-base break-words">{{ item }}</span>
                      </div>
                    </div>
                    <p v-else class="text-gray-500 italic text-sm sm:text-base">{{ $t('properties.detail.noEquipment') }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          
          <!-- Agent Information -->
          <div class="lg:col-span-1">
            <div class="bg-white rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8 border border-gray-200 h-full flex flex-col">
              <h2 class="text-xl sm:text-2xl font-bold text-gray-900 mb-6">{{ $t('properties.detail.agentInfo') }}</h2>
              
              <div v-if="property.broker" class="text-center flex-1 flex flex-col justify-center">
                <div class="w-16 h-16 sm:w-20 sm:h-20 bg-[#01265B] rounded-full mx-auto mb-4 flex items-center justify-center">
                  <User class="w-8 h-8 sm:w-10 sm:h-10 text-white" />
                </div>
                <h3 class="text-lg sm:text-xl font-semibold text-gray-900 mb-2 break-words">{{ property.broker.full_name }}</h3>
                <p class="text-gray-600 mb-4 text-sm sm:text-base">{{ $t('properties.detail.realEstateAgent') }}</p>
                
                <div class="space-y-3">
                  <div class="flex items-center gap-3 text-gray-600">
                    <Mail class="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                    <span class="text-sm sm:text-base break-words">{{ property.broker.email }}</span>
                  </div>
                  <div class="flex items-center gap-3 text-gray-600">
                    <Phone class="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
                    <span class="text-sm sm:text-base break-words">{{ property.broker.phone }}</span>
                  </div>
                </div>
                
                <button class="w-full bg-[#01265B] text-white py-3 rounded-xl font-semibold mt-6 hover:bg-[#09015B] transition-colors text-sm sm:text-base">
                  {{ $t('properties.detail.contactAgent') }}
                </button>
              </div>
              
              <div v-else class="text-center text-gray-600 flex-1 flex flex-col justify-center">
                <User class="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 text-gray-400" />
                <p class="text-sm sm:text-base">{{ $t('properties.detail.noAgent') }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Location Section -->
        <div class="mb-12">
          <div class="bg-white rounded-2xl shadow-lg p-4 sm:p-6 lg:p-8 border border-gray-200">
            <h2 class="text-xl sm:text-2xl font-bold text-gray-900 mb-6">{{ $t('properties.detail.location') }}</h2>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8">
              <div>
                <h3 class="text-base sm:text-lg font-semibold text-gray-900 mb-4">{{ $t('properties.detail.address') }}</h3>
                <div class="space-y-2 text-gray-600">
                  <p class="text-sm sm:text-base break-words">{{ property.address }}</p>
                  <p class="text-sm sm:text-base break-words">{{ property.city }}, {{ property.state }}</p>
                  <p class="text-sm sm:text-base break-words">{{ property.country }}</p>
                </div>
                
                <div v-if="property.maps_url" class="mt-6">
                  <a
                    :href="property.maps_url"
                    target="_blank"
                    class="inline-flex items-center gap-2 bg-[#01265B] text-white px-4 py-2 rounded-lg hover:bg-[#09015B] transition-colors text-sm sm:text-base"
                  >
                    <MapPin class="w-4 h-4" />
                    {{ $t('properties.detail.viewOnMap') }}
                  </a>
                </div>
              </div>
              
              <div class="bg-gray-100 rounded-xl h-48 sm:h-64 flex items-center justify-center">
                <div class="text-center text-gray-600">
                  <MapPin class="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-4 text-[#01265B]" />
                  <p class="text-base sm:text-lg font-semibold mb-2">{{ $t('properties.detail.mapComingSoon') }}</p>
                  <p class="text-xs sm:text-sm">{{ $t('properties.detail.interactiveMap') }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>


      </div>
    </div>

    <!-- Footer -->
    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { 
  MapPin, 
  ChevronRight, 
  ChevronLeft,
  AlertCircle, 
  Play, 
  User, 
  Mail, 
  Phone,
  Camera,
  List,
  FileText,
  Settings
} from 'lucide-vue-next'
import PropertyImageGallery from '~/components/PropertyImageGallery.vue'

// Get route parameters
const route = useRoute()
const propertyId = route.params.id

// Reactive data
const property = ref(null)
const loading = ref(true)
const error = ref(null)
const selectedImage = ref(null)

// Image navigation
const currentImageIndex = ref(0)

// Tab navigation
const activeTab = ref('details')
const showFullDescription = ref(false)

// Set page title
useHead({
  title: 'Property Details - Global Investments',
  meta: [
    { name: 'description', content: 'Detailed property information and photos' }
  ]
})

// Use properties composable for utilities
const { formatPrice } = useProperties()

// Get locale-based preferences
const { locale, locales, setLocale } = useI18n()

const currentLocale = computed(() => locale.value)

const getLocalizedPath = (path) => {
  // If current locale is not English, prefix the path with the locale
  return currentLocale.value === 'en' ? path : `/${currentLocale.value}${path}`
}

// Computed currency and measurement based on locale
const currency = computed(() => locale.value === 'es' ? 'MXN' : 'USD')
const measurement = computed(() => locale.value === 'es' ? 'meters' : 'feet')

// Fetch property details
const fetchPropertyDetails = async () => {
  try {
    loading.value = true
    error.value = null
    
    // Call the API to get property details
    const response = await $fetch(`/api/properties/search`, {
      query: {
        id: propertyId,
        limit: 1
      }
    })
    
    if (response.properties && response.properties.length > 0) {
      property.value = response.properties[0]
      
      // Reset image index for new property
      currentImageIndex.value = 0
      
      // Update page title with property name
      useHead({
        title: `${property.value.name} - Global Investments`,
        meta: [
          { name: 'description', content: property.value.description }
        ]
      })
      

    } else {
      error.value = 'Property not found'
    }
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'Error loading property'
    console.error('Error fetching property details:', err)
  } finally {
    loading.value = false
  }
}



// Get all available images
const availableImages = computed(() => {
  const images = []
  
  // Add main image if available
  if (property.value?.mainImage) {
    images.push(property.value.mainImage)
  }
  
  // Add images from media array
  if (property.value?.media && property.value.media.length > 0) {
    const photoMedia = property.value.media.filter(m => m.type === 'photo')
    photoMedia.forEach(media => {
      if (!images.includes(media.link)) {
        images.push(media.link)
      }
    })
  }
  
  // If no images found, add placeholder
  if (images.length === 0) {
    images.push(`https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80&${propertyId}`)
  }
  
  return images
})

const totalImages = computed(() => availableImages.value.length)

const currentImage = computed(() => {
  return availableImages.value[currentImageIndex.value] || availableImages.value[0]
})

// Truncated description for show more/less functionality
const truncatedDescription = computed(() => {
  if (!property.value?.description) return ''
  return property.value.description.length > 300 
    ? property.value.description.substring(0, 300) + '...'
    : property.value.description
})

// Parse amenities and equipment strings into arrays
const amenitiesList = computed(() => {
  if (!property.value?.amenities) return []
  
  try {
    // Try to parse as JSON first
    if (property.value.amenities.startsWith('[')) {
      return JSON.parse(property.value.amenities)
    }
    // Fallback to comma-separated string
    return property.value.amenities.split(',').map(item => item.trim()).filter(item => item)
  } catch (error) {
    // If JSON parsing fails, try comma-separated string
    return property.value.amenities.split(',').map(item => item.trim()).filter(item => item)
  }
})

const equipmentList = computed(() => {
  if (!property.value?.equipment) return []
  
  try {
    // Try to parse as JSON first
    if (property.value.equipment.startsWith('[')) {
      return JSON.parse(property.value.equipment)
    }
    // Fallback to comma-separated string
    return property.value.equipment.split(',').map(item => item.trim()).filter(item => item)
  } catch (error) {
    // If JSON parsing fails, try comma-separated string
    return property.value.equipment.split(',').map(item => item.trim()).filter(item => item)
  }
})

// Navigation functions
const nextImage = () => {
  if (currentImageIndex.value < totalImages.value - 1) {
    currentImageIndex.value++
  }
}

const previousImage = () => {
  if (currentImageIndex.value > 0) {
    currentImageIndex.value--
  }
}

// Get fallback image
const getFallbackImage = () => {
  return `https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=800&q=80&${propertyId}`
}

// Fetch data on mount
onMounted(() => {
  fetchPropertyDetails()
})


</script>

<style scoped>
/* Add any additional styles here */
</style> 