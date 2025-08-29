<template>
    <v-dialog
      :model-value="isOpen"
      @update:model-value="$emit('update:is-open', $event)"
      max-width="800px"
    >
      <v-card class="rounded-lg">
        <v-card-title class="px-6 py-4 rounded-t-lg">
          <span class="text-lg font-semibold">{{ title || 'Subir Documento' }}</span>
        </v-card-title>
        <v-card-text class="px-6 py-4">
          <v-form ref="form" @submit.prevent="uploadDocument">
            <v-select
              v-model="selectedProperty"
              label="Propiedad"
              :items="properties"
              item-title="name"
              item-value="id"
              :rules="[v => !!v || 'Se requiere seleccionar una propiedad']"
              variant="outlined"
              density="comfortable"
              class="mb-4"
            />
            <v-file-input
              v-model="file"
              label="Seleccionar archivo"
              accept=".pdf,.doc,.docx,.xls,.xlsx"
              :rules="[v => !!v || 'Se requiere un archivo']"
              prepend-icon="mdi-paperclip"
              variant="outlined"
              density="comfortable"
              class="mb-4"
            />
            <v-text-field
              v-model="documentName"
              label="Nombre del documento"
              :rules="[v => !!v || 'Se requiere un nombre']"
              variant="outlined"
              density="comfortable"
              class="mb-4"
            />
            <v-textarea
              v-model="description"
              label="Descripción"
              variant="outlined"
              density="comfortable"
              class="mb-4"
            />
          </v-form>
        </v-card-text>
        <v-card-actions class="px-6 py-4 rounded-b-lg">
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
            @click="uploadDocument"
            :loading="isUploading"
            :disabled="!file || !documentName || !selectedProperty"
            class="bg-blue-600 hover:bg-blue-700"
          >
            Subir
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </template>
  
  <script setup>
  import { ref, onMounted, watch } from 'vue'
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
    },
    shouldUpdateProperty: {
      type: Boolean,
      default: false
    },
    property: {
      type: Object,
      default: null
    },
    appointmentType: {
      type: String,
      default: 'Activa',
      validator: (value) => ['Activa', 'Apartada'].includes(value)
    }
  })
  
  const emit = defineEmits(['update:is-open', 'save'])
  const supabase = useSupabaseClient()
  
  const file = ref(null)
  const documentName = ref('')
  const description = ref('')
  const isUploading = ref(false)
  const form = ref(null)
  const selectedProperty = ref(null)
  const properties = ref([])
  
  
  const loadProperties = async () => {
    try {
      console.log('Loading properties with status:', props.appointmentType)
      
      // If property is provided, use it directly
      if (props.property) {
        properties.value = [props.property]
        selectedProperty.value = props.property.id
        return
      }
      
      // Get the client's property interests with property details
      const query = supabase
        .from('property_interests')
        .select(`
          *,
          Property:properties!property_interests_property_fkey (
            id,
            name,
            address
          )
        `)
        .eq('client', props.client.id)
        .eq('status', props.appointmentType)

      // If it's a closing appointment, only get the first property
      if (props.appointmentType === 'Apartada') {
        console.log('Adding limit(1) and single() for Apartada status')
        query.limit(1).single()
      }

      console.log('Executing query...')
      const { data, error } = await query

      if (error) {
        console.error('Supabase query error:', error)
        throw error
      }

      console.log('Query response data:', data)
      const propertyInterests = Array.isArray(data) ? data : [data]
      console.log('Processed property interests:', propertyInterests)

      if (!propertyInterests || propertyInterests.length === 0) {
        console.error(`No ${props.appointmentType} property interests found`)
        return
      }
  
      properties.value = propertyInterests.map(pi => pi.Property)
      if (props.appointmentType === 'Apartada') {
        selectedProperty.value = propertyInterests[0].Property.id
      }
    } catch (error) {
      console.error('Error loading properties:', error)
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      })
      properties.value = []
    }
  }
  
  const close = () => {
    file.value = null
    documentName.value = ''
    description.value = ''
    selectedProperty.value = null
    emit('update:is-open', false)
  }
  
  const uploadDocument = async () => {
    if (!form.value?.validate()) return
  
    try {
      isUploading.value = true
  
      if (!file.value) {
        console.error('No file selected')
        throw new Error('No file selected')
      }
  
      // Generate a unique filename
      const fileExt = file.value.name.split('.').pop()
      const fileName = `${Math.random()}.${fileExt}`
      const filePath = `${props.client.id}/${fileName}`
  
      // Upload file to Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('clients')
        .upload(filePath, file.value)
  
      if (uploadError) {
        console.error('Upload error:', uploadError)
        throw new Error('Error uploading file')
      }
  
      // Create document record
      const { data: uploadedDocument, error: documentError } = await supabase
        .from('documents')
        .insert({
          name: documentName.value,
          description: description.value,
          link: filePath,
          property: selectedProperty.value,
          client: props.client.id
        })
        .select()
        .single()
  
      if (documentError) {
        console.error('Document error:', documentError)
        throw new Error('Error creating document record')
      }
  
      // Create a log entry for the document upload
      const { data: newLog, error: logError } = await supabase
        .from('logs')
        .insert({
          client: props.client.id,
          stage: props.stage,
          substage: props.substage,
          status: 'pending',
          document: uploadedDocument.id,
          notes: `Documento "${documentName.value}" subido para la propiedad ${properties.value.find(p => p.id === selectedProperty.value)?.name}`
        })
        .select()
        .single()
  
      if (logError) {
        console.error('Log error:', logError)
        throw new Error('Error creating log')
      }
  
      // Only update client_service's stage and substage if shouldUpdateSubstage is true
      if (props.shouldUpdateSubstage && props.clientService) {
        const { error: updateError } = await supabase
          .from('client_services')
          .update({
            stage: props.stage,
            substage: props.substage
          })
          .eq('id', props.clientService.id)
  
        if (updateError) {
          console.error('Update error:', updateError)
          throw new Error('Error updating client service')
        }
      }
  
      // Update property interest substage if shouldUpdateProperty is true
      if (props.shouldUpdateProperty) {
        const updateData = {
          substage: props.substage
        }


        // If substage is 10, also update status to Inactiva
        if (props.substage === 10) {
          updateData.status = 'Apartada'
        }


        const { error: propertyUpdateError } = await supabase
          .from('property_interests')
          .update(updateData)
          .eq('client', props.client.id)
          .eq('property', selectedProperty.value)

        if (propertyUpdateError) {
          console.error('Property interest update error:', propertyUpdateError)
          throw new Error('Error updating property interest')
        }

        // If substage is 10, update property status to Inactiva
        if (props.substage === 10) {
          const { error: propertyStatusError } = await supabase
            .from('properties')
            .update({ status: 'Inactiva' })
            .eq('id', selectedProperty.value)

          if (propertyStatusError) {
            console.error('Property status update error:', propertyStatusError)
            throw new Error('Error updating property status')
          }
        }
      }
  
      emit('save', newLog)
      close()
    } catch (error) {
      console.error('Error uploading document:', error)
      // Show error message to user
      alert('Error al subir el documento: ' + (error.message || 'Error desconocido'))
    } finally {
      isUploading.value = false
    }
  }
  
  onMounted(() => {
    loadProperties()
  })
  </script> 