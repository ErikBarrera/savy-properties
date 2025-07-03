<template>
    <div class="p-6 max-w-md mx-auto">
      <h1 class="text-2xl font-bold mb-6">Test Calendar Event</h1>
      
      <div v-if="user" class="space-y-4">
        <v-text-field
          v-model="eventSummary"
          label="Event Summary"
          variant="outlined"
          required
        />
        
        <v-textarea
          v-model="eventDescription"
          label="Event Description"
          variant="outlined"
          rows="3"
        />
  
        <div class="flex gap-4">
          <v-btn
            color="primary"
            @click="createEvent"
            :loading="isLoading"
            :disabled="!eventSummary"
          >
            Create Test Event
          </v-btn>
        </div>
  
        <div v-if="eventCreated" class="mt-4 p-4 bg-green-50 text-green-700 rounded">
          Event created successfully!
        </div>
  
        <div v-if="error" class="mt-4 p-4 bg-red-50 text-red-700 rounded">
          {{ error }}
        </div>
      </div>
  
      <div v-else class="text-center py-8">
        <p class="text-gray-600 mb-4">Please sign in to create calendar events</p>
        <v-btn color="primary" @click="signInWithGoogle">
          Sign in with Google
        </v-btn>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref } from 'vue'
  import { createGoogleCalendarEvent } from '~/server/utils/googleCalendar'
  import { useSupabaseClient, useSupabaseUser } from '#imports'
  
  const config = useRuntimeConfig()
  const supabase = useSupabaseClient()
  const user = useSupabaseUser()
  const isLoading = ref(false)
  const eventCreated = ref(false)
  const error = ref('')
  const eventSummary = ref('')
  const eventDescription = ref('')
  
  const signInWithGoogle = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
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
      if (error) throw error
    } catch (err) {
      console.error('Error signing in with Google:', err)
      error.value = 'Failed to sign in with Google'
    }
  }
  
  const createEvent = async () => {
    isLoading.value = true
    error.value = ''
    
    try {
      // Get the current session
      const { data: { session } } = await supabase.auth.getSession()
      if (!session?.provider_token) {
        // Try to refresh the session
        const { data: { session: newSession }, error: refreshError } = await supabase.auth.refreshSession()
        if (refreshError || !newSession?.provider_token) {
          throw new Error('Please sign in with Google again to access calendar')
        }
      }

      // Get tomorrow's date
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      
      // Set time to 10 AM
      const startTime = new Date(tomorrow)
      startTime.setHours(10, 0, 0, 0)
      
      // Set end time to 11 AM
      const endTime = new Date(tomorrow)
      endTime.setHours(11, 0, 0, 0)
  
      // Create the calendar event directly using the Google Calendar API
      const response = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.provider_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          summary: eventSummary.value,
          description: eventDescription.value,
          start: {
            dateTime: startTime.toISOString(),
            timeZone: 'America/Mexico_City',
          },
          end: {
            dateTime: endTime.toISOString(),
            timeZone: 'America/Mexico_City',
          },
          attendees: [],
          sendUpdates: 'all',
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(`Failed to create calendar event: ${error.error?.message || 'Unknown error'}`)
      }

      const event = await response.json()
      eventCreated.value = true
      eventSummary.value = ''
      eventDescription.value = ''
      
      setTimeout(() => {
        eventCreated.value = false
      }, 3000)
    } catch (err) {
      console.error('Error creating event:', err)
      error.value = err.message || 'Failed to create calendar event'
    } finally {
      isLoading.value = false
    }
  }
  </script> 