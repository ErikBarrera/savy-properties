<template>
  <v-dialog
    :model-value="isOpen"
    @update:model-value="$emit('update:is-open', $event)"
    max-width="500px"
  >
    <v-card class="rounded-lg">
      <v-card-title class="px-6 py-4 bg-gray-50 rounded-t-lg">
        <span class="text-lg font-semibold">{{ title || 'Nueva Nota' }}</span>
      </v-card-title>
      <v-card-text class="px-6 py-4">
        <v-textarea
          v-model="noteContent"
          label="Nota"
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
          color="primary"
          @click="saveNote"
          :disabled="!noteContent"
          class="bg-blue-600 hover:bg-blue-700"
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
  }
})

const emit = defineEmits(['update:is-open', 'save'])
const supabase = useSupabaseClient()
const noteContent = ref('')

const close = () => {
  emit('update:is-open', false)
}

const saveNote = async () => {
  try {
    // Validate required fields
    if (!props.client?.id || !props.stage || !props.substage) {
      console.error('Missing required fields:', {
        clientId: props.client?.id,
        stage: props.stage,
        substage: props.substage
      })
      return
    }

    // Create the log with the note
    const { data: newLog, error: logError } = await supabase
      .from('logs')
      .insert({
        client: props.client.id,
        stage: props.stage,
        substage: props.substage,
        status: 'pending',
        notes: noteContent.value
      })
      .select()
      .single()

    if (logError) throw logError

    // Only update client_service's stage and substage if shouldUpdateSubstage is true
    if (props.shouldUpdateSubstage && props.clientService) {
      const { error: updateError } = await supabase
        .from('client_services')
        .update({
          stage: props.stage,
          substage: props.substage
        })
        .eq('id', props.clientService.id)

      if (updateError) throw updateError
    }

    emit('save', newLog)
    close()
  } catch (error) {
    console.error('Error saving note:', error)
  }
}

// Reset note content when modal opens
watch(() => props.isOpen, (newValue) => {
  if (newValue) {
    noteContent.value = ''
  }
})
</script> 