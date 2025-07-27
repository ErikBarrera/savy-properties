import { ref, computed } from 'vue'

export interface Property {
  id: number
  name: string
  description: string
  address: string
  city: string
  state: string
  country: string
  bedrooms: number
  bathrooms: number
  meters_sq: number
  foot_sq: number
  cost_min_usd: number
  cost_public_usd: number
  cost_min_mxn: number
  cost_public_mxn: number
  parking: number
  pets: string
  type: string
  objective: string
  status: string
  created_at: string
  updated_at: string
  // Media fields from API
  mainImage?: string
  media?: Array<{
    id: number
    name: string
    type: string
    link: string
    order: number
  }>
  mediaCount?: number
  imageCount?: number
  videoCount?: number
  // Formatted prices from API
  formattedPriceUSD?: string
  formattedPriceMXN?: string
  broker?: {
    id: string
    full_name: string
    email: string
    phone: string
  }
  owner?: {
    id: number
    company: string
    email: string
    phone: string
  }
}

export interface PropertyFilters {
  search: string
  location: string
  type: string
  objective: string
  priceRange: [number, number]
  minBedrooms: number
  minBathrooms: number
}

export const useProperties = () => {
  const properties = ref<Property[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  
  // Pagination state
  const currentPage = ref(1)
  const totalPages = ref(0)
  const totalProperties = ref(0)
  const propertiesPerPage = ref(12)
  
  // Get locale for currency handling
  const { locale } = useI18n()
  
  // Computed values for locale-dependent settings
  const isSpanish = computed(() => locale.value === 'es')
  
  // Helper function to calculate max price based on locale and objective
  const calculateMaxPrice = (locale: string, objective: string): number => {
    if (locale === 'es') {
      // Spanish locale
      return objective === 'Renta' ? 150000 : 50000000 // 150K MXN for rent, 50M MXN for sale
    } else {
      // English locale
      return objective === 'Renta' ? 7500 : 2500000 // 7.5K USD for rent, 2.5M USD for sale
    }
  }
  
  // Helper function to calculate step size based on locale and objective
  const calculateStepSize = (locale: string, objective: string): number => {
    if (locale === 'es') {
      // Spanish locale
      return objective === 'Renta' ? 1000 : 5000 // 1K MXN for rent, 5K MXN for sale
    } else {
      // English locale
      return objective === 'Renta' ? 100 : 250 // 100 USD for rent, 250 USD for sale
    }
  }
  
  const filters = ref<PropertyFilters>({
    search: '',
    location: '',
    type: 'all',
    objective: 'all',
    priceRange: [0, calculateMaxPrice(locale.value, 'all')],
    minBedrooms: 0,
    minBathrooms: 0
  })

  const sortBy = ref<string>('newest')

  // Computed values for locale and objective-dependent settings
  const maxPrice = computed(() => calculateMaxPrice(locale.value, filters.value.objective))
  const stepSize = computed(() => calculateStepSize(locale.value, filters.value.objective))

  // Update price range when locale or objective changes
  watch([() => locale.value, () => filters.value.objective], ([newLocale, newObjective]) => {
    const newMaxPrice = calculateMaxPrice(newLocale, newObjective)
    filters.value.priceRange = [0, newMaxPrice]
  })

  // Fetch properties from API
  const fetchProperties = async (page: number = 1) => {
    loading.value = true
    error.value = null
    
    try {
      // Build query parameters
      const params = new URLSearchParams()
      
      if (filters.value.search) params.append('search', filters.value.search)
      if (filters.value.location) params.append('location', filters.value.location)
      if (filters.value.type !== 'all') params.append('type', filters.value.type)
      if (filters.value.objective !== 'all') params.append('objective', filters.value.objective)
      
      // Handle price range from slider - use appropriate currency field
      if (filters.value.priceRange[0] > 0) {
        if (isSpanish.value) {
          params.append('minPriceMXN', filters.value.priceRange[0].toString())
        } else {
          params.append('minPrice', filters.value.priceRange[0].toString())
        }
      }
      if (filters.value.priceRange[1] < maxPrice.value) {
        if (isSpanish.value) {
          params.append('maxPriceMXN', filters.value.priceRange[1].toString())
        } else {
          params.append('maxPrice', filters.value.priceRange[1].toString())
        }
      }
      
      if (filters.value.minBedrooms > 0) params.append('minBedrooms', filters.value.minBedrooms.toString())
      if (filters.value.minBathrooms > 0) params.append('minBathrooms', filters.value.minBathrooms.toString())
      
      params.append('sortBy', sortBy.value)
      params.append('page', page.toString())
      params.append('limit', propertiesPerPage.value.toString())

      // Call the custom API endpoint
      const response = await $fetch(`/api/properties/search?${params.toString()}`)
      
      properties.value = response.properties || []
      totalProperties.value = response.total || 0
      totalPages.value = response.totalPages || 0
      currentPage.value = response.page || 1
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Error fetching properties'
      console.error('Error fetching properties:', err)
    } finally {
      loading.value = false
    }
  }

  // Go to specific page
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages.value) {
      fetchProperties(page)
    }
  }

  // Go to next page
  const nextPage = () => {
    if (currentPage.value < totalPages.value) {
      fetchProperties(currentPage.value + 1)
    }
  }

  // Go to previous page
  const prevPage = () => {
    if (currentPage.value > 1) {
      fetchProperties(currentPage.value - 1)
    }
  }

  // Clear all filters
  const clearFilters = () => {
    filters.value = {
      search: '',
      location: '',
      type: 'all',
      objective: 'all',
      priceRange: [0, maxPrice.value],
      minBedrooms: 0,
      minBathrooms: 0
    }
    // Reset to first page when clearing filters
    currentPage.value = 1
  }

  // Apply filters and fetch
  const applyFilters = () => {
    currentPage.value = 1 // Reset to first page when applying filters
    fetchProperties(1)
  }

  // Format price
  const formatPrice = (price: number, currency: 'USD' | 'MXN' = 'USD') => {
    if (currency === 'USD') {
      return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(price)
    } else {
      return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(price)
    }
  }

  // Get property image from media
  const getPropertyImage = (property: Property) => {
    // Use the mainImage from the API response if available
    if (property.mainImage) {
      return property.mainImage
    }
    
    // Fallback to placeholder if no image is available
    return `https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=400&q=80&${property.id}`
  }

  return {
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
  }
} 