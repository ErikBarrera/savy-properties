<script setup>
const supabase = useSupabaseClient()
const colorMode = useColorMode()

const loading = ref(true)
const username = ref('')
const website = ref('')
const avatar_path = ref('')
const theme = ref('light')

const toggleTheme = async () => {
  try {
    const newTheme = colorMode.value === 'dark' ? 'light' : 'dark'
    colorMode.value = newTheme
    theme.value = newTheme
    localStorage.setItem('color-theme', newTheme)
    // Update theme in profiles table
    const { error } = await supabase
      .from('profiles')
      .update({ theme: newTheme })
      .eq('id', user.value.id)
    
    if (error) throw error
  } catch (error) {
    console.error('Error updating theme:', error)
  }
}

loading.value = true
const user = useSupabaseUser()

try {
  const { data, error } = await supabase
    .from('profiles')
    .select(`username, website, avatar_url, theme`)
    .eq('id', user.value.id)
    .single()

  if (data && !error) {
    username.value = data.username
    website.value = data.website
    avatar_path.value = data.avatar_url
    theme.value = data.theme || 'light'
    colorMode.value = data.theme || 'light'
  } else if (error && error.code === 'PGRST116') {
    // Profile doesn't exist yet, use default values
    console.log('Profile not found, using default values')
    username.value = ''
    website.value = ''
    avatar_path.value = ''
    theme.value = 'light'
    colorMode.value = 'light'
  } else {
    console.error('Error fetching profile:', error)
  }
} catch (error) {
  console.error('Error in profile fetch:', error)
  // Use default values on error
  username.value = ''
  website.value = ''
  avatar_path.value = ''
  theme.value = 'light'
  colorMode.value = 'light'
}

loading.value = false

async function updateProfile() {
  try {
    loading.value = true
    const user = useSupabaseUser()

    const updates = {
      id: user.value.id,
      username: username.value,
      website: website.value,
      avatar_url: avatar_path.value,
      theme: theme.value,
      updated_at: new Date(),
    }

    const { error } = await supabase.from('profiles').upsert(updates, {
      returning: 'minimal', // Don't return the value after inserting
    })

    if (error) throw error
  } catch (error) {
    alert(error.message)
  } finally {
    loading.value = false
  }
}

async function signOut() {
  try {
    loading.value = true
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError) throw userError

    const { data: profile } = await supabase
      .from('profiles')
      .select('user_type')
      .eq('id', user.id)
      .single()

    const { error } = await supabase.auth.signOut()
    if (error) throw error

    // Redirect based on user type
    if (profile?.user_type === 'Cliente') {
      navigateTo('/client/login')
    } else {
      navigateTo('/admin/login')
    }
  } catch (error) {
    alert(error.message)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div v-if="loading" class="min-h-screen w-full"></div>
  <div v-else :class="colorMode.value">
    <form class="space-y-6" @submit.prevent="updateProfile">
      <!-- Theme Toggle Button -->
      <div class="flex justify-end mb-4">
        <button
          @click="toggleTheme"
          class="p-2 rounded-lg bg-white dark:bg-gray-800 shadow-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
        >
          <svg
            v-if="colorMode.value === 'dark'"
            class="w-6 h-6 text-yellow-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
            />
          </svg>
          <svg
            v-else
            class="w-6 h-6 text-gray-700"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
            />
          </svg>
        </button>
      </div>

      <div class="flex justify-center mb-6">
        <Avatar v-model:path="avatar_path" @upload="updateProfile" />
      </div>

      <div>
        <label class="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Email</label>
        <div class="relative">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
            </svg>
          </span>
          <input
            id="email"
            type="text"
            :value="user.email"
            disabled
            class="w-full pl-10 pr-4 py-3 rounded bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-300 cursor-not-allowed"
          />
        </div>
      </div>

      <div>
        <label class="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Name</label>
        <div class="relative">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </span>
          <input
            id="username"
            type="text"
            v-model="username"
            class="w-full pl-10 pr-4 py-3 rounded bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            placeholder="Your name"
          />
        </div>
      </div>

      <div>
        <label class="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">Website</label>
        <div class="relative">
          <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
            </svg>
          </span>
          <input
            id="website"
            type="url"
            v-model="website"
            class="w-full pl-10 pr-4 py-3 rounded bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:ring-blue-500 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
            placeholder="https://your-website.com"
          />
        </div>
      </div>

      <div class="space-y-4">
        <button
          type="submit"
          class="w-full bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white font-semibold py-3 rounded shadow transition cursor-pointer"
          :disabled="loading"
        >
          {{ loading ? 'Loading...' : 'Update Profile' }}
        </button>

        <button
          type="button"
          @click="signOut"
          class="w-full bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white font-semibold py-3 rounded shadow transition cursor-pointer"
          :disabled="loading"
        >
          Sign Out
        </button>
      </div>
    </form>
  </div>
</template>