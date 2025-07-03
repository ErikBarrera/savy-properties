<template>
    <v-dialog :model-value="isOpen" @update:model-value="$emit('update:is-open', $event)" max-width="500px">
      <v-card>
        <v-card-title class="px-6 py-4 rounded-t-lg">
          <span class="text-lg font-semibold">
            Enviar Invitación
          </span>
        </v-card-title>
  
        <v-card-text class="px-6 py-4">
          <p class="mb-4">
            ¿Estás seguro de querer enviar un correo de invitación a <strong>{{ user?.email }}</strong>?
          </p>
          <p class="text-sm">
            El usuario recibirá un correo con un enlace para acceder al portal de administración.
          </p>
          
          <!-- Error/Success Messages -->
          <div v-if="message" :class="[
            'mt-4 p-3 rounded-lg text-sm',
            message.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          ]">
            {{ message.text }}
          </div>
        </v-card-text>
  
        <v-card-actions class="px-6 py-4 rounded-b-lg">
          <div class="flex justify-end gap-3">
            <v-btn
              variant="outlined"
              @click="handleCancel"
              class="text-gray-700"
              :disabled="isSending"
            >
              Cancelar
            </v-btn>
            <v-btn
              color="primary"
              :loading="isSending"
              @click="handleConfirm"
              class="bg-blue-600 hover:bg-blue-700"
              :disabled="isSending"
            >
              {{ isSending ? 'Enviando...' : 'Enviar' }}
            </v-btn>
          </div>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </template>
  
  <script setup>
  import { ref } from 'vue'
  
  const props = defineProps({
    isOpen: {
      type: Boolean,
      required: true
    },
    user: {
      type: Object,
      required: true
    }
  })
  
  const emit = defineEmits(['update:is-open', 'confirm'])
  const supabase = useSupabaseClient()
  const isSending = ref(false)
  const message = ref(null)
  
  const clearMessage = () => {
    message.value = null
  }
  
  const handleConfirm = async () => {
    if (!props.user?.email) {
      message.value = {
        type: 'error',
        text: 'No se pudo obtener el correo del usuario'
      }
      return
    }
  
    isSending.value = true
    clearMessage()
  
    try {
      console.log('Sending invitation to:', props.user.email)
      
      // Send invitation email using the emails API endpoint
      const response = await fetch('/api/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: props.user.email,
          type: 'user_invite',
          variables: {
            first_name: props.user.first_name || '',
            user_type: props.user.user_type || 'Usuario',
            login_url: `${window.location.origin}/admin/login`
          }
        })
      })
  
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.statusMessage || `HTTP ${response.status}: ${response.statusText}`)
      }
  
      const result = await response.json()
      console.log('Email sent successfully:', result)
  
      message.value = {
        type: 'success',
        text: 'Invitación enviada exitosamente'
      }
  
      // Close modal after a short delay to show success message
      setTimeout(() => {
        emit('confirm')
        emit('update:is-open', false)
      }, 1500)
  
    } catch (error) {
      console.error('Error sending invitation:', error)
      message.value = {
        type: 'error',
        text: `Error al enviar la invitación: ${error.message}`
      }
    } finally {
      isSending.value = false
    }
  }
  
  const handleCancel = () => {
    clearMessage()
    emit('update:is-open', false)
  }
  </script> 