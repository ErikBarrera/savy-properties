<template>
    <v-dialog
      :model-value="isOpen"
      @update:model-value="$emit('update:is-open', $event)"
      max-width="600px"
    >
      <v-card class="rounded-lg">
        <v-card-title class="px-6 py-4 rounded-t-lg">
          <span class="text-lg font-semibold">
            {{ client.id ? 'Editar Cliente' : 'Nuevo Cliente' }}
          </span>
        </v-card-title>
  
        <v-card-text class="px-6 py-4">
          <div class="grid grid-cols-2 gap-4">
            <!-- Company Name -->
            <div class="col-span-2">
              <v-text-field
                v-model="clientData.company"
                label="Empresa"
                variant="outlined"
                density="comfortable"
                :rules="[v => !!v || 'Empresa es requerida']"
                required
              />
            </div>
  
            <!-- Email -->
            <div class="col-span-1">
              <v-text-field
                v-model="clientData.email"
                label="Correo"
                variant="outlined"
                density="comfortable"
                type="email"
              />
            </div>
  
            <!-- Phone -->
            <div class="col-span-1">
              <v-text-field
                v-model="clientData.phone"
                label="Teléfono"
                variant="outlined"
                density="comfortable"
              />
            </div>
  
            <!-- Type -->
            <div class="col-span-1">
              <v-select
                v-model="clientData.type"
                label="Tipo"
                :items="['Legal', 'Inversionista', 'Ambos']"
                variant="outlined"
                density="comfortable"
              />
            </div>
  
            <!-- Profile -->
            <div class="col-span-1">
              <v-select
                v-model="clientData.profile"
                label="Perfil"
                :items="['Basico', 'Premium', 'VIP']"
                variant="outlined"
                density="comfortable"
              />
            </div>
  
            <!-- Address -->
            <div class="col-span-2">
              <GooglePlacesAutocomplete
                v-model="clientData.address"
                label="Dirección"
                placeholder="Buscar dirección"
                required
                @place-selected="handlePlaceSelected"
              />
            </div>
  
            <!-- Status -->
            <div class="col-span-2">
              <v-select
                v-model="clientData.status"
                label="Estatus"
                :items="['Activo', 'Inactivo', 'Pendiente']"
                variant="outlined"
                density="comfortable"
              />
            </div>
  
            <!-- Assigned To -->
            <div class="col-span-2">
              <v-select
                v-model="clientData.AssignedTo"
                label="Asignado a"
                :items="users"
                item-title="full_name"
                item-value="id"
                variant="outlined"
                density="comfortable"
                :loading="isLoadingUsers"
              />
            </div>
  
            <!-- Notification Preferences -->
            <div class="col-span-1">
              <v-switch
                v-model="clientData.message_wa"
                label="Mensajes WhatsApp"
                color="success"
                hide-details
                :true-value="1"
                :false-value="0"
              />
            </div>
  
            <div class="col-span-1">
              <v-switch
                v-model="clientData.message_email"
                label="Mensajes Correo"
                color="success"
                hide-details
                :true-value="1"
                :false-value="0"
              />
            </div>
          </div>
        </v-card-text>
  
        <v-card-actions class="px-6 py-4 rounded-b-lg">
          <v-spacer />
          <v-btn
            variant="text"
            @click="$emit('close')"
          >
            Cancelar
          </v-btn>
          <v-btn
            color="primary"
            @click="save"
            :loading="isSaving"
            class="bg-blue-600 hover:bg-blue-700"
          >
            Guardar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </template>
  
  <script setup>
  import { ref, watch, onMounted } from 'vue'
  import { useSupabaseClient } from '#imports'
  
  const props = defineProps({
    isOpen: {
      type: Boolean,
      required: true
    },
    client: {
      type: Object,
      required: true
    }
  })
  
  const emit = defineEmits(['update:is-open', 'close', 'save'])
  
  const clientData = ref({ ...props.client })
  const isSaving = ref(false)
  const users = ref([])
  const isLoadingUsers = ref(false)
  const supabase = useSupabaseClient()
  
  // Fetch users
  const fetchUsers = async () => {
    isLoadingUsers.value = true
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, full_name')
        .not('user_type', 'eq', 'Cliente')
        .order('full_name')

      if (error) throw error
      users.value = data || []
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      isLoadingUsers.value = false
    }
  }

  const handlePlaceSelected = (place) => {
    clientData.value.address = place.formatted_address

  }
  
  onMounted(() => {
    fetchUsers()
  })
  
  watch(() => props.client, (newClient) => {
    clientData.value = { ...newClient }
  }, { deep: true })
  
  // Helper function to create client services based on type
  const createClientServices = async (clientId, clientType) => {
    try {
      // Check existing services for this client
      const { data: existingServices, error: existingServicesError } = await supabase
        .from('client_services')
        .select('service')
        .eq('client', clientId)

      if (existingServicesError) throw existingServicesError

      // Get existing service IDs
      const existingServiceIds = existingServices.map(service => service.service)
      
      // Define service mappings - Fixed stage IDs based on actual stage types
      const serviceMappings = {
        Legal: { service: 3, stage: 7, substage: 18 }, // Immigration service -> Legal stage
        Inversionista: { service: 2, stage: 1, substage: 1 }, // Investment service -> Inversion stage
        Ambos: [
          { service: 3, stage: 7, substage: 18 }, // Immigration service -> Legal stage
          { service: 2, stage: 1, substage: 1 }  // Investment service -> Inversion stage
        ]
      }

      // Determine which services to create based on client type
      const servicesToCreate = []

      if (clientType === 'Legal') {
        // Only create immigration service if it doesn't exist
        if (!existingServiceIds.includes(3)) {
          servicesToCreate.push({
            client: clientId,
            ...serviceMappings.Legal
          })
        }
      } else if (clientType === 'Inversionista') {
        // Only create investment service if it doesn't exist
        if (!existingServiceIds.includes(2)) {
          servicesToCreate.push({
            client: clientId,
            ...serviceMappings.Inversionista
          })
        }
      } else if (clientType === 'Ambos') {
        // Create immigration service if it doesn't exist
        if (!existingServiceIds.includes(3)) {
          servicesToCreate.push({
            client: clientId,
            ...serviceMappings.Ambos[0]
          })
        }
        
        // Create investment service if it doesn't exist
        if (!existingServiceIds.includes(2)) {
          servicesToCreate.push({
            client: clientId,
            ...serviceMappings.Ambos[1]
          })
        }
      }

      // Insert only the new services
      if (servicesToCreate.length > 0) {
        const { error: servicesError } = await supabase
          .from('client_services')
          .insert(servicesToCreate)

        if (servicesError) throw servicesError
      }
    } catch (error) {
      console.error('Error creating client services:', error)
      throw error
    }
  }

  const save = async () => {
    isSaving.value = true
    try {
      // Remove id and actions, and map AssignedTo to assigned_to
      const { id, AssignedTo, actions, profiles, ...rest } = clientData.value
      const dataToSave = {
        ...rest,
        assigned_to: AssignedTo
      }
      let result
      let clientId
      
      if (id) {
        // Update existing client
        const { error } = await supabase
          .from('clients')
          .update(dataToSave)
          .eq('id', id)
        if (error) throw error
        result = { ...dataToSave, id }
        clientId = id
      } else {
        // Create new client
        const { data, error } = await supabase
          .from('clients')
          .insert([dataToSave])
          .select()
          .single()
        if (error) throw error
        result = data
        clientId = data.id
      }

      // Create client services based on type if type is specified
      if (dataToSave.type && ['Legal', 'Inversionista', 'Ambos'].includes(dataToSave.type)) {
        await createClientServices(clientId, dataToSave.type)
      }

      emit('save', result)
      emit('update:is-open', false)
    } catch (error) {
      console.error('Error saving client:', error)
    } finally {
      isSaving.value = false
    }
  }
  </script> 