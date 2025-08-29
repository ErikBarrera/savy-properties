<template>
    <v-dialog
      :model-value="isOpen"
      @update:model-value="$emit('update:is-open', $event)"
      max-width="800px"
    >
      <v-card class="rounded-lg">
        <v-card-title class="px-6 py-4 rounded-t-lg flex items-center gap-2">
          <template v-if="showingDetails">
            <v-btn
              icon="mdi-arrow-left"
              variant="text"
              size="small"
              class="text-gray-600"
              @click="backToList"
            />
          </template>
          <span class="text-lg font-semibold">
            {{ showingDetails ? 'Detalles de Acción' : 'Acciones del Cliente' }}
          </span>
          <v-spacer />
          <div v-if="!showingDetails" class="flex gap-2">
            <v-btn
              color="primary"
              prepend-icon="mdi-plus"
              @click="openNewNote"
              class="bg-blue-600 hover:bg-blue-700"
            >
              Nota
            </v-btn>
            <v-btn
              color="primary"
              prepend-icon="mdi-arrow-up"
              @click="openNewAction"
              class="bg-blue-600 hover:bg-blue-700"
            >
              Progresar
            </v-btn>
            <v-btn
              color="error"
              prepend-icon="mdi-close"
              @click="openDiscardDialog"
              class="bg-red-600 hover:bg-red-700"
            >
              Descartar
            </v-btn>
          </div>
        </v-card-title>
  
        <v-card-text class="px-6 py-4">
          <!-- List View -->
          <div v-if="!showingDetails" class="space-y-4">
            <div v-if="isLoading" class="text-center py-4">
              Cargando acciones...
            </div>
            <div v-else-if="!logs.length" class="text-center py-4">
              No se encontraron acciones para este cliente.
            </div>
            <template v-else>
              <div
                v-for="log in logs"
                :key="log.id"
                class="p-4 cursor-pointer"
                @click="viewDetails(log)"
              >
                <div class="flex justify-between items-center">
                  <div>
                    <h3 class="font-medium">{{ log.Stage?.name || 'Sin etapa' }}</h3>
                    <p class="text-sm">
                      {{ log.Substage?.name || 'Sin subetapa' }}
                    </p>
                    <p class="text-sm ">
                      {{ new Date(log.created_at).toLocaleString() }}
                    </p>
                  </div>
                  <v-icon size="small">mdi-chevron-right</v-icon>
                </div>
              </div>
            </template>
          </div>
  
          <!-- Details View -->
          <div v-else class="space-y-6">
            <div v-if="isLoading" class="text-center py-4">
              Cargando detalles de la acción...
            </div>
            <template v-else>
              <div class="mb-4">
                <h2 class="text-xl font-semibold">{{ selectedLog?.Stage?.name }}</h2>
                <p v-if="selectedLog?.Substage?.name" class="mt-1">
                  Subetapa: {{ selectedLog.Substage.name }}
                </p>
                <p class="text-sm mt-2">
                  Fecha: {{ new Date(selectedLog?.created_at).toLocaleString() }}
                </p>
              </div>
              <div class="border-t my-4"></div>
              <div class="space-y-4">
                <div>
                  <h3 class="font-medium">Notas</h3>
                  <p class="whitespace-pre-wrap">{{ selectedLog?.notes }}</p>
                </div>
              </div>
            </template>
          </div>
        </v-card-text>
  
        <v-card-actions class="px-6 py-4 rounded-b-lg">
          <v-spacer />
          <v-btn
            variant="text"
            @click="$emit('close')"
                      >
            Cerrar
          </v-btn>
        </v-card-actions>
  
        <!-- New Note Dialog -->
        <NoteModal
          v-model:is-open="isNoteModalOpen"
          :client="client.Client || client"
          :client-service="client"
          :title="noteModalTitle"
          :stage="noteModalStage"
          :substage="noteModalSubstage"
          :should-update-substage="true"
          @save="handleNoteSaved"
        />
  
        <!-- Discard Dialog -->
        <DiscardModal
          v-model:is-open="isDiscardModalOpen"
          :client="client.Client || client"
          :client-service="client"
          @discard="handleDiscard"
        />
  
        <!-- Properties Selection Dialog -->
        <PropertyInterest
          v-model:is-open="isPropertiesDialogOpen"
          :client="client.Client || client"
          :client-service="client"
          :title="nextSubstageDetails?.name"
          :stage="nextSubstageDetails?.Stage?.id"
          :substage="nextSubstageDetails?.id"
          :should-update-substage="true"
          @save="handlePropertyInterests"
        />
  
        <!-- Form Dialog -->
        <FormModal
          v-model:is-open="isFormModalOpen"
          :client="client.Client || client"
          :client-service="client"
          :form-id="formModalData.formId"
          :stage="formModalData.stage"
          :substage="formModalData.substage"
          :should-update-substage="true"
          @save="handleFormSaved"
        />
  
        <!-- Property Calendar Dialog -->
        <PropertyCalendar
          v-model:is-open="isPropertyCalendarOpen"
          :client="client.Client || client"
          :client-service="client"
          :stage="nextSubstageDetails?.Stage?.id"
          :substage="nextSubstageDetails?.id"
          :should-update-substage="true"
          :appointment-type="nextSubstageDetails?.name === 'Propiedades de Interes' ? 'Activa' : 'Apartada'"
          @close="isPropertyCalendarOpen = false"
          @refresh="handleAppointments"
        />
  
        <!-- Document Upload Dialog -->
        <DocumentUpload
          v-model:is-open="isDocumentUploadOpen"
          :client="client.Client || client"
          :client-service="client"
          :title="nextSubstageDetails?.name"
          :stage="nextSubstageDetails?.Stage?.id"
          :substage="nextSubstageDetails?.id"
          :should-update-substage="true"
          :should-update-property="true"
          :property="nextSubstageDetails?.name === 'Apartado' ? selectedProperty : null"
          :appointment-type="nextSubstageDetails?.name === 'Propiedades de Interes' ? 'Activa' : 'Apartada'"
          @save="handleDocumentUpload"
        />

        <!-- Perfilamiento Modal -->
        <PerfilamientoModal
          v-model:is-open="isPerfilamientoModalOpen"
          :client="client.Client || client"
          :client-service="client"
          :stage="perfilamientoModalData.stage"
          :substage="perfilamientoModalData.substage"
          @save="handlePerfilamientoSaved"
          @form-modal="handlePerfilamientoFormModal"
        />
      </v-card>
    </v-dialog>
  </template>
  
  <script setup>
  import { ref, watch, computed } from 'vue'
  import PropertyInterest from '../admin/PropertyInterest.vue'
  import PropertyCalendar from '../admin/PropertyCalendar.vue'
  import NoteModal from '../admin/NoteModal.vue'
import DiscardModal from '../admin/DiscardModal.vue'
import FormModal from '../admin/FormModal.vue'
import DocumentUpload from '../admin/DocumentUpload.vue'
import PerfilamientoModal from '../admin/PerfilamientoModal.vue'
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
  
  const emit = defineEmits(['update:is-open', 'close', 'refresh'])
  const supabase = useSupabaseClient()
  
  const isLoading = ref(true)
  const logs = ref([])
  const showingDetails = ref(false)
  const selectedLog = ref(null)
  
  // Properties selection dialog
  const isPropertiesDialogOpen = ref(false)
  
  // Property calendar dialog
  const isPropertyCalendarOpen = ref(false)
  
  // Form dialog state
  const isFormModalOpen = ref(false)
  const formModalData = ref({
    formId: null,
    stage: null,
    substage: null
  })
  
  // New note dialog
  const isNoteModalOpen = ref(false)
  const noteModalTitle = ref('')
  const noteModalStage = ref(null)
  const noteModalSubstage = ref(null)
  
  // Discard dialog
  const isDiscardModalOpen = ref(false)
  
  const nextSubstageDetails = ref(null)
  
  // Document upload dialog
  const isDocumentUploadOpen = ref(false)

  // Perfilamiento modal
  const isPerfilamientoModalOpen = ref(false)
  const perfilamientoModalData = ref({
    stage: null,
    substage: null
  })
  
  const loadLogs = async () => {
    isLoading.value = true
    try {
      const { data, error } = await supabase
        .from('logs')
        .select(`
          *,
          Stage:stages (
            id,
            name
          ),
          Substage:substages (
            id,
            name
          )
        `)
        .eq('client', props.client.Client?.id || props.client.id)
        .order('created_at', { ascending: false })

      if (error) {
        console.error('Error loading logs:', error)
        throw error
      }
      console.log('Logs loaded successfully:', data)
      logs.value = data || []
    } catch (error) {
      console.error('Error loading logs:', error)
      logs.value = []
    } finally {
      isLoading.value = false
    }
  }
  
  const viewDetails = async (log) => {
    isLoading.value = true
    try {
      const { data, error } = await supabase
        .from('logs')
        .select(`
          *,
          Stage:stages (
            id,
            name
          ),
          Substage:substages (
            id,
            name
          )
        `)
        .eq('id', log.id)
        .single()

      if (error) {
        console.error('Error loading log details:', error)
        throw error
      }
      console.log('Log details loaded successfully:', data)
      selectedLog.value = data
      showingDetails.value = true
    } catch (error) {
      console.error('Error loading log details:', error)
    } finally {
      isLoading.value = false
    }
  }
  
  const backToList = () => {
    showingDetails.value = false
    selectedLog.value = null
  }
  
  const openNewAction = async () => {
    try {
      // Get the current substage from client service
      const currentSubstage = props.client.substage
      
      console.log('Client service data:', props.client)
      console.log('Current substage ID:', currentSubstage)
      
      // Get the service type to filter substages
      const serviceType = props.client.Service?.type
      
      if (!serviceType) {
        console.error('No service type found in client data')
        return
      }
  
      // First get the current substage to know its order and stage
      const { data: currentSubstageData, error: currentError } = await supabase
        .from('substages')
        .select(`
          *,
          Stage:stages (
            id,
            name,
            type
          )
        `)
        .eq('id', currentSubstage)
        .single()

      if (currentError) {
        console.error('Error getting current substage:', currentError)
        throw currentError
      }
      console.log('Current substage data:', currentSubstageData)

      if (!currentSubstageData || typeof currentSubstageData.order_number !== 'number') {
        console.error('Invalid current substage data:', currentSubstageData)
        return
      }

      // Get the next substage for the same service type
      const { data: nextSubstages, error } = await supabase
        .from('substages')
        .select(`
          *,
          Stage:stages!inner (
            id,
            name,
            type
          )
        `)
        .eq('stages.type', serviceType)
        .gt('order_number', currentSubstageData.order_number)
        .order('order_number', { ascending: true })
        .limit(1)

      if (error) {
        console.error('Error getting next substage:', error)
        throw error
      }
      
      console.log('Next substages found:', nextSubstages)
      
      if (!nextSubstages || nextSubstages.length === 0) {
        console.log('No next substage found - this might be the final substage in this stage')
        alert('This is the final step in the current stage.')
        return
      }
      
      const nextSubstage = nextSubstages[0]
      console.log('Next substage loaded successfully:', nextSubstage)
  
      if (nextSubstage.type === 'Nota') {
        noteModalTitle.value = nextSubstage.name || 'Progresar a Siguiente Etapa'
        noteModalStage.value = nextSubstage.Stage.id
        noteModalSubstage.value = nextSubstage.id
        isNoteModalOpen.value = true
      } else if (nextSubstage.type === 'Propiedades') {
        nextSubstageDetails.value = nextSubstage
        console.log('Opening PropertyInterest modal with substage:', nextSubstage.id)
        isPropertiesDialogOpen.value = true
      } else if (nextSubstage.type === 'Formulario') {
        if (!nextSubstage.form) {
          console.error('Substage is Formulario type but has no associated form ID.')
          return
        }
        formModalData.value = {
          formId: nextSubstage.form,
          stage: nextSubstage.Stage.id,
          substage: nextSubstage.id
        }
        isFormModalOpen.value = true
      } else if (nextSubstage.type === 'Cita') {
        nextSubstageDetails.value = nextSubstage
        isPropertyCalendarOpen.value = true
      } else if (nextSubstage.type === 'Documento') {
        nextSubstageDetails.value = nextSubstage
        isDocumentUploadOpen.value = true
      } else if (nextSubstage.type === 'Perfilamiento') {
        perfilamientoModalData.value = {
          stage: nextSubstage.Stage.id,
          substage: nextSubstage.id
        }
        isPerfilamientoModalOpen.value = true
      }
    } catch (error) {
      console.error('Error getting next substage:', error)
    }
  }
  
  const handlePropertyInterests = async (newLog) => {
    try {
      logs.value.unshift(newLog)
      await loadLogs() // Refresh the logs after property interests are created
      emit('refresh')
      emit('close')
    } catch (error) {
      console.error('Error handling property interests:', error)
    }
  }

  const handleAppointments = async (newLog) => {
    try {
      logs.value.unshift(newLog)
      await loadLogs() // Refresh the logs after appointments are created
      emit('refresh')
      emit('close')
    } catch (error) {
      console.error('Error handling appointments:', error)
    }
  }
  
  const openNewNote = () => {
    noteModalTitle.value = 'Nueva Nota'
    noteModalStage.value = props.client.stage || props.client.Client?.stage
    noteModalSubstage.value = props.client.substage || props.client.Client?.substage
    isNoteModalOpen.value = true
  }
  
  const handleNoteSaved = (newLog) => {
    logs.value.unshift(newLog)
    emit('refresh')
    emit('close')
  }
  
  const openDiscardDialog = () => {
    isDiscardModalOpen.value = true
  }
  
  const handleDiscard = (newLog) => {
    logs.value.unshift(newLog)
    emit('refresh')
    emit('close')
  }
  
  const handleFormSaved = (newLog) => {
    logs.value.unshift(newLog)
    emit('refresh')
    emit('close')
  }
  const openPropertyCalendar = () => {
    isPropertyCalendarOpen.value = true
  }
  
  const handleDocumentUpload = async (newLog) => {
    try {
      logs.value.unshift(newLog)
      await loadLogs() // Refresh the logs after upload
      emit('refresh')
      emit('close')
    } catch (error) {
      console.error('Error handling document upload:', error)
    }
  }

  const handlePerfilamientoSaved = (newLog) => {
    logs.value.unshift(newLog)
    emit('refresh')
    // Don't close immediately as we might open FormModal next
  }

  const handlePerfilamientoFormModal = (data) => {
    // Set up FormModal with data from PerfilamientoModal
    formModalData.value = {
      formId: data.formId,
      stage: data.stage,
      substage: data.substage
    }
    isFormModalOpen.value = true
  }
  
  watch(() => props.isOpen, async (newValue) => {
    if (newValue) {
      showingDetails.value = false
      selectedLog.value = null
      await loadLogs()
    }
  }, { immediate: true })
  </script> 