interface Profile {
  user_type: string
}

export default defineNuxtRouteMiddleware(async () => {
    const client = useSupabaseClient()
    const { data: { user }, error: userError } = await client.auth.getUser()
  
    if (userError || !user) {
      return navigateTo('/client/login')
    }
  
    const { data: profile, error } = await client
      .from('profiles')
      .select('user_type')
      .eq('id', user.id)
      .single<Profile>()
  
    const allowedTypes = ['Cliente']
  
    if (error || !profile || !allowedTypes.includes(profile.user_type)) {
      return navigateTo('/not-authorized')
    }
  }) 