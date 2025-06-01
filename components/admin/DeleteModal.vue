<template>
    <v-dialog
      :model-value="isOpen"
      @update:model-value="emit('update:is-open', $event)"
      max-width="400px"
    >
      <v-card>
        <v-card-title class="text-h5 font-weight-bold text-error">
          Desactivar {{ entityName }}
        </v-card-title>
  
        <v-card-text class="pt-4">
          ¿Estás seguro que deseas desactivar al usuario <strong>{{ item[displayField] }}</strong>?
          <br>
          El usuario perderá acceso al sistema.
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
            Desactivar
          </v-btn>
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
  isAuthUser: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:is-open', 'confirm', 'cancel', 'error'])
const supabase = useSupabaseClient()
const isDeleting = ref(false)

const handleConfirm = async () => {
  isDeleting.value = true
  try {
    // If it's a user, we need to delete from both auth and database
    if (props.isAuthUser && props.item.id) {
      // First delete from auth
      const { error: authError } = await supabase.auth.admin.deleteUser(props.item.id)
      if (authError) throw authError
    }

    // Update user_invites status to 'Inactivo'
    const { error: dbError } = await supabase
      .from('user_invites')
      .update({ 
        status: 'Inactivo',
        updated_at: new Date().toISOString()
      })
      .eq('email', props.item.email)

    if (dbError) throw dbError

    emit('confirm')
    emit('update:is-open', false)
  } catch (error) {
    console.error('Error deactivating user:', error)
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

