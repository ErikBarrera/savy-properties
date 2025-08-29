<template>
    <v-dialog
      :model-value="isOpen"
      @update:model-value="$emit('update:is-open', $event)"
      max-width="800px"
    >
      <v-card class="rounded-lg">
        <v-card-title class="px-6 py-4 rounded-t-lg">
          <span class="text-lg font-semibold">Agendar Visitas</span>
        </v-card-title>
        <v-card-text class="px-6 py-4">
          <div v-if="isLoading" class="text-center py-4">
            Cargando propiedades...
          </div>
          <div v-else-if="!hasCalendarAccess" class="text-center py-4">
            <p class="mb-4">Se requiere acceso a Google Calendar para agendar visitas</p>
            <v-btn color="primary" @click="signInWithGoogle" class="bg-blue-600 hover:bg-blue-700">
              Conectar con Google Calendar
            </v-btn>
          </div>
          <div v-else-if="!propertyInterests.length" class="text-center py-4">
            No se encontraron propiedades de interés para este cliente.
          </div>
          <div v-else class="space-y-6">
            <div v-for="(interest, index) in propertyInterests" :key="interest.id" class="border rounded-lg p-4">
              <div class="flex justify-between items-start mb-4">
                <div>
                  <h3 class="font-medium">{{ interest.Property.name }}</h3>
                  <p class="text-sm">{{ interest.Property.address }}</p>
                </div>
                <v-btn
                  v-if="appointments[index]"
                  color="error"
                  variant="text"
                  size="small"
                  @click="removeAppointment(index)"
                >
                  Eliminar
                </v-btn>
              </div>
              
              <div v-if="!appointments[index]" class="space-y-4">
                <v-text-field
                  v-model="newAppointments[index].date"
                  type="date"
                  label="Fecha"
                  variant="outlined"
                  density="comfortable"
                  :min="minDate"
                  required
                />
                
                <v-text-field
                  v-model="newAppointments[index].time"
                  type="time"
                  label="Hora"
                  variant="outlined"
                  density="comfortable"
                  required
                />
                
                <v-textarea
                  v-model="newAppointments[index].notes"
                  label="Notas"
                  variant="outlined"
                  rows="2"
                  density="comfortable"
                />
                
                <v-btn
                  color="primary"
                  @click="addAppointment(index)"
                  :disabled="!isValidAppointment(index)"
                  class="w-full"
                >
                  Agendar
                </v-btn>
              </div>
              
              <div v-else class="space-y-2">
                <p class="text-sm text-gray-600">
                  <span class="font-medium">Fecha:</span> {{ formatDate(appointments[index].date) }}
                </p>
                <p class="text-sm text-gray-600">
                  <span class="font-medium">Hora:</span> {{ formatTime(appointments[index].time) }}
                </p>
                <p v-if="appointments[index].notes" class="text-sm text-gray-600">
                  <span class="font-medium">Notas:</span> {{ appointments[index].notes }}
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
            Cancelar
          </v-btn>
          <v-btn
            color="primary"
            @click="saveAppointments"
            :disabled="!hasAppointments"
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
  import { ref, computed, watch } from 'vue'
  import { useSupabaseClient } from '#imports'
  import { createGoogleCalendarEvent, checkCalendarAccess, refreshGoogleToken } from '~/server/utils/googleCalendar'
  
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
    appointmentType: {
      type: String,
      default: 'Activa',
      validator: (value) => ['Activa', 'Apartada'].includes(value)
    }
  })
  
  const emit = defineEmits(['update:is-open', 'close', 'refresh'])
  const supabase = useSupabaseClient()
  
  const isLoading = ref(true)
  const isSaving = ref(false)
  const propertyInterests = ref([])
  const appointments = ref([])
  const newAppointments = ref([])
  const hasCalendarAccess = ref(false)
  
  // Get current user for calendar events
  const { data: { session } } = await supabase.auth.getSession()
  const currentUser = computed(() => session?.user || null)
  
  // Check calendar access when component mounts
  const checkAccess = async () => {
    try {
      console.log('Checking calendar access...')
      const { data: { session } } = await supabase.auth.getSession()
      console.log('Current session:', session ? 'Session exists' : 'No session')
      
      if (!session?.provider_token) {
        console.log('No provider token found in session')
        hasCalendarAccess.value = false
        return
      }
      
      console.log('Checking calendar access with provider token...')
      const hasAccess = await checkCalendarAccess(session.provider_token)
      console.log('Calendar access check result:', hasAccess)
      hasCalendarAccess.value = hasAccess
    } catch (error) {
      console.error('Error checking calendar access:', error)
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        details: error.details
      })
      hasCalendarAccess.value = false
    }
  }
  
  // Minimum date is today
  const minDate = computed(() => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  })
  
  const hasAppointments = computed(() => {
    return appointments.value.some(appointment => appointment !== null)
  })
  
  const loadPropertyInterests = async () => {
    isLoading.value = true
    try {
      console.log('Loading property interests with status:', props.appointmentType)
      console.log('Client ID:', props.client.id)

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
      propertyInterests.value = Array.isArray(data) ? data : [data]
      console.log('Processed property interests:', propertyInterests.value)

      // Initialize appointments and newAppointments arrays
      appointments.value = new Array(propertyInterests.value.length).fill(null)
      newAppointments.value = new Array(propertyInterests.value.length).fill({
        date: '',
        time: '',
        notes: ''
      })
      console.log('Initialized appointments arrays:', {
        appointments: appointments.value,
        newAppointments: newAppointments.value
      })
    } catch (error) {
      console.error('Error loading property interests:', error)
      console.error('Error details:', {
        message: error.message,
        code: error.code,
        details: error.details,
        hint: error.hint
      })
      propertyInterests.value = []
    } finally {
      isLoading.value = false
    }
  }
  
  const isValidAppointment = (index) => {
    const appointment = newAppointments.value[index]
    return appointment.date && appointment.time
  }
  
  const addAppointment = (index) => {
    appointments.value[index] = { ...newAppointments.value[index] }
    newAppointments.value[index] = {
      date: '',
      time: '',
      notes: ''
    }
  }
  
  const removeAppointment = (index) => {
    appointments.value[index] = null
  }
  
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-MX', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }
  
  const formatTime = (timeString) => {
    const [hours, minutes] = timeString.split(':')
    return new Date(2000, 0, 1, hours, minutes).toLocaleTimeString('es-MX', {
      hour: '2-digit',
      minute: '2-digit'
    })
  }
  
  // Add sign in with Google function
  const signInWithGoogle = async () => {
    try {
      console.log('Starting Google sign in process...')
      const { data, error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          scopes: [
            'https://www.googleapis.com/auth/calendar',
            'https://www.googleapis.com/auth/calendar.events',
            'https://www.googleapis.com/auth/calendar.events.readonly',
            'https://www.googleapis.com/auth/calendar.readonly'
          ].join(' '),
          queryParams: {
            access_type: 'offline',
            prompt: 'consent'
          }
        }
      })
      
      console.log('Sign in response:', { data, error })
      
      if (error) {
        console.error('Google sign in error:', error)
        throw error
      }

      console.log('Checking access after sign in...')
      await checkAccess()
    } catch (err) {
      console.error('Error signing in with Google:', err)
      console.error('Error details:', {
        message: err.message,
        code: err.code,
        details: err.details
      })
    }
  }
  
  // Update saveAppointments to handle authentication
  const saveAppointments = async () => {
    isSaving.value = true
    try {
      if (!hasCalendarAccess.value) {
        throw new Error('Please sign in with Google to access calendar')
      }

      // Get the current session
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.provider_token) {
        throw new Error('Please sign in with Google again to access calendar')
      }

      for (let i = 0; i < appointments.value.length; i++) {
        if (appointments.value[i]) {
          const appointment = appointments.value[i]
          const propertyInterest = propertyInterests.value[i]

          const eventDetails = {
            summary: props.appointmentType === 'Apartada' 
              ? `Cita de Cierre - ${propertyInterest.Property.name}`
              : `Visita a ${propertyInterest.Property.name}`,
            description: `Cliente: ${props.client.company}\nDirección: ${propertyInterest.Property.address}\nNotas: ${appointment.notes || 'Sin notas'}`,
            start: {
              dateTime: new Date(`${appointment.date}T${appointment.time}`).toISOString(),
              timeZone: 'America/Mexico_City',
            },
            end: {
              dateTime: new Date(new Date(`${appointment.date}T${appointment.time}`).getTime() + 60 * 60 * 1000).toISOString(),
              timeZone: 'America/Mexico_City',
            },
            attendees: [
              { email: props.client.email || '', responseStatus: 'accepted' },
              { email: currentUser.value?.email || '', responseStatus: 'accepted' }
            ].filter(attendee => attendee.email),
            sendUpdates: 'all'
          }

          // Use the provider token from the session
          const calendarResponse = await createGoogleCalendarEvent(eventDetails, session.provider_token)

          // Create appointment in database with the calendar link
          const { error: appointmentError } = await supabase
            .from('appointments')
            .insert({
              client: props.client.id,
              property: propertyInterest.Property.id,
              date: new Date(`${appointment.date}T${appointment.time}`),
              status: 'Pendiente',
              notes: appointment.notes,
              link: calendarResponse.htmlLink,
              calendar_id: calendarResponse.organizer.email,
              event_id: calendarResponse.id
          })

          if (appointmentError) throw appointmentError
          
          // Create a log entry for the appointment
          const { error: logError } = await supabase
            .from('logs')
            .insert({
              client: props.client.id,
              property: propertyInterest.Property.id,
              stage: props.stage,
              substage: props.substage,
              status: 'pending',
              notes: props.appointmentType === 'Apartada'
                ? `Cita de cierre agendada para ${propertyInterest.Property.name} el ${formatDate(appointment.date)} a las ${formatTime(appointment.time)}. ${appointment.notes ? `Notas: ${appointment.notes}` : ''}`
                : `Visita agendada para ${propertyInterest.Property.name} el ${formatDate(appointment.date)} a las ${formatTime(appointment.time)}. ${appointment.notes ? `Notas: ${appointment.notes}` : ''}`
          })

          if (logError) throw logError
        }
      }
      
      // Only update client_service's stage and substage if shouldUpdateSubstage is true
      if (props.shouldUpdateSubstage && props.clientService) {
        const { error: clientServiceError } = await supabase
          .from('client_services')
          .update({
            stage: props.stage,
            substage: props.substage
        })
          .eq('id', props.clientService.id)

        if (clientServiceError) throw clientServiceError
      }
      
      emit('refresh')
      close()
    } catch (error) {
      console.error('Error saving appointments:', error)
      // You might want to show an error message to the user here
    } finally {
      isSaving.value = false
    }
  }
  
  const close = () => {
    emit('update:is-open', false)
    emit('close')
  }
  
  // Load property interests and check calendar access when modal opens
  watch(() => props.isOpen, async (newValue) => {
    if (newValue) {
      await Promise.all([
        loadPropertyInterests(),
        checkAccess()
      ])
    }
  }, { immediate: true })
  </script> 