<template>
    <v-dialog
      :model-value="isOpen"
      @update:model-value="$emit('update:is-open', $event)"
      max-width="800px"
    >
      <v-card class="rounded-lg">
        <v-card-title class="px-6 py-4 rounded-t-lg">
          <div class="flex justify-between items-center w-full">
            <span class="text-lg font-semibold">Citas del Cliente</span>
            <v-btn
              color="primary"
              prepend-icon="mdi-plus"
              @click="openPropertyCalendar"
              class="bg-blue-600 hover:bg-blue-700"
            >
              Cita
            </v-btn>
          </div>
        </v-card-title>
  
        <v-card-text class="px-6 py-4">
          <div v-if="isLoading" class="text-center py-4">
            Cargando citas...
          </div>
          <div v-else-if="!appointments.length" class="text-center py-4 text-gray-600">
            No se encontraron citas para este cliente.
          </div>
          <div v-else class="space-y-4">
            <div
              v-for="appointment in appointments"
              :key="appointment.id"
              class="border rounded-lg p-4"
            >
              <div class="flex justify-between items-start">
                <div>
                  <h3 class="font-medium">{{ appointment.Property.name }}</h3>
                  <p class="text-sm">{{ appointment.Property.formatted_address }}</p>
                </div>
                <div class="flex gap-2">
                  <v-btn
                    v-if="isFutureAppointment(appointment.date)"
                    size="small"
                    icon="mdi-pencil"
                    variant="text"
                    class="hover:text-blue-600"
                    @click="openEditDialog(appointment)"
                  />
                  <v-btn
                    v-if="isFutureAppointment(appointment.date)"
                    size="small"
                    icon="mdi-delete"
                    variant="text"
                    class="hover:text-red-600"
                    @click="openDeleteDialog(appointment)"
                  />
                </div>
              </div>
  
              <div class="mt-4 space-y-2">
                <p class="text-sm">
                  <span class="font-medium">Fecha:</span> {{ formatDate(appointment.date) }}
                </p>
                <p class="text-sm">
                  <span class="font-medium">Hora:</span> {{ formatTime(appointment.date) }}
                </p>
                <p v-if="appointment.notes" class="text-sm">
                  <span class="font-medium">Notas:</span> {{ appointment.notes }}
                </p>
                <p class="text-sm">
                  <span class="font-medium">Estado:</span>
                  <v-chip
                    :color="getStatusColor(appointment.status)"
                    size="small"
                    class="ml-2"
                  >
                    {{ appointment.status }}
                  </v-chip>
                </p>
              </div>
            </div>
          </div>
        </v-card-text>
  
        <v-card-actions class="px-6 py-4 rounded-b-lg">
          <v-spacer />
          <v-btn
            variant="text"
            @click="close"
            class="text-gray-700"
          >
            Cerrar
          </v-btn>
        </v-card-actions>
  
        <!-- Edit Dialog -->
        <v-dialog
          v-model="isEditDialogOpen"
          max-width="500px"
        >
          <v-card class="rounded-lg">
            <v-card-title class="px-6 py-4 bg-gray-50 rounded-t-lg">
              <span class="text-lg font-semibold">Editar Cita</span>
            </v-card-title>
  
            <v-card-text class="px-6 py-4">
              <v-form ref="editForm" @submit.prevent="saveEdit">
                <v-text-field
                  v-model="editData.date"
                  type="date"
                  label="Fecha"
                  variant="outlined"
                  density="comfortable"
                  :min="minDate"
                  required
                />
                
                <v-text-field
                  v-model="editData.time"
                  type="time"
                  label="Hora"
                  variant="outlined"
                  density="comfortable"
                  required
                />
                
                <v-textarea
                  v-model="editData.notes"
                  label="Notas"
                  variant="outlined"
                  rows="2"
                  density="comfortable"
                />
              </v-form>
            </v-card-text>
  
            <v-card-actions class="px-6 py-4 bg-gray-50 rounded-b-lg">
              <v-spacer />
              <v-btn
                variant="text"
                @click="isEditDialogOpen = false"
                class="text-gray-700"
              >
                Cancelar
              </v-btn>
              <v-btn
                color="primary"
                @click="saveEdit"
                :loading="isSaving"
                class="bg-blue-600 hover:bg-blue-700"
              >
                Guardar
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
  
        <!-- Delete Dialog -->
        <v-dialog
          v-model="isDeleteDialogOpen"
          max-width="500px"
        >
          <v-card class="rounded-lg">
            <v-card-title class="px-6 py-4 bg-gray-50 rounded-t-lg">
              <span class="text-lg font-semibold">Cancelar Cita</span>
            </v-card-title>
  
            <v-card-text class="px-6 py-4">
              <p class="text-gray-700">
                ¿Estás seguro de que deseas cancelar esta cita? Esta acción no se puede deshacer.
              </p>
            </v-card-text>
  
            <v-card-actions class="px-6 py-4 bg-gray-50 rounded-b-lg">
              <v-spacer />
              <v-btn
                variant="text"
                @click="isDeleteDialogOpen = false"
                class="text-gray-700"
              >
                Cancelar
              </v-btn>
              <v-btn
                color="error"
                @click="confirmDelete"
                :loading="isDeleting"
                class="bg-red-600 hover:bg-red-700"
              >
                Cancelar Cita
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </v-card>
    </v-dialog>
  
    <!-- Property Calendar Modal -->
    <PropertyCalendar
      v-model:is-open="isPropertyCalendarOpen"
      :client="client"
      :stage="client.stage"
      :substage="client.substage"
      :should-update-substage="false"
      @close="handlePropertyCalendarClose"
      @refresh="handlePropertyCalendarRefresh"
    />
  </template>
  
  <script setup>
  import { ref, computed, watch } from 'vue'
  import { useSupabaseClient } from '#imports'
  import PropertyCalendar from './PropertyCalendar.vue'
  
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
  const isSaving = ref(false)
  const isDeleting = ref(false)
  const appointments = ref([])
  const isEditDialogOpen = ref(false)
  const isDeleteDialogOpen = ref(false)
  const selectedAppointment = ref(null)
  const editData = ref({
    date: '',
    time: '',
    notes: ''
  })
  const isPropertyCalendarOpen = ref(false)
  
  // Minimum date is today
  const minDate = computed(() => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  })
  
  const loadAppointments = async () => {
    isLoading.value = true
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          Property:properties (
            id,
            name,
            address
          )
        `)
        .eq('client', props.client.id)
        .order('date', { ascending: true })

      if (error) throw error
      appointments.value = data || []
    } catch (error) {
      console.error('Error loading appointments:', error)
      appointments.value = []
    } finally {
      isLoading.value = false
    }
  }
  
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-MX', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }
  
  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }
  
  const isFutureAppointment = (dateString) => {
    const appointmentDate = new Date(dateString)
    const now = new Date()
    return appointmentDate > now
  }
  
  const getStatusColor = (status) => {
    const colors = {
      'Pendiente': 'warning',
      'Confirmada': 'success',
      'Cancelada': 'error',
      'Completada': 'info'
    }
    return colors[status] || 'grey'
  }
  
  const openEditDialog = (appointment) => {
    selectedAppointment.value = appointment
    editData.value = {
      date: new Date(appointment.date).toISOString().split('T')[0],
      time: new Date(appointment.date).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }),
      notes: appointment.notes
    }
    isEditDialogOpen.value = true
  }
  
  const saveEdit = async () => {
    isSaving.value = true
    try {
      const dateTime = new Date(`${editData.value.date}T${editData.value.time}`)
      
      const { error } = await supabase
        .from('appointments')
        .update({
          date: dateTime,
          notes: editData.value.notes,
          status: 'Pendiente'
        })
        .eq('id', selectedAppointment.value.id)

      if (error) throw error

      isEditDialogOpen.value = false
      await loadAppointments()
      emit('refresh')
    } catch (error) {
      console.error('Error updating appointment:', error)
    } finally {
      isSaving.value = false
    }
  }
  
  const openDeleteDialog = (appointment) => {
    selectedAppointment.value = appointment
    isDeleteDialogOpen.value = true
  }
  
  const confirmDelete = async () => {
    isDeleting.value = true
    try {
      const { error } = await supabase
        .from('appointments')
        .delete()
        .eq('id', selectedAppointment.value.id)

      if (error) throw error

      isDeleteDialogOpen.value = false
      await loadAppointments()
      emit('refresh')
    } catch (error) {
      console.error('Error deleting appointment:', error)
    } finally {
      isDeleting.value = false
    }
  }
  
  const close = () => {
    emit('update:is-open', false)
    emit('close')
  }
  
  const openPropertyCalendar = () => {
    isPropertyCalendarOpen.value = true
  }
  
  const handlePropertyCalendarClose = () => {
    isPropertyCalendarOpen.value = false
  }
  
  const handlePropertyCalendarRefresh = async () => {
    await loadAppointments()
    emit('refresh')
  }
  
  // Load appointments when modal opens
  watch(() => props.isOpen, async (newValue) => {
    if (newValue) {
      await loadAppointments()
    }
  }, { immediate: true })
  </script> 