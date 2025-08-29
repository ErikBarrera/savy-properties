interface Profile {
  user_type: string
  onboarding_completed: boolean
}

export default defineNuxtRouteMiddleware(async () => {
  const client = useSupabaseClient()
  const { data: { user }, error: userError } = await client.auth.getUser()

  if (userError || !user) {
    return navigateTo('/client/login')
  }

  // Check if user has a profile and is a client
  const { data: profile, error: profileError } = await client
    .from('profiles')
    .select('user_type, onboarding_completed')
    .eq('id', user.id)
    .single<Profile>()

  if (profileError || !profile) {
    return navigateTo('/client/login')
  }

  // Ensure user is a client
  if (profile.user_type !== 'Cliente') {
    return navigateTo('/not-authorized')
  }

  // Ensure onboarding is completed
  if (!profile.onboarding_completed) {
    return navigateTo('/client/onboarding')
  }
}) 