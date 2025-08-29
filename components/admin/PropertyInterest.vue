<template>
    <v-dialog
      :model-value="isOpen"
      @update:model-value="$emit('update:is-open', $event)"
      max-width="800px"
    >
      <v-card class="rounded-lg">
        <v-card-title class="px-6 py-4 rounded-t-lg">
          <span class="text-lg font-semibold">{{ title || 'Seleccionar Propiedades' }}</span>
        </v-card-title>
        <v-card-text class="px-6 py-4">
          <!-- Filters -->
          <div class="grid grid-cols-3 gap-4 mb-4">
            <v-select
              v-model="propertyFilters.objective"
              label="Objetivo"
              :items="['Venta', 'Renta', 'Ambos']"
              variant="outlined"
              density="comfortable"
              clearable
            />
            <v-select
              v-model="propertyFilters.type"
              label="Tipo"
              :items="['Casa', 'Departamento', 'Terreno', 'Oficina', 'Local']"
              variant="outlined"
              density="comfortable"
              clearable
            />
            <v-select
              v-model="propertyFilters.priceRange"
              label="Rango de Precio"
              :items="['<$1M', '$1M-$3M', '$3M-$5M', '$5M-$10M', '>$10M']"
              variant="outlined"
              density="comfortable"
              clearable
            />
          </div>
  
          <!-- Properties List -->
          <div class="dark-table-wrapper">
            <v-data-table 
              v-model="selectedProperties"
              :headers="[
                { title: 'Nombre', key: 'name' },
                { title: 'Recámaras', key: 'bedrooms' },
                { title: 'Baños', key: 'bathrooms' },
                { title: 'M²', key: 'meters_sq' },
                { title: 'Tipo', key: 'type' },
                { title: 'Objetivo', key: 'objective' },
                { title: 'Precio', key: 'cost_public_mxn', value: (item) => formatPrice(item.cost_public_mxn) }
              ]"
              :items="filteredProperties"
              show-select
              item-value="id"
              class="elevation-0"
            />
          </div>
        </v-card-text>
        <v-card-actions class="px-6 py-4 rounded-b-lg">
          <v-spacer />
          <v-btn
            variant="text"
            @click="close"
          >
            Cancelar
          </v-btn>
          <v-btn
            color="primary"
            @click="save"
            :disabled="selectedProperties.length === 0"
            class="bg-blue-600 hover:bg-blue-700"
          >
            Guardar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </template>
  
  <script setup>
  import { ref, computed, watch } from 'vue'
  import { useSupabaseClient } from '#imports'
  
  const props = defineProps({
    isOpen: {
      type: Boolean,
      required: true
    },
    client: {
      type: Object,
      required: true
    },
    clientService: {
      type: Object,
      default: null
    },
    title: {
      type: String,
      default: ''
    },
    stage: {
      type: Number,
      required: true
    },
    substage: {
      type: Number,
      required: true
    },
    shouldUpdateSubstage: {
      type: Boolean,
      default: false
    }
  })
  
  const emit = defineEmits(['update:is-open', 'save'])
  
  const properties = ref([])
  const selectedProperties = ref([])
  const propertyFilters = ref({
    objective: '',
    type: '',
    priceRange: ''
  })
  
  // Add new ref for form results
  const formResults = ref({})
  const supabase = useSupabaseClient()
  console.log('Substage', props.substage)
  
  // Add function to load form results
  const loadFormResults = async () => {
    try {
      // Get form and its questions based on the substage
      const { data: formData, error: formError } = await supabase
        .from('forms')
        .select('*')
        .eq('id', 1)
        .single()

        console.log('Form Data', formData)
  
      if (formError || !formData || !formData) {
        console.error('Failed to fetch form for substage')
        return
      }
  
      // Get questions for this form
      const { data: questionsData, error: questionsError } = await supabase
        .from('questions')
        .select('*')
        .eq('form', formData.id)

        console.log('Questions Data', questionsData)
  
      if (questionsError || !questionsData) {
        console.error('Failed to fetch questions for form:', formData.id)
        return
      }
  
      // Get form results for this client and form
      const { data: resultsData, error: resultsError } = await supabase
        .from('form_results')
        .select('*')
        .eq('client', props.client.id)
        .eq('form', formData.id)
  
      if (resultsError) {
        console.error('Error fetching form results:', resultsError)
        return
      }
  
      // Process results into a lookup map { questionId: answer }
      const currentFormResults = (resultsData || []).reduce((acc, result) => {
        if (result.question) {
          acc[result.question] = result.answer
        }
        return acc
      }, {})
  
      // Initialize filters based on form answers
      questionsData.forEach(q => {
        if (q.name === 'Objetivo Inversión') {
          try {
            const answer = JSON.parse(currentFormResults[q.id] || '[]')
            propertyFilters.value.objective = answer[0] || ''
          } catch (e) {
            propertyFilters.value.objective = currentFormResults[q.id] || ''
          }
        } else if (q.name === 'Tipo Propiedad') {
          try {
            const answer = JSON.parse(currentFormResults[q.id] || '[]')
            propertyFilters.value.type = answer[0] || ''
          } catch (e) {
            propertyFilters.value.type = currentFormResults[q.id] || ''
          }
        } else if (q.name === 'Rango Inversión') {
          try {
            const answer = JSON.parse(currentFormResults[q.id] || '[]')
            propertyFilters.value.priceRange = answer[0] || ''
          } catch (e) {
            propertyFilters.value.priceRange = currentFormResults[q.id] || ''
          }
        }
      })
    } catch (error) {
      console.error('Error loading form results:', error)
    }
  }
  
  const filteredProperties = computed(() => {
    return properties.value.filter(property => {
      let matchesObjective = true
      if (propertyFilters.value.objective) {
        if (propertyFilters.value.objective === 'Ambos') {
          matchesObjective = property.objective === 'Venta' || property.objective === 'Renta'
        } else {
          matchesObjective = property.objective === propertyFilters.value.objective
        }
      }
      const matchesType = !propertyFilters.value.type || property.type === propertyFilters.value.type
      const matchesPriceRange = !propertyFilters.value.priceRange || checkPriceRange(property.cost_public_mxn, propertyFilters.value.priceRange)
      return matchesObjective && matchesType && matchesPriceRange
    })
  })
  
  // Helper function to check if a price falls within a range
  const checkPriceRange = (price, range) => {
    if (!price) return false
    const priceInMillions = price / 1000000
    switch (range) {
      case '<$1M':
        return priceInMillions < 1
      case '$1M-$3M':
        return priceInMillions >= 1 && priceInMillions < 3
      case '$3M-$5M':
        return priceInMillions >= 3 && priceInMillions < 5
      case '$5M-$10M':
        return priceInMillions >= 5 && priceInMillions < 10
      case '>$10M':
        return priceInMillions >= 10
      default:
        return true
    }
  }
  
  // Add price formatting function
  const formatPrice = (price) => {
    if (!price) return ''
    return new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(price)
  }
  
  const loadExistingInterests = async () => {
    try {
      const { data: interests, error } = await supabase
        .from('property_interests')
        .select('property(*)')
        .eq('client', props.client.id)
        .eq('status', 'Activa')
  
      if (error) throw error
      // Set the selected properties to the existing interests
      selectedProperties.value = interests.map(interest => interest.property)
    } catch (error) {
      console.error('Error loading existing property interests:', error)
      selectedProperties.value = [] // Reset to empty array if there's an error
    }
  }
  
  const loadProperties = async () => {
    try {
      // First load all available properties
      const { data: propertiesData, error: propertiesError } = await supabase
        .from('properties')
        .select('*')
        .eq('status', 'Activa')
  
      if (propertiesError) throw propertiesError
      properties.value = propertiesData
  
      // Then load existing interests for this specific client
      await loadExistingInterests()
      // Load form results to initialize filters
      await loadFormResults()
    } catch (error) {
      console.error('Error loading properties:', error)
      properties.value = []
      selectedProperties.value = []
    }
  }
  
  const close = () => {
    emit('update:is-open', false)
  }
  
  const save = async () => {
    try {
      // Validate required fields
      if (!props.client?.id) {
        console.error('Missing required fields:', {
          clientId: props.client?.id
        })
        return
      }
  
      // Create property interests for each selected property
      for (const propertyId of selectedProperties.value) {
        const { error: interestError } = await supabase
          .from('property_interests')
          .insert({
            property: propertyId,
            client: props.client.id,
            status: 'Activa'
          })
  
        if (interestError) throw interestError
      }
  
      // Create a log entry for the property interests
      const { data: newLog, error: logError } = await supabase
        .from('logs')
        .insert({
          client: props.client.id,
          stage: props.stage,
          substage: props.substage,
          status: 'pending',
          notes: `Cliente interesado en ${selectedProperties.value.length} propiedades: ${properties.value
            .filter(p => selectedProperties.value.includes(p.id))
            .map(p => p.name)
            .join(', ')}`
        })
        .select()
        .single()
  
      if (logError) throw logError
  
      // Only update client_service's stage and substage if shouldUpdateSubstage is true
      if (props.shouldUpdateSubstage && props.clientService) {
        const { error: updateError } = await supabase
          .from('client_services')
          .update({
            stage: props.stage,
            substage: props.substage
          })
          .eq('id', props.clientService.id)
  
        if (updateError) throw updateError
      }
  
      emit('save', newLog)
      close()
    } catch (error) {
      console.error('Error saving property interests:', error)
    }
  }
  
  // Load properties when modal opens
  watch(() => props.isOpen, async (newValue) => {
    if (newValue) {
      selectedProperties.value = []
      propertyFilters.value = { 
        objective: '', 
        type: '', 
        priceRange: '' 
      }
      await loadProperties()
    }
  }, { immediate: true })
  
  // Add watch to track substage changes
  watch(() => props.substage, (newValue) => {
    console.log('PropertyInterest received new substage value:', newValue)
  }, { immediate: true })
  </script>
  
  <style>
  .v-data-table {
    background: transparent !important;
  }
  
  .v-data-table th {
    background: #f8fafc !important;
    color: #64748b !important;
    font-weight: 600 !important;
    text-transform: none !important;
    letter-spacing: 0 !important;
  }
  
  .dark .dark-table-wrapper .v-data-table {
    background-color: #232b38 !important;
  }
  
  .dark .dark-table-wrapper .v-data-table th {
    background-color: #181f2a !important;
    color: #e5e7eb !important;
  }
  
  .dark .dark-table-wrapper .v-data-table td {
    color: #e5e7eb !important;
  }
  
  .v-data-table tr {
    background: #fff !important;
  }
  
  .dark .dark-table-wrapper .v-data-table tr {
    background: #232b38 !important;
  }
  </style> 