<script setup>
const client = useSupabaseClient()
const user = useSupabaseUser()

const redirectUser = async () => {
  try {
    // Wait for user to be loaded
    await new Promise(resolve => {
      if (user.value) {
        resolve(true)
      } else {
        const unwatch = watch(user, (newUser) => {
          if (newUser) {
            unwatch()
            resolve(true)
          }
        })
      }
    })

    console.log('User loaded:', user.value?.email)

    // Check if user has an invite
    const { data: invite, error: inviteError } = await client
      .from('user_invites')
      .select('*')
      .eq('email', user.value.email)
      .single()

    if (inviteError || !invite) {
      console.error('No invite found or error:', inviteError)
      return navigateTo('/not-authorized')
    }

    // Check if user is inactive
    if (invite.status === 'Inactivo') {
      console.error('User is inactive')
      return navigateTo('/not-authorized')
    }

    // Check if user has a profile
    const { data: profile, error: profileError } = await client
      .from('profiles')
      .select('user_type, onboarding_completed')
      .eq('id', user.value.id)
      .single()

    if (profileError && profileError.code !== 'PGRST116') {
      console.error('Error fetching profile:', profileError)
      return navigateTo('/not-authorized')
    }

    // If no profile exists and user has an invite, redirect to onboarding
    if (!profile && invite) {
      return navigateTo('/admin/onboarding')
    }

    // If profile exists but onboarding not completed
    if (profile && !profile.onboarding_completed && ['Admin', 'Agente'].includes(invite.user_type)) {
      return navigateTo('/admin/onboarding')
    }

    // If everything is set up, redirect based on user type
    if (['Admin', 'Agente'].includes(invite.user_type)) {
      return navigateTo('/admin/users')
    } else if (invite.user_type === 'Cliente') {
      return navigateTo('/client/profile')
    } else {
      return navigateTo('/not-authorized')
    }
  } catch (error) {
    console.error('Error in redirect:', error)
    return navigateTo('/not-authorized')
  }
}

onMounted(() => {
  redirectUser()
})
</script>

<template>
  <div class="min-h-screen flex items-center justify-center">
    <div class="text-center">
      <h1 class="text-2xl font-semibold mb-4">Redirigiendo...</h1>
      <p class="text-gray-600">Por favor, espera mientras redirigimos a la página adecuada.</p>
    </div>
  </div>
</template> 