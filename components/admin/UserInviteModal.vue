<template>
    <v-dialog :model-value="isOpen" @update:model-value="$emit('update:is-open', $event)" max-width="500px">
      <v-card class="bg-white rounded-lg">
        <v-card-title class="px-6 py-4 bg-gray-50 rounded-t-lg">
          <span class="text-lg font-semibold text-gray-900">
            Enviar Invitación
          </span>
        </v-card-title>
  
        <v-card-text class="px-6 py-4">
          <p class="text-gray-600 mb-4">
            ¿Estás seguro de querer enviar un correo de invitación a <strong>{{ user?.email }}</strong>?
          </p>
          <p class="text-sm text-gray-500">
            El usuario recibirá un correo con un enlace para acceder al portal de administración.
          </p>
        </v-card-text>
  
        <v-card-actions class="px-6 py-4 bg-gray-50 rounded-b-lg">
          <div class="flex justify-end gap-3">
            <v-btn
              variant="outlined"
              @click="$emit('update:is-open', false)"
              class="text-gray-700"
            >
              Cancelar
            </v-btn>
            <v-btn
              color="primary"
              :loading="isSending"
              @click="handleConfirm"
              class="bg-blue-600 hover:bg-blue-700"
            >
              Enviar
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
  
  const handleConfirm = async () => {
    isSending.value = true
    try {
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
            first_name: props.user.first_name,
            user_type: props.user.user_type
          }
        })
      })

      if (!response.ok) {
        throw new Error('Failed to send invitation email')
      }

      emit('confirm')
      emit('update:is-open', false)
    } catch (error) {
      console.error('Error sending invitation:', error)
      // You might want to show an error message to the user here
    } finally {
      isSending.value = false
    }
  }
  </script> 