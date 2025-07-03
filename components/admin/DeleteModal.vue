<template>
    <v-dialog
      :model-value="isOpen"
      @update:model-value="emit('update:is-open', $event)"
      max-width="400px"
    >
      <v-card>
        <v-card-title class="text-h5 font-weight-bold text-error">
          Eliminar {{ entityName }}
        </v-card-title>
  
        <v-card-text class="pt-4">
          <slot name="confirmation-message">
            ¿Estás seguro que deseas eliminar <strong>{{ item[displayField] }}</strong>?
          </slot>
        </v-card-text>
  
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn
            color="grey"
            variant="text"
            @click="handleCancel"
            :disabled="isDeleting"
          >
            Cancelar
          </v-btn>
          <v-btn
            color="error"
            @click="handleConfirm"
            :loading="isDeleting"
          >
            Eliminar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
</template> 

<script setup>
import { ref } from 'vue'
import { useSupabaseClient } from '#imports'

const props = defineProps({
  isOpen: {
    type: Boolean,
    required: true
  },
  item: {
    type: Object,
    required: true
  },
  entityName: {
    type: String,
    required: true,
    default: 'item'
  },
  displayField: {
    type: String,
    required: true,
    default: 'name'
  },
  tableName: {
    type: String,
    required: true
  },
  idField: {
    type: String,
    default: 'id'
  }
})

const emit = defineEmits(['update:is-open', 'confirm', 'cancel', 'error'])
const supabase = useSupabaseClient()
const isDeleting = ref(false)

const handleConfirm = async () => {
  isDeleting.value = true
  try {
    // If deleting a form, delete its questions first
    if (props.tableName === 'forms') {
      const { error: questionsError } = await supabase
        .from('questions')
        .delete()
        .eq('form', props.item[props.idField])

      if (questionsError) throw questionsError
    }

    const { error } = await supabase
      .from(props.tableName)
      .delete()
      .eq(props.idField, props.item[props.idField])

    if (error) throw error

    emit('confirm')
    emit('update:is-open', false)
  } catch (error) {
    console.error(`Error deleting ${props.entityName}:`, error)
    emit('error', error)
  } finally {
    isDeleting.value = false
  }
}

const handleCancel = () => {
  emit('cancel')
  emit('update:is-open', false)
}
</script>

