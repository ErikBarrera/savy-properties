<template>
    <v-dialog
      :model-value="isOpen"
      @update:model-value="$emit('update:is-open', $event)"
      max-width="500px"
    >
      <v-card class="rounded-lg">
        <v-card-title class="px-6 py-4 bg-gray-50 rounded-t-lg">
          <span class="text-lg font-semibold">Descartar Cliente</span>
        </v-card-title>
        <v-card-text class="px-6 py-4 space-y-4">
          <v-select
            v-model="selectedDiscardSubstage"
            :items="discardSubstages"
            label="Razón de descarte"
            variant="outlined"
            required
          />
          <v-textarea
            v-model="discardReason"
            label="Motivo del descarte"
            variant="outlined"
            rows="4"
            required
          />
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
            color="error"
            @click="confirmDiscard"
            :disabled="!selectedDiscardSubstage || !discardReason"
            class="bg-red-600 hover:bg-red-700"
          >
            Descartar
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
      default: null
    }
  })
  
  const emit = defineEmits(['update:is-open', 'discard'])
  const supabase = useSupabaseClient()
  
  const selectedDiscardSubstage = ref(null)
  const discardReason = ref('')
  const discardSubstages = ref([])
  
  const loadDiscardSubstages = async () => {
    try {
      const { data: substages, error } = await supabase
        .from('substages')
        .select('*')
        .eq('stage', 5)
        .order('order_number', { ascending: true })
      
      if (error) {
        console.error('Error loading discard substages:', error)
        return
      }
      
      if (substages && Array.isArray(substages)) {
        discardSubstages.value = substages.map(s => ({
          title: s.name,
          value: s.id
        }))
      } else {
        console.error('Invalid substages data:', substages)
      }
    } catch (error) {
      console.error('Error loading discard substages:', error)
    }
  }
  
  const close = () => {
    emit('update:is-open', false)
  }
  
  const confirmDiscard = async () => {
    try {
      // Create discard log
      const { data: newLog, error: logError } = await supabase
        .from('logs')
        .insert({
          client: props.client.id,
          stage: 5,
          substage: parseInt(selectedDiscardSubstage.value),
          status: 'inactive',
          notes: discardReason.value
        })
        .select()
        .single()

      if (logError) {
        console.error('Error creating log:', logError)
        throw logError
      }
  
      // Update client_service status if clientService is provided
      if (props.clientService) {
        const { error: updateError } = await supabase
          .from('client_services')
          .update({
            stage: 5,
            substage: parseInt(selectedDiscardSubstage.value)
          })
          .eq('id', props.clientService.id)

        if (updateError) {
          console.error('Error updating client service:', updateError)
          throw updateError
        }
      }
  
      emit('discard', newLog)
      close()
    } catch (error) {
      console.error('Error discarding client:', error)
    }
  }
  
  // Reset form when modal opens
  watch(() => props.isOpen, async (newValue) => {
    if (newValue) {
      selectedDiscardSubstage.value = null
      discardReason.value = ''
      await loadDiscardSubstages()
    }
  })
  </script> 