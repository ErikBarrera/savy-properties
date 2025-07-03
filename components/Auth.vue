<script setup>
const supabase = useSupabaseClient()

const props = defineProps({
  title: { type: String, default: 'Sign In' },
  description: { type: String, default: 'Sign in via magic link with your email below' },
  marketingText: { type: String, default: 'A new way to experience real estate in the infinite virtual space.' },
  marketingLink: { type: String, default: '#' },
  marketingLinkText: { type: String, default: 'Learn more' },
  image: { type: String, default: 'https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=800&q=80' }
})

const loading = ref(false)
const email = ref('')

const handleLogin = async () => {
  try {
    loading.value = true
    const { error } = await supabase.auth.signInWithOtp({ 
      email: email.value,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`
      }
    })
    if (error) throw error
    alert('Check your email for the login link!')
  } catch (error) {
    alert(error.error_description || error.message)
  } finally {
    loading.value = false
  }
}

const handleGoogleLogin = async () => {
  try {
    loading.value = true
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        scopes: [
          'https://www.googleapis.com/auth/calendar',
          'https://www.googleapis.com/auth/calendar.events',
          'https://www.googleapis.com/auth/calendar.events.readonly',
          'https://www.googleapis.com/auth/calendar.readonly'
        ].join(' '),
        queryParams: {
          access_type: 'offline',
          prompt: 'consent'
        }
      }
    })
    if (error) throw error
    // Redirect handled by Supabase
  } catch (error) {
    alert(error.error_description || error.message)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen">
    <!-- Left: Login Form -->
    <div class="w-full md:w-1/2 bg-black flex flex-col justify-center px-8 py-12 md:px-16 text-white">
      <div class="max-w-md w-full mx-auto">
        <h1 class="text-4xl font-bold mb-6">{{ title }}</h1>
        <p class="mb-8 text-gray-300">{{ description }}</p>
        <form @submit.prevent="handleLogin" class="space-y-6">
          <div>
            <label class="block mb-2 text-sm font-medium">Email</label>
            <div class="relative">
              <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16 12A4 4 0 1 1 8 12a4 4 0 0 1 8 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M12 14v7m0 0H9m3 0h3"/></svg>
              </span>
              <input
                class="w-full pl-10 pr-4 py-3 rounded bg-gray-900 border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-600 text-white placeholder-gray-500"
                type="email"
                placeholder="Your email"
                v-model="email"
                required
              />
            </div>
          </div>
          <input
            type="submit"
            class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded shadow transition cursor-pointer"
            :value="loading ? 'Loading…' : 'Sign In'"
            :disabled="loading"
          />
          <button
            class="w-full bg-white text-black font-semibold py-3 rounded shadow hover:bg-gray-200 transition flex items-center justify-center gap-2"
            type="button"
            @click="handleGoogleLogin"
            :disabled="loading"
          >
            <svg class="w-5 h-5" viewBox="0 0 48 48"><g><path fill="#4285F4" d="M44.5 20H24v8.5h11.7C34.7 33.1 29.8 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c2.6 0 5 .8 7 2.2l6.4-6.4C33.5 5.5 28.1 3.5 24 3.5c-6.6 0-12 5.4-12 12 0 2.1.5 4.1 1.3 5.8z"/><path fill="#34A853" d="M6.3 14.7l7 5.1C15.1 17.1 19.2 14 24 14c2.6 0 5 .8 7 2.2l6.4-6.4C33.5 5.5 28.1 3.5 24 3.5c-6.6 0-12 5.4-12 12 0 2.1.5 4.1 1.3 5.8z"/><path fill="#FBBC05" d="M24 44.5c5.8 0 10.7-2.1 14.6-5.7l-6.7-5.5c-2 1.4-4.4 2.2-7.9 2.2-5.8 0-10.7-3.9-12.5-9.2l-7 5.4C7.5 41.1 15.1 44.5 24 44.5z"/><path fill="#EA4335" d="M44.5 20H24v8.5h11.7c-1.1 3.1-4.2 6.5-11.7 6.5-6.6 0-12-5.4-12-12s5.4-12 12-12c2.6 0 5 .8 7 2.2l6.4-6.4C33.5 5.5 28.1 3.5 24 3.5c-6.6 0-12 5.4-12 12 0 2.1.5 4.1 1.3 5.8z"/></g></svg>
            Sign in with Google
          </button>
        </form>
        <div class="mt-8 text-sm text-gray-400">
          Don't have an account? <a href="#" class="text-white underline">Sign up</a>
        </div>
      </div>
    </div>
    <!-- Right: Marketing/Image -->
    <div class="hidden md:flex w-1/2 bg-gradient-to-br from-gray-900 to-gray-700 items-center justify-center relative">
      <img :src="image" alt="Marketing" class="absolute inset-0 w-full h-full object-cover opacity-40" />
      <div class="relative z-10 max-w-md mx-auto text-white text-center px-8">
        <p class="text-xl font-light mb-6">{{ marketingText }}</p>
        <a :href="marketingLink" class="text-blue-400 font-semibold underline">{{ marketingLinkText }}</a>
      </div>
    </div>
  </div>
</template>