<script setup>
const supabase = useSupabaseClient()
const user = useSupabaseUser()

definePageMeta({
  layout: 'admin'
})

const loading = ref(false)
const inviteData = ref(null)
const formData = ref({
  first_name: '',
  last_name: '',
  phone: '',
  birthdate: ''
})

console.log(user.value)

// Function to format date to yyyy-MM-dd
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toISOString().split('T')[0]
}

// Fetch invite data when component mounts
onMounted(async () => {
  try {
    const { data: invite, error } = await supabase
      .from('user_invites')
      .select('*')
      .eq('email', user.value.email)
      .single()

    if (error || !invite) {
      console.error('No invite found or error:', error)
      navigateTo('/not-authorized')
      return
    }

    inviteData.value = invite
    formData.value = {
      first_name: invite.first_name || '',
      last_name: invite.last_name || '',
      phone: invite.phone || '',
      birthdate: formatDate(invite.birthdate)
    }
  } catch (error) {
    console.error('Error fetching invite data:', error)
    navigateTo('/not-authorized')
  }
})

const handleSubmit = async () => {
  try {
    loading.value = true

    // Create full_name from first_name and last_name
    const full_name = `${formData.value.first_name} ${formData.value.last_name}`.trim()

    // Update the existing profile
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        first_name: formData.value.first_name,
        last_name: formData.value.last_name,
        full_name: full_name,
        email: inviteData.value.email,
        phone: formData.value.phone,
        birthdate: formData.value.birthdate,
        onboarding_completed: true,
        user_type: inviteData.value.user_type
      })
      .eq('id', user.value.id)

    if (profileError) throw profileError

    // Update the invite status to 'Activo'
    const { error: inviteError } = await supabase
      .from('user_invites')
      .update({ status: 'Activo' })
      .eq('email', user.value.email)

    if (inviteError) throw inviteError
    
    // Redirect to admin dashboard after successful onboarding
    navigateTo('/admin/users')
  } catch (error) {
    alert(error.message)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-black flex items-center justify-center px-4">
    <div class="max-w-md w-full bg-gray-900 rounded-lg shadow-lg p-8">
      <h1 class="text-3xl font-bold text-white mb-6">Complete Your Profile</h1>
      <form @submit.prevent="handleSubmit" class="space-y-6">
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">First Name</label>
          <input
            v-model="formData.first_name"
            type="text"
            required
            class="w-full px-4 py-2 rounded bg-gray-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Last Name</label>
          <input
            v-model="formData.last_name"
            type="text"
            required
            class="w-full px-4 py-2 rounded bg-gray-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Phone Number</label>
          <input
            v-model="formData.phone"
            type="tel"
            required
            class="w-full px-4 py-2 rounded bg-gray-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>
        
        <div>
          <label class="block text-sm font-medium text-gray-300 mb-2">Birth Date</label>
          <input
            v-model="formData.birthdate"
            type="date"
            required
            class="w-full px-4 py-2 rounded bg-gray-800 border border-gray-700 text-white focus:outline-none focus:ring-2 focus:ring-blue-600"
          />
        </div>

        <button
          type="submit"
          class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded shadow transition"
          :disabled="loading"
        >
          {{ loading ? 'Saving...' : 'Complete Profile' }}
        </button>
      </form>
    </div>
  </div>
</template> 