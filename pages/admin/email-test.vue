<template>
    <div class="min-h-screen bg-gray-50">
      
      <div class="pl-64">
        
        <div class="pt-[64px]">
          <div class="p-6">
            <div class="max-w-[600px] mx-auto">
              <v-card class="bg-white rounded-lg shadow-sm">
                <v-card-title class="px-6 py-4 bg-gray-50 rounded-t-lg">
                  <span class="text-lg font-semibold text-gray-900">
                    Test Email Configuration
                  </span>
                </v-card-title>
  
                <v-card-text class="px-6 py-4">
                  <v-text-field
                    v-model="testEmail"
                    label="Test Email Address"
                    variant="outlined"
                    density="comfortable"
                    placeholder="Enter recipient email"
                    class="mb-4"
                  />
  
                  <div class="flex justify-end">
                    <v-btn
                      color="primary"
                      :loading="isSending"
                      @click="sendTestEmail"
                      class="bg-blue-600 hover:bg-blue-700"
                    >
                      Send Test Email
                    </v-btn>
                  </div>
                </v-card-text>
              </v-card>
  
              <!-- Status Messages -->
              <div v-if="status" :class="[
                'mt-4 p-4 rounded-lg',
                status.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
              ]">
                {{ status.message }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref } from 'vue'
  
  const testEmail = ref('')
  const isSending = ref(false)
  const status = ref(null)
  
  const sendTestEmail = async () => {
    if (!testEmail.value) {
      status.value = {
        type: 'error',
        message: 'Please enter an email address'
      }
      return
    }
  
    isSending.value = true
    status.value = null
  
    try {
      await $fetch('/api/emails/', {
        method: 'POST',
        body: {
          email: testEmail.value,
          type: 'user_invite'
        }
      })
      
      status.value = {
        type: 'success',
        message: 'Test email sent successfully!'
      }
    } catch (error) {
      status.value = {
        type: 'error',
        message: 'Failed to send test email. Please check the console for details.'
      }
      console.error('Error sending test email:', error)
    } finally {
      isSending.value = false
    }
  }
  </script> 