import { useSupabaseUser, useSupabaseClient, useColorMode } from '#imports'

export const useUserTheme = async () => {
  const user = useSupabaseUser()
  const supabase = useSupabaseClient()
  const colorMode = useColorMode()

  if (!user.value) return

  // Only run on client
  if (process.server) return

  const { data } = await supabase
    .from('profiles')
    .select('theme')
    .eq('id', user.value.id)
    .single<{ theme?: string }>()

  if (data && data.theme && ['light', 'dark', 'auto'].includes(data.theme)) {
    colorMode.value = data.theme as 'light' | 'dark' | 'auto'
    localStorage.setItem('color-theme', data.theme) // sync Nuxt color mode storage
  }
} 