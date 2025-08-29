interface Profile {
  user_type: string
}

export default defineNuxtRouteMiddleware(async () => {
    const client = useSupabaseClient()
    const { data: { user }, error: userError } = await client.auth.getUser()
  
    if (userError || !user) {
      return navigateTo('/client/login')
    }

    // For onboarding, we don't check onboarding_completed
    // This allows clients to access the onboarding page to complete their profile
  })
