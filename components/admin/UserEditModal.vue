<template>
  <v-dialog
    :model-value="isOpen"
    @update:model-value="emit('update:is-open', $event)"
    max-width="800px"
  >
    <v-card>
      <v-card-title class="text-h5 font-weight-bold">
        {{ userData.id ? 'Editar Usuario' : 'Nuevo Usuario' }}
      </v-card-title>

      <v-card-text>
        <v-container>
          <v-row>
            <v-col cols="6">
              <v-text-field
                v-model="userData.first_name"
                label="Nombre"
                placeholder="Nombre"
                required
                variant="outlined"
                density="comfortable"
              />
            </v-col>

            <v-col cols="6">
              <v-text-field
                v-model="userData.last_name"
                label="Apellido"
                placeholder="Apellido"
                variant="outlined"
                density="comfortable"
              />
            </v-col>
          </v-row>

          <v-row>
            <v-col cols="12">
              <v-text-field
                v-model="userData.email"
                type="email"
                label="Correo"
                placeholder="Correo"
                required
                variant="outlined"
                density="comfortable"
                :disabled="!!userData.id"
              />
            </v-col>
          </v-row>

          <v-row>
            <v-col cols="6">
              <v-text-field
                v-model="userData.phone"
                label="Teléfono"
                placeholder="Teléfono"
                variant="outlined"
                density="comfortable"
              />
            </v-col>

            <v-col cols="6">
              <v-select
                v-model="userData.user_type"
                :items="userTypes"
                label="Tipo Usuario"
                placeholder="Seleccionar tipo usuario"
                variant="outlined"
                density="comfortable"
                item-title="title"
                item-value="value"
              />
            </v-col>
          </v-row>

          <v-row>
            <v-col cols="12">
              <v-menu
                v-model="menu"
                :close-on-content-click="false"
              >
                <template v-slot:activator="{ props }">
                  <v-text-field
                    :model-value="formattedBirthdate"
                    label="Fecha de Nacimiento"
                    readonly
                    v-bind="props"
                    clearable
                    variant="outlined"
                    density="comfortable"
                    @click:clear="userData.birthdate = null"
                  />
                </template>
                <v-date-picker
                  v-model="userData.birthdate"
                  @update:model-value="menu = false"
                />
              </v-menu>
            </v-col>
          </v-row>
        </v-container>
      </v-card-text>

      <v-card-actions>
        <v-spacer></v-spacer>
        <v-btn
          variant="text"
          @click="closeModal"
        >
          Cancelar
        </v-btn>
        <v-btn
          color="primary"
          :loading="isSaving"
          @click="saveChanges"
        >
          Guardar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template> 

<script setup>
import { ref, watch, computed } from 'vue'

const props = defineProps({
  isOpen: {
    type: Boolean,
    required: true
  },
  user: {
    type: Object,
    required: true,
    default: () => ({})
  }
})

const emit = defineEmits(['update:is-open', 'close', 'save'])
const menu = ref(false)
const isSaving = ref(false)
const supabase = useSupabaseClient()

const userData = ref({
  id: null,
  full_name: '',
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  user_type: '',
  birthdate: null
})

const userTypes = [
  { value: 'Admin', title: 'Admin' },
  { value: 'Agente', title: 'Agente' },
  { value: 'Cliente', title: 'Cliente' }
]

console.log('userData', userData.value)

// Watch for changes in the user prop and update userData
watch(() => props.user, (newUser) => {
  console.log('User prop changed:', newUser)
  if (newUser && typeof newUser === 'object') {
    userData.value = {
      ...newUser,
      birthdate: newUser.birthdate ? new Date(newUser.birthdate) : null,
      user_type: newUser.user_type || null
    }
  }
}, { immediate: true })

// Watch first_name and last_name to update full_name
watch([
  () => userData.value.first_name,
  () => userData.value.last_name
], ([newFirstName, newLastName]) => {
  userData.value.full_name = [newFirstName, newLastName]
    .filter(Boolean)
    .join(' ')
    .trim()
})

const formattedBirthdate = computed(() => {
  if (!userData.value.birthdate) return null
  const date = new Date(userData.value.birthdate)
  return `${date.getFullYear()}/${String(date.getMonth() + 1).padStart(2, '0')}/${String(date.getDate()).padStart(2, '0')}`
})

const saveChanges = async () => {
  isSaving.value = true
  try {
    const { id, ...updateData } = userData.value
    console.log('updateData', updateData)
    console.log('id', id)

    if (id) {
      // Update existing user
      const { status, id: userId, ...profileUpdateData } = updateData

      // Update existing user in profiles using email as filter
      const { error: dbError } = await supabase
        .from('profiles')
        .update({
          ...profileUpdateData,
          updated_at: new Date().toISOString()
        })
        .eq('email', updateData.email)

      if (dbError) throw dbError

      // Also update the user_invites record
      const { error: inviteError } = await supabase
        .from('user_invites')
        .update({
          first_name: updateData.first_name,
          last_name: updateData.last_name,
          phone: updateData.phone,
          birthdate: updateData.birthdate,
          user_type: updateData.user_type
        })
        .eq('email', updateData.email)

      if (inviteError) throw inviteError
    } else {
      // For new users, create an entry in user_invites
      const { error: inviteError } = await supabase
        .from('user_invites')
        .insert([{
          email: updateData.email,
          first_name: updateData.first_name,
          last_name: updateData.last_name,
          phone: updateData.phone,
          birthdate: updateData.birthdate,
          user_type: updateData.user_type,
          status: 'Pendiente'
        }])

      if (inviteError) throw inviteError

      // Send invite email for new users
      console.log('Sending invitation email to new user:', updateData.email)
      const response = await fetch('/api/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: updateData.email,
          type: 'user_invite',
          variables: {
            first_name: updateData.first_name || '',
            user_type: updateData.user_type || 'Usuario',
            login_url: `${window.location.origin}/admin/login`
          }
        })
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.statusMessage || `Failed to send invite email: ${response.status}`)
      }

      console.log('Invitation email sent successfully')
    }

    emit('save', userData.value)
    closeModal()
  } catch (error) {
    console.error('Error saving user:', error)
    // You might want to show an error message to the user here
    alert(`Error: ${error.message}`)
  } finally {
    isSaving.value = false
  }
}

const closeModal = () => {
  emit('update:is-open', false)
  emit('close')
}
</script>