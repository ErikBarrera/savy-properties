<template>
    <v-dialog
      :model-value="isOpen"
      @update:model-value="handleDialogUpdate"
      @click:outside="handleClose"
      max-width="800px"
    >
      <v-card>
        <v-card-title class="text-h5 font-weight-bold d-flex align-center">
          {{ propertyData.id ? 'Editar Propiedad' : 'Nueva Propiedad' }}
          <v-spacer />
          <div class="page-dots">
            <button
              v-for="page in 3"
              :key="page"
              class="page-dot"
              :class="{ active: currentPage === page }"
              @click="currentPage = page"
              type="button"
            />
          </div>
        </v-card-title>
  
        <v-card-text>
          <v-container>
            <!-- Page 1 -->
            <v-window v-model="currentPage">
              <v-window-item :value="1">
                <v-row>
                  <v-col cols="12">
                    <v-text-field
                      v-model="propertyData.name"
                      label="Nombre"
                      placeholder="Nombre de la propiedad"
                      required
                      variant="outlined"
                      density="comfortable"
                    />
                  </v-col>
                </v-row>
  
                <v-row>
                  <v-col cols="4">
                    <v-select
                      v-model="propertyData.objective"
                      :items="[
                        { value: 'Venta', title: 'Venta' },
                        { value: 'Renta', title: 'Renta' },
                        { value: 'Ambos', title: 'Ambos' }
                      ]"
                      label="Objetivo"
                      placeholder="Seleccionar objetivo"
                      variant="outlined"
                      density="comfortable"
                      item-title="title"
                      item-value="value"
                      required
                    />
                  </v-col>
  
                  <v-col cols="4">
                    <v-select
                      v-model="propertyData.status"
                      :items="[
                        { value: 'Activa', title: 'Activa' },
                        { value: 'Inactiva', title: 'Inactiva' }
                      ]"
                      label="Estado"
                      placeholder="Seleccionar estado"
                      variant="outlined"
                      density="comfortable"
                      item-title="title"
                      item-value="value"
                      required
                    />
                  </v-col>
  
                  <v-col cols="4">
                    <v-select
                      v-model="propertyData.type"
                      :items="[
                        { value: 'Casa', title: 'Casa' },
                        { value: 'Departamento', title: 'Departamento' },
                        { value: 'Terreno', title: 'Terreno' },
                        { value: 'Comercial', title: 'Comercial' },
                        { value: 'Industrial', title: 'Industrial' }
                      ]"
                      label="Tipo de Propiedad"
                      placeholder="Seleccionar tipo"
                      variant="outlined"
                      density="comfortable"
                      item-title="title"
                      item-value="value"
                      required
                    />
                  </v-col>
                </v-row>
  
                <v-row>
                  <v-col cols="12">
                    <v-textarea
                      v-model="propertyData.description"
                      label="Descripción"
                      placeholder="Descripción de la propiedad"
                      required
                      variant="outlined"
                      density="comfortable"
                      rows="3"
                      auto-grow
                    />
                  </v-col>
                </v-row>
  
                <v-row>
                  <v-col cols="6">
                    <v-select
                      v-model="propertyData.owner"
                      :items="clients"
                      label="Propietario"
                      placeholder="Seleccionar propietario"
                      variant="outlined"
                      density="comfortable"
                      item-title="company"
                      item-value="id"
                      required
                    />
                  </v-col>
  
                  <v-col cols="6">
                    <v-select
                      v-model="propertyData.broker"
                      :items="users"
                      label="Agente"
                      placeholder="Seleccionar agente"
                      variant="outlined"
                      density="comfortable"
                      item-title="full_name"
                      item-value="id"
                      required
                    />
                  </v-col>
                </v-row>
  
                <v-row>
                  <v-col cols="12">
                    <v-card variant="outlined" class="pa-4" style="background-color: transparent;">
                      <div class="d-flex align-center mb-4">
                        <div class="text-h6">Costos</div>
                        <v-spacer />
                        <v-btn-toggle
                          v-model="selectedCurrency"
                          mandatory
                          density="comfortable"
                        >
                          <v-btn value="mxn">MXN</v-btn>
                          <v-btn value="usd">USD</v-btn>
                        </v-btn-toggle>
                      </div>
  
                      <v-row>
                        <v-col cols="6">
                          <v-text-field
                            v-model.number="propertyData[`cost_min_${selectedCurrency}`]"
                            :label="'Costo Mínimo ' + (selectedCurrency.toUpperCase())"
                            type="number"
                            variant="outlined"
                            density="comfortable"
                            @input="updateOtherCurrency('min')"
                          />
                        </v-col>
  
                        <v-col cols="6">
                          <v-text-field
                            v-model.number="propertyData[`cost_public_${selectedCurrency}`]"
                            :label="'Costo Publicado ' + (selectedCurrency.toUpperCase())"
                            type="number"
                            variant="outlined"
                            density="comfortable"
                            required
                            @input="updateOtherCurrency('public')"
                          />
                        </v-col>
                      </v-row>
  
                      <v-row>
                        <v-col cols="12">
                          <v-switch
                            v-model="propertyData.cost_public"
                            label="Mostrar costo al público"
                            color="primary"
                            hide-details
                          />
                        </v-col>
                      </v-row>
                    </v-card>
                  </v-col>
                </v-row>
  
                <v-row>
                  <v-col cols="12">
                    <GooglePlacesAutocomplete
                      v-model="propertyData.address"
                      label="Dirección"
                      placeholder="Buscar dirección"
                      required
                      @place-selected="handlePlaceSelected"
                    />
                  </v-col>
                </v-row>
              </v-window-item>
  
              <!-- Page 2 -->
              <v-window-item :value="2">
                <v-row>
                  <v-col cols="6">
                    <v-text-field
                      v-model.number="propertyData.bedrooms"
                      label="Recámaras"
                      type="number"
                      variant="outlined"
                      density="comfortable"
                      :min="0"
                      :step="1"
                      :rules="[
                        v => v >= 0 || 'No puede ser negativo',
                        v => Number.isInteger(v) || 'Debe ser un número entero'
                      ]"
                    />
                  </v-col>
  
                  <v-col cols="6">
                    <v-text-field
                      v-model.number="propertyData.bathrooms"
                      label="Baños"
                      type="number"
                      variant="outlined"
                      density="comfortable"
                      :min="0.5"
                      :step="0.5"
                      :rules="[
                        v => !!v || 'Se requiere al menos 0.5 baños',
                        v => v >= 0.5 || 'Debe ser al menos 0.5',
                        v => (v * 2) % 1 === 0 || 'Debe ser múltiplo de 0.5'
                      ]"
                    />
                  </v-col>
                </v-row>
  
                <v-row>
                  <v-col cols="6">
                    <v-text-field
                      v-model.number="propertyData.parking"
                      label="Estacionamientos sin techo"
                      type="number"
                      variant="outlined"
                      density="comfortable"
                      :min="0"
                      :step="1"
                      :rules="[
                        v => v >= 0 || 'No puede ser negativo',
                        v => Number.isInteger(v) || 'Debe ser un número entero'
                      ]"
                    />
                  </v-col>
  
                  <v-col cols="6">
                    <v-text-field
                      v-model.number="propertyData.parking_roof"
                      label="Estacionamientos con techo"
                      type="number"
                      variant="outlined"
                      density="comfortable"
                      :min="0"
                      :step="1"
                      :rules="[
                        v => v >= 0 || 'No puede ser negativo',
                        v => Number.isInteger(v) || 'Debe ser un número entero'
                      ]"
                    />
                  </v-col>
                </v-row>
  
                <v-row>
                  <v-col cols="6">
                    <v-text-field
                      v-model.number="propertyData.meters_build"
                      label="Metros cuadrados de construcción"
                      type="number"
                      variant="outlined"
                      density="comfortable"
                      :min="0"
                      :step="0.01"
                      :rules="[
                        v => v >= 0 || 'No puede ser negativo',
                        v => v === null || v === '' || /^\d+(\.\d{1,2})?$/.test(v) || 'Máximo 2 decimales'
                      ]"
                    />
                  </v-col>
  
                  <v-col cols="6">
                    <v-text-field
                      v-if="showBuildArea"
                      v-model.number="propertyData.meters_sq"
                      label="Metros cuadrados de terreno"
                      type="number"
                      variant="outlined"
                      density="comfortable"
                      :min="0"
                      :step="0.01"
                      :rules="[
                        v => v >= 0 || 'No puede ser negativo',
                        v => v === null || v === '' || /^\d+(\.\d{1,2})?$/.test(v) || 'Máximo 2 decimales'
                      ]"
                    />
                  </v-col>
  
  
                </v-row>
  
                <v-row>
                  <v-col cols="12">
                    <v-select
                      v-if="showPetsInput"
                      v-model="propertyData.pets"
                      :items="[
                        { value: 'Permitidas', title: 'Permitidas' },
                        { value: 'No Permitidas', title: 'No Permitidas' },
                        { value: 'Negociable', title: 'Negociable' }
                      ]"
                      label="Mascotas"
                      variant="outlined"
                      density="comfortable"
                      item-title="title"
                      item-value="value"
                    />
                  </v-col>
                </v-row>
  
                <v-row>
                  <v-col cols="12">
                    <v-select
                      v-model="selectedAmenities"
                      :items="amenitiesOptions"
                      label="Amenidades"
                      variant="outlined"
                      density="comfortable"
                      multiple
                      chips
                    />
                  </v-col>
                </v-row>
  
                <v-row>
                  <v-col cols="12">
                    <v-select
                      v-model="selectedEquipment"
                      :items="equipmentOptions"
                      label="Equipamiento"
                      variant="outlined"
                      density="comfortable"
                      multiple
                      chips
                    />
                  </v-col>
                </v-row>
              </v-window-item>
  
              <!-- Page 3 -->
              <v-window-item :value="3">
                <v-row>
                  <v-col cols="12">
                    <v-card variant="outlined" class="pa-4" style="background-color: transparent;">
                      <div class="d-flex align-center mb-4">
                        <div class="text-h6">Medios</div>
                        <v-spacer />
                        <v-btn
                          color="primary"
                          prepend-icon="mdi-plus"
                          @click="openFileInput"
                        >
                          Agregar Medios
                        </v-btn>
                      </div>
  
                      <input
                        ref="fileInput"
                        type="file"
                        multiple
                        accept="image/*,video/*"
                        class="d-none"
                        @change="handleFileUpload"
                      />
  
                      <v-list v-if="mediaFiles.length > 0 || pendingUploads.length > 0" class="bg-transparent">
                        <!-- Show existing media files -->
                        <v-list-item
                          v-for="(file, index) in mediaFiles"
                          :key="file.id"
                          class="mb-2 rounded-lg"
                        >
                          <template v-slot:prepend>
                            <v-icon
                              size="small"
                              class="me-2"
                              :color="file.type.startsWith('image/') ? 'primary' : 'error'"
                            >
                              {{ file.type.startsWith('image/') ? 'mdi-image' : 'mdi-video' }}
                            </v-icon>
                          </template>
  
                          <v-list-item-title>{{ file.name }}</v-list-item-title>
                          <v-list-item-subtitle v-if="file.size">{{ formatFileSize(file.size) }}</v-list-item-subtitle>
  
                          <template v-slot:append>
                            <div class="d-flex align-center gap-2">
                              <v-btn
                                v-if="index > 0"
                                icon="mdi-arrow-up"
                                size="small"
                                variant="text"
                                @click="moveMedia(index, -1)"
                              />
                              <v-btn
                                v-if="index < mediaFiles.length - 1"
                                icon="mdi-arrow-down"
                                size="small"
                                variant="text"
                                @click="moveMedia(index, 1)"
                              />
                              <v-btn
                                icon="mdi-delete"
                                size="small"
                                variant="text"
                                color="error"
                                @click="removeMedia(file)"
                              />
                            </div>
                          </template>
                        </v-list-item>
  
                        <!-- Show pending uploads -->
                        <v-list-item
                          v-for="(file, index) in pendingUploads"
                          :key="'pending-' + index"
                          class="mb-2 bg-white rounded-lg"
                        >
                          <template v-slot:prepend>
                            <v-icon
                              size="small"
                              class="me-2"
                              :color="file.type.startsWith('image/') ? 'primary' : 'error'"
                            >
                              {{ file.type.startsWith('image/') ? 'mdi-image' : 'mdi-video' }}
                            </v-icon>
                          </template>
  
                          <v-list-item-title>{{ file.name }}</v-list-item-title>
                          <v-list-item-subtitle>{{ formatFileSize(file.size) }}</v-list-item-subtitle>
  
                          <template v-slot:append>
                            <div class="d-flex align-center gap-2">
                              <v-btn
                                v-if="index > 0"
                                icon="mdi-arrow-up"
                                size="small"
                                variant="text"
                                @click="movePendingUpload(index, -1)"
                              />
                              <v-btn
                                v-if="index < pendingUploads.length - 1"
                                icon="mdi-arrow-down"
                                size="small"
                                variant="text"
                                @click="movePendingUpload(index, 1)"
                              />
                              <v-btn
                                icon="mdi-delete"
                                size="small"
                                variant="text"
                                color="error"
                                @click="removePendingUpload(index)"
                              />
                            </div>
                          </template>
                        </v-list-item>
                      </v-list>
  
                      <div v-else class="text-center py-4 text-grey">
                        No hay medios cargados
                      </div>
                    </v-card>
                  </v-col>
                </v-row>
  
                <v-row>
                  <v-col cols="12">
                    <v-textarea
                      v-model="propertyData.notes"
                      label="Notas"
                      placeholder="Notas internas sobre la propiedad"
                      variant="outlined"
                      density="comfortable"
                      rows="4"
                      auto-grow
                    />
                  </v-col>
                </v-row>
              </v-window-item>
            </v-window>
          </v-container>
        </v-card-text>
  
        <v-card-actions>
          <v-btn
            v-if="currentPage > 1"
            color="grey"
            variant="text"
            @click="currentPage--"
          >
            Anterior
          </v-btn>
          <v-spacer></v-spacer>
          <v-btn
            color="grey"
            variant="text"
            @click="closeModal"
          >
            Cancelar
          </v-btn>
          <v-btn
            v-if="currentPage < 3"
            color="primary"
            @click="currentPage++"
          >
            Siguiente
          </v-btn>
          <v-btn
            v-else
            color="primary"
            @click="handleSave"
          >
            Guardar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </template>
  
  <script setup>
  import { ref, watch, computed } from 'vue'
  import GooglePlacesAutocomplete from '.././GooglePlacesAutocomplete.vue'
  import { useSupabaseClient } from '#imports'
  
  const props = defineProps({
    isOpen: {
      type: Boolean,
      required: true
    },
    property: {
      type: Object,
      required: true,
      default: () => ({})
    },
    clients: {
      type: Array,
      required: true,
      default: () => []
    },
    users: {
      type: Array,
      required: true,
      default: () => []
    },
    currentUser: {
      type: Object,
      required: false,
      default: null
    }
  })
  
  const emit = defineEmits(['update:is-open', 'close', 'save'])
  
  const currentPage = ref(1)
  const selectedCurrency = ref('mxn')
  const selectedUnit = ref('meters')
  const searchQuery = ref('')
  
  const amenitiesOptions = ['Alberca', 'Balcón', 'Patio']
  const equipmentOptions = ['Horno', 'Estufa', 'Aire Acondicionado']
  
  const propertyData = ref({
    id: props.property?.id || null,
    name: props.property?.name || '',
    type: props.property?.type || '',
    objective: props.property?.objective || '',
    status: props.property?.status || 'Activa',
    description: props.property?.description || '',
    owner: null,
    broker: null,
    cost_min_mxn: null,
    cost_public_mxn: null,
    cost_min_usd: null,
    cost_public_usd: null,
    cost_public: false,
    address: '',
    street: '',
    neighborhood: '',
    city: '',
    state: '',
    country: '',
    postal_code: '',
    latitude: null,
    longitude: null,
    bedrooms: null,
    bathrooms: null,
    meters_sq: null,
    meters_build: null,
    parking: null,
    parking_roof: null,
    pets: null,
    maps_url: ''
  })
  
  const selectedAmenities = ref([])
  const selectedEquipment = ref([])
  
  const fileInput = ref(null)
  const mediaFiles = ref([])
  const pendingUploads = ref([])
  
  const supabase = useSupabaseClient()
  
  // Add computed property for build area visibility
  const showBuildArea = computed(() => {
    return propertyData.value.type === 'Casa' || propertyData.value.type === 'Terreno'
  })
  
  // Add computed property for pets input visibility
  const showPetsInput = computed(() => {
    return propertyData.value.objective === 'rent'
  })
  
  const loadMediaFiles = async () => {
    if (props.property?.id) {
      try {
        const { data, error } = await supabase
          .from('media')
          .select('*')
          .eq('property', props.property.id)
          .order('created_at', { ascending: true })

        if (error) throw error

        // Get public URLs for each file
        mediaFiles.value = data.map(file => ({
          id: file.id,
          name: file.name,
          size: 0,
          type: file.type === 'photo' ? 'image/jpeg' : 'video/mp4',
          link: file.link,
          isExisting: true
        }))
      } catch (error) {
        console.error('Error loading media files:', error)
      }
    }
  }
  
  // Watch for changes in the property prop
  watch(() => props.property, async (newProperty) => {
    if (newProperty && typeof newProperty === 'object') {
      propertyData.value = { ...newProperty }
      selectedAmenities.value = newProperty.amenities ? JSON.parse(newProperty.amenities) : []
      selectedEquipment.value = newProperty.equipment ? JSON.parse(newProperty.equipment) : []
      selectedCurrency.value = 'mxn'
      selectedUnit.value = newProperty.meters_sq ? 'meters' : 'feet'

      // Clear existing media files first
      mediaFiles.value = []
      pendingUploads.value = []

      // Load media files
      await loadMediaFiles()
    }
  }, { immediate: true })
  
  // Set default broker to current user
  watch(() => props.currentUser, (newUser) => {
    if (newUser && !propertyData.value.broker) {
      propertyData.value.broker = newUser.id
    }
  }, { immediate: true })
  
  const updateOtherCurrency = (type) => {
    const exchangeRate = 20 // 1 USD = 20 MXN
    const value = propertyData.value[`cost_${type}_${selectedCurrency.value}`]
    
    if (value) {
      if (selectedCurrency.value === 'mxn') {
        propertyData.value[`cost_${type}_usd`] = +(value / exchangeRate).toFixed(2)
      } else {
        propertyData.value[`cost_${type}_mxn`] = +(value * exchangeRate).toFixed(2)
      }
    }
  }
  
  const updateOtherUnit = () => {
    const conversionRate = 3.28084 // 1 meter = 3.28084 feet
    const value = propertyData.value[selectedUnit.value === 'meters' ? 'meters_sq' : 'foot_sq']
    
    if (value) {
      if (selectedUnit.value === 'meters') {
        propertyData.value.foot_sq = +(value * conversionRate).toFixed(2)
      } else {
        propertyData.value.meters_sq = +(value / conversionRate).toFixed(2)
      }
    }
  }
  
  const handlePlaceSelected = (place) => {
    propertyData.value.address = place.formatted_address
    propertyData.value.latitude = place.location.lat
    propertyData.value.longitude = place.location.lng
    propertyData.value.maps_url = `https://www.google.com/maps/search/?api=1&query=${place.location.lat},${place.location.lng}`
  }
  
  const handleSave = async () => {
    try {
      // Validate required fields
      const requiredFields = [
        { field: 'name', label: 'Nombre' },
        { field: 'objective', label: 'Objetivo' },
        { field: 'status', label: 'Estado' },
        { field: 'type', label: 'Tipo de Propiedad' },
        { field: 'description', label: 'Descripción' },
        { field: 'owner', label: 'Propietario' },
        { field: 'broker', label: 'Agente' },
        { field: 'cost_public_mxn', label: 'Costo Publicado MXN' },
        { field: 'address', label: 'Dirección' }
      ]
  
      const missingFields = requiredFields.filter(({ field }) => {
        const value = propertyData.value[field]
        return value === null || value === undefined || value === ''
      })
  
      if (missingFields.length > 0) {
        const missingFieldsList = missingFields.map(({ label }) => label).join(', ')
        alert(`Por favor complete los siguientes campos requeridos: ${missingFieldsList}`)
        return
      }
  
      // Prepare property data
      const propertyToSave = {
        ...propertyData.value,
        amenities: JSON.stringify(selectedAmenities.value),
        equipment: JSON.stringify(selectedEquipment.value)
      }
  
      // Remove UI-only fields
      const { actions, ...cleanPropertyData } = propertyToSave
  
      // First save the property data
      let propertyId
      if (cleanPropertyData.id) {
        // Update existing property
        const { id, ...updateData } = cleanPropertyData
        propertyId = id
        const { error } = await supabase
          .from('properties')
          .update(updateData)
          .eq('id', id)
  
        if (error) throw error
      } else {
        // Create new property
        const { id, ...newPropertyData } = cleanPropertyData
        const { data, error } = await supabase
          .from('properties')
          .insert(newPropertyData)
          .select()
          .single()
  
        if (error) throw error
        propertyId = data.id
      }
  
      // Then handle media uploads if there are any pending files
      if (pendingUploads.value.length > 0) {
        for (const pendingFile of pendingUploads.value) {
          const formData = new FormData()
          formData.append('file', pendingFile.file)
          formData.append('propertyId', propertyId.toString())
          formData.append('type', pendingFile.file.type.startsWith('image/') ? 'photo' : 'video')
  
          try {
            // Upload to server
            const uploadResult = await $fetch('/api/media/upload', {
              method: 'POST',
              body: formData
            })
  
            mediaFiles.value.push({
              id: uploadResult.id,
              name: uploadResult.name,
              size: pendingFile.size,
              type: pendingFile.type,
              link: uploadResult.link
            })
          } catch (error) {
            console.error('Error uploading file:', error)
            alert(`Error al subir el archivo ${pendingFile.name}. Por favor intente nuevamente.`)
          }
        }
        pendingUploads.value = [] // Clear pending uploads after successful upload
      }
  
      emit('save', { ...cleanPropertyData, id: propertyId })
      closeModal()
    } catch (error) {
      console.error('Error saving property:', error)
      alert('Error al guardar la propiedad. Por favor intente nuevamente.')
    }
  }
  
  const handleDialogUpdate = (value) => {
    if (!value) {
      handleClose()
    }
  }
  
  const handleClose = () => {
    currentPage.value = 1
    // Clear media files and pending uploads
    mediaFiles.value = []
    pendingUploads.value = []
    emit('update:is-open', false)
    emit('close')
  }
  
  const closeModal = () => {
    handleClose()
  }
  
  const openFileInput = () => {
    fileInput.value.click()
  }
  
  const handleFileUpload = (event) => {
    const files = event.target.files
    if (!files.length) return
  
    for (const file of files) {
      // Store file in pendingUploads with all necessary information
      pendingUploads.value.push({
        file,
        name: file.name,
        size: file.size,
        type: file.type,
        isPending: true
      })
    }
  
    event.target.value = '' // Reset file input
  }
  
  const removeMedia = async (file) => {
    try {
      // If the file is in pendingUploads, just remove it from there
      const pendingIndex = pendingUploads.value.findIndex(f => f.name === file.name)
      if (pendingIndex !== -1) {
        pendingUploads.value.splice(pendingIndex, 1)
        return
      }

      // Delete from server
      await $fetch(`/api/media/${file.id}`, {
        method: 'DELETE'
      })
      
      // Delete from Supabase
      const { error } = await supabase
        .from('media')
        .delete()
        .eq('id', file.id)

      if (error) throw error
      
      mediaFiles.value = mediaFiles.value.filter(f => f.id !== file.id)
    } catch (error) {
      console.error('Error removing file:', error)
      alert('Error al eliminar el archivo. Por favor intente nuevamente.')
    }
  }
  
  const moveMedia = async (index, direction) => {
    const newIndex = index + direction
    if (newIndex < 0 || newIndex >= mediaFiles.value.length) return
  
    // Swap positions
    const temp = mediaFiles.value[index]
    mediaFiles.value[index] = mediaFiles.value[newIndex]
    mediaFiles.value[newIndex] = temp
  
    // Update order in database
    try {
      await $fetch(`/api/media/${temp.id}`, {
        method: 'PUT',
        body: { order: newIndex }
      })
      await $fetch(`/api/media/${mediaFiles.value[index].id}`, {
        method: 'PUT',
        body: { order: index }
      })
    } catch (error) {
      console.error('Error updating media order:', error)
    }
  }
  
  const movePendingUpload = (index, direction) => {
    const newIndex = index + direction
    if (newIndex < 0 || newIndex >= pendingUploads.value.length) return
  
    // Swap positions
    const temp = pendingUploads.value[index]
    pendingUploads.value[index] = pendingUploads.value[newIndex]
    pendingUploads.value[newIndex] = temp
  }
  
  const removePendingUpload = (index) => {
    pendingUploads.value.splice(index, 1)
  }
  
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }
  </script>
  
  <style scoped>
  /* Add your styles here */
  </style>