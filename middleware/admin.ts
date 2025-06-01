interface Profile {
  user_type: string
}

export default defineNuxtRouteMiddleware(async () => {
    const client = useSupabaseClient()
    const { data: { user }, error: userError } = await client.auth.getUser()
  
    if (userError || !user) {
      return navigateTo('/admin/login')
    }
  
    const { data: profile, error } = await client
      .from('profiles')
      .select('user_type, email')
      .eq('id', user.id)
      .single<Profile>()
  
    const allowedTypes = ['Admin', 'Agente']
  
    if (error || !profile || !allowedTypes.includes(profile.user_type)) {
      return navigateTo('/not-authorized')
    }

    // Check user_invites status
    if (!user.email) {
      return navigateTo('/not-authorized')
    }
    const { data: invite, error: inviteError } = await client
      .from('user_invites')
      .select('status')
      .eq('email', user.email)
      .single<{ status: string }>()

    if (inviteError || !invite || invite.status === 'Inactivo') {
      return navigateTo('/not-authorized')
    }
  })
  
  