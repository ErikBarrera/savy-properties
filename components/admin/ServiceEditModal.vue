<template>
    <v-dialog
      :model-value="isOpen"
      @update:model-value="$emit('update:is-open', $event)"
      max-width="800px"
    >
      <v-card>
        <v-card-title class="text-h5 font-weight-bold">
          {{ serviceData.id ? 'Editar Servicio' : 'Nuevo Servicio' }}
        </v-card-title>
  
        <v-card-text>
          <v-container>
            <v-row>
              <v-col cols="12">
                <v-text-field
                  v-model="serviceData.name"
                  label="Nombre"
                  placeholder="Nombre Servicio"
                  required
                  variant="outlined"
                  density="comfortable"
                />
              </v-col>
            </v-row>
  
            <v-row>
              <v-col cols="12">
                <v-textarea
                  v-model="serviceData.description"
                  label="Descripción"
                  placeholder="Descripción Servicio"
                  rows="3"
                  auto-grow
                  variant="outlined"
                  density="comfortable"
                />
              </v-col>
            </v-row>
  
            <v-row>
              <v-col cols="6">
                <v-text-field
                  v-model="serviceData.cost_mxn"
                  label="Costo (MXN)"
                  placeholder="0.00"
                  type="number"
                  prefix="$"
                  step="0.01"
                  variant="outlined"
                  density="comfortable"
                />
              </v-col>
  
              <v-col cols="6">
                <v-text-field
                  v-model="serviceData.cost_usd"
                  label="Costo (USD)"
                  placeholder="0.00"
                  type="number"
                  prefix="$"
                  step="0.01"
                  variant="outlined"
                  density="comfortable"
                />
              </v-col>
            </v-row>
  
            <v-row>
              <v-col cols="12">
                <v-select
                  v-model="serviceData.type"
                  :items="serviceTypes"
                  label="Tipo Servicio"
                  placeholder="Seleccionar tipo de servicio"
                  variant="outlined"
                  density="comfortable"
                  item-title="title"
                  item-value="value"
                />
              </v-col>
            </v-row>
          </v-container>
        </v-card-text>
  
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            color="grey"
            variant="text"
            @click="closeModal"
          >
            Cancelar
          </v-btn>
          <v-btn
            color="primary"
            @click="saveChanges"
          >
            Guardar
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
    service: {
      type: Object,
      required: true,
      default: () => ({})
    }
  })
  
  const emit = defineEmits(['update:is-open', 'close', 'save'])
  const supabase = useSupabaseClient()
  
  const serviceData = ref({
    name: '',
    description: '',
    cost_mxn: null,
    cost_usd: null,
    type: null
  })
  
  const serviceTypes = [
    { value: 'Legal', title: 'Legal' },
    { value: 'Inversion', title: 'Inversión' },
    { value: 'Ambos', title: 'Ambos' },
    { value: 'Otros', title: 'Otros' }
  ]
  
  // Watch for changes in the service prop and update serviceData
  watch(() => props.service, (newService) => {
    console.log('Service prop changed:', newService)
    if (newService && typeof newService === 'object') {
      serviceData.value = {
        ...newService,
        type: newService.type || null
      }
    }
  }, { immediate: true })
  
  const saveChanges = async () => {
    try {
      console.log('Saving service data:', serviceData.value)
      const { id, actions, ...serviceToSave } = serviceData.value

      if (id) {
        // Update existing service
        const { error } = await supabase
          .from('services')
          .update(serviceToSave)
          .eq('id', id)

        if (error) throw error
      } else {
        // Create new service
        const { error } = await supabase
          .from('services')
          .insert([serviceToSave])

        if (error) throw error
      }

      emit('save')
      closeModal()
    } catch (error) {
      console.error('Error saving service:', error)
    }
  }
  
  const closeModal = () => {
    emit('update:is-open', false)
    emit('close')
  }
  </script> 