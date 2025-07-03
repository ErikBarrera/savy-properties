<template>
    <div class="google-places-autocomplete">
      <v-text-field
        ref="searchInput"
        v-model="inputValue"
        :label="label"
        :placeholder="placeholder"
        :density="density"
        variant="outlined"
        :prepend-inner-icon="prependIcon"
        :error-messages="errorMessage"
        @update:model-value="handleInput"
        @focus="handleFocus"
        @blur="handleBlur"
      />
      
    </div>
  </template>
  
  <script setup>
  import { ref, onMounted, watch } from 'vue'
  
  const props = defineProps({
    modelValue: {
      type: String,
      default: ''
    },
    label: {
      type: String,
      default: 'Search Location'
    },
    placeholder: {
      type: String,
      default: 'Enter a location'
    },
    density: {
      type: String,
      default: 'comfortable'
    },
    prependIcon: {
      type: String,
      default: 'mdi-map-marker'
    },
    types: {
      type: Array,
      default: () => ['address']
    }
  })
  
  const emit = defineEmits(['update:modelValue', 'place-selected'])
  
  const { $places } = useNuxtApp()
  const searchInput = ref(null)
  const inputValue = ref(props.modelValue)
  const selectedPlace = ref(null)
  const errorMessage = ref('')
  const autocomplete = ref(null)
  
  // Initialize autocomplete
  const initAutocomplete = async () => {
    if (!searchInput.value) return
  
    try {
      autocomplete.value = await $places.initAutocomplete(
        searchInput.value.$el.querySelector('input'),
        {
          types: props.types
        }
      )
  
      autocomplete.value.addListener('place_changed', () => {
        const place = autocomplete.value.getPlace()
        
        if (place.geometry) {
          selectedPlace.value = {
            name: place.name,
            formatted_address: place.formatted_address,
            place_id: place.place_id,
            location: {
              lat: place.geometry.location.lat(),
              lng: place.geometry.location.lng()
            },
            address_components: place.address_components,
            types: place.types,
            vicinity: place.vicinity
          }
          
          errorMessage.value = ''
          emit('place-selected', selectedPlace.value)
        } else {
          errorMessage.value = 'Por favor, seleccione una ubicación válida del menú desplegable'
          selectedPlace.value = null
        }
      })
    } catch (error) {
      console.error('Error initializing Google Places:', error)
      errorMessage.value = 'Error initializing location search'
    }
  }
  
  // Handle input changes
  const handleInput = (value) => {
    inputValue.value = value
    emit('update:modelValue', value)
  }
  
  // Handle focus
  const handleFocus = () => {
    errorMessage.value = ''
  }
  
  // Handle blur
  const handleBlur = () => {
    // Small delay to allow click events on the autocomplete dropdown
    setTimeout(() => {
      if (!selectedPlace.value) {
        errorMessage.value = 'Please select a location from the dropdown'
      }
    }, 200)
  }
  
  // Watch for model value changes
  watch(() => props.modelValue, (newValue) => {
    if (newValue !== inputValue.value) {
      inputValue.value = newValue
    }
  }, { immediate: true })
  
  // Watch for input element changes
  watch(searchInput, () => {
    if (searchInput.value) {
      initAutocomplete()
    }
  })
  
  onMounted(() => {
    if (searchInput.value) {
      initAutocomplete()
    }
    // Set initial value
    inputValue.value = props.modelValue
  })
  </script>
  
  <style>
  .google-places-autocomplete {
    position: relative;
  }
  
  /* Style for Google Places Autocomplete dropdown */
  .pac-container {
    z-index: 9999 !important;
    position: fixed !important;
  }
  </style> 