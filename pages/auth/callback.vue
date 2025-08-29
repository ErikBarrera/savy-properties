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

    // Check if user has an invite (for Admin/Agente users)
    const { data: invite, error: inviteError } = await client
      .from('user_invites')
      .select('*')
      .eq('email', user.value.email)
      .single()

    // Check if user has a profile
    const { data: profile, error: profileError } = await client
      .from('profiles')
      .select('user_type, onboarding_completed')
      .eq('id', user.value.id)
      .single()

    // If user has an invite, they are Admin/Agente
    if (invite && !inviteError) {
      console.log('User has invite, treating as Admin/Agente')
      
      // Check if user is inactive
      if (invite.status === 'Inactivo') {
        console.error('User is inactive')
        return navigateTo('/not-authorized')
      }

      // If no profile exists and user has an invite, redirect to onboarding
      if (!profile && invite) {
        console.log('No profile exists for invited user, redirecting to onboarding')
        return navigateTo('/admin/onboarding')
      }

      // If profile exists but onboarding not completed
      if (profile && !profile.onboarding_completed && ['Admin', 'Agente'].includes(invite.user_type)) {
        console.log('Profile exists but onboarding not completed, redirecting to onboarding')
        return navigateTo('/admin/onboarding')
      }

      // If everything is set up, redirect based on user type
      if (['Admin', 'Agente'].includes(invite.user_type)) {
        console.log('Admin/Agente user fully set up, redirecting to admin dashboard')
        return navigateTo('/admin/users') 
      }
    }

    // If no invite exists, treat as client
    if (!invite || inviteError) {
      console.log('No invite found, treating as client')
      console.log('Profile exists:', !!profile)
      console.log('Profile error:', profileError)
      
      // If no profile exists, create one for the client
      if (!profile && profileError && profileError.code === 'PGRST116') {
        console.log('Creating new client profile for:', user.value.email)
        try {
          // Generate a unique username based on email
          const emailPrefix = user.value.email.split('@')[0]
          const timestamp = Date.now().toString().slice(-6)
          const username = `${emailPrefix}_${timestamp}`
          
          const { error: createError } = await client
            .from('profiles')
            .insert({
              id: user.value.id,
              email: user.value.email,
              username: username,
              user_type: 'Cliente',
              onboarding_completed: false,
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
              theme: 'light'
            })
          
          if (createError) {
            console.error('Error creating client profile:', createError)
            return navigateTo('/not-authorized')
          }
          
          console.log('Client profile created successfully')
          // Redirect to client onboarding after creating profile
          return navigateTo('/client/onboarding')
        } catch (createError) {
          console.error('Error creating client profile:', createError)
          return navigateTo('/not-authorized')
        }
      }

      // If profile exists and is a client, check onboarding status
      if (profile && profile.user_type !== 'Admin' && profile.user_type !== 'Agente') {
        if (profile.onboarding_completed) {
          console.log('Client profile completed, redirecting to client profile')
          return navigateTo('/client/profile')
        } else {
          console.log('Client profile exists but onboarding not completed, redirecting to onboarding')
          return navigateTo('/client/onboarding')
        }
      }

      // If profile exists but is not a client, check if we should allow access
      // This could happen if someone was previously an admin/agent
      if (profile && profile.user_type !== 'Cliente') {
        // For now, redirect to not-authorized
        // In the future, you might want to add logic to handle role changes
        console.log('Profile exists but user type is:', profile.user_type)
        return navigateTo('/not-authorized')
      }

      // If we reach here, no profile exists and we couldn't create one
      // This shouldn't happen, but just in case
      console.error('Unable to create or find client profile')
      return navigateTo('/not-authorized')
    }

    // Fallback redirect
    console.log('Fallback redirect to not-authorized')
    return navigateTo('/not-authorized')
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