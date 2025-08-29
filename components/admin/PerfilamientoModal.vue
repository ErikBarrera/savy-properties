<template>
  <v-dialog
    :model-value="isOpen"
    @update:model-value="$emit('update:is-open', $event)"
    max-width="500px"
  >
    <v-card class="rounded-lg">
      <v-card-title class="px-6 py-4 bg-gray-50 rounded-t-lg">
        <span class="text-lg font-semibold">Seleccionar Servicio Legal</span>
      </v-card-title>
      <v-card-text class="px-6 py-4">
        <div class="space-y-4">
          <p class="text-gray-600">
            Selecciona el servicio legal específico que se proporcionará a este cliente:
          </p>
          <v-select
            v-model="selectedServiceId"
            :items="serviceOptions"
            item-title="name"
            item-value="id"
            variant="outlined"
            label="Servicio Legal"
            required
            :loading="loadingServices"
            :disabled="loadingServices"
          />
        </div>
      </v-card-text>
      <v-card-actions class="px-6 py-4 bg-gray-50 rounded-b-lg">
        <v-spacer />
        <v-btn
          variant="text"
          @click="close"
          class="text-gray-700"
        >
          Cancelar
        </v-btn>
        <v-btn
          color="primary"
          @click="saveServiceSelection"
          :disabled="!selectedServiceId || saving"
          :loading="saving"
          class="bg-blue-600 hover:bg-blue-700"
        >
          Seleccionar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script setup>
import { ref, watch } from 'vue'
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
    required: true
  },
  stage: {
    type: Number,
    required: true
  },
  substage: {
    type: Number,
    required: true
  }
})

const emit = defineEmits(['update:is-open', 'save', 'form-modal'])
const supabase = useSupabaseClient()

const selectedServiceId = ref(null)
const serviceOptions = ref([])
const loadingServices = ref(false)
const saving = ref(false)

const loadLegalServices = async () => {
  try {
    loadingServices.value = true
    
    // Query services with Type = 'Legal' and substage = true
    const { data: services, error } = await supabase
      .from('services')
      .select('id, name, description, form')
      .eq('type', 'Legal')
      .eq('substage', true)
      .order('name', { ascending: true })

    if (error) {
      console.error('Error fetching legal services:', error)
      return
    }

    serviceOptions.value = services || []
    console.log('Legal services loaded:', services)
  } catch (error) {
    console.error('Error loading legal services:', error)
  } finally {
    loadingServices.value = false
  }
}

const close = () => {
  emit('update:is-open', false)
}

const saveServiceSelection = async () => {
  try {
    saving.value = true

    // Validate required fields
    if (!props.clientService?.id || !selectedServiceId.value) {
      console.error('Missing required fields:', {
        clientServiceId: props.clientService?.id,
        selectedServiceId: selectedServiceId.value
      })
      return
    }

    // Update client_service with the selected service
    const { data: updatedClientService, error: updateError } = await supabase
      .from('client_services')
      .update({
        service: selectedServiceId.value
      })
      .eq('id', props.clientService.id)
      .select(`
        *,
        Service:services (
          id,
          name,
          form
        )
      `)
      .single()

    if (updateError) {
      console.error('Error updating client service:', updateError)
      throw updateError
    }

    console.log('Client service updated with selected service:', updatedClientService)

    // Create a log entry for this action
    const selectedService = serviceOptions.value.find(s => s.id === selectedServiceId.value)
    const logNotes = `Servicio legal seleccionado: ${selectedService?.name || 'Unknown'}`
    
    const { data: newLog, error: logError } = await supabase
      .from('logs')
      .insert({
        client: props.client.id,
        stage: props.stage,
        substage: props.substage,
        service: selectedServiceId.value,
        status: 'completed',
        notes: logNotes
      })
      .select()
      .single()

    if (logError) {
      console.error('Error creating log:', logError)
      throw logError
    }

    console.log('Log created successfully:', newLog)

    // Emit save event with the log
    emit('save', newLog)

    // Check if the selected service has a form and emit form-modal event
    if (selectedService?.form) {
      console.log('Service has form, triggering FormModal:', selectedService.form)
      emit('form-modal', {
        formId: selectedService.form,
        stage: props.stage,
        substage: props.substage,
        clientService: updatedClientService
      })
    }

    close()
  } catch (error) {
    console.error('Error saving service selection:', error)
  } finally {
    saving.value = false
  }
}

// Load services when modal opens and reset selection
watch(() => props.isOpen, (newValue) => {
  if (newValue) {
    selectedServiceId.value = null
    loadLegalServices()
  }
})
</script>
