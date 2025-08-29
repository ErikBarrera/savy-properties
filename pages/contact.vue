<template>
  <div class="min-h-screen bg-white text-gray-800">
    <!-- Navbar -->
    <Navbar />

    <!-- Contact Section -->
    <section class="relative py-24 px-6 mt-16">
      <div class="max-w-7xl mx-auto">
        <div class="grid lg:grid-cols-2 gap-16 items-start">
          <!-- Contact Information -->
          <div class="space-y-8">
            <div>
              <h1 class="text-4xl sm:text-5xl font-bold mb-4 text-gray-900">
                {{ $t('contact.title') }}
              </h1>
              <p class="text-xl text-gray-600 mb-8">
                {{ $t('contact.subtitle') }}
              </p>
            </div>

            <div class="space-y-6">
              <!-- Phone -->
              <div class="flex items-center gap-4 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                <div class="w-12 h-12 bg-gradient-to-br from-[#01265B] to-[#01535B] rounded-lg flex items-center justify-center">
                  <Phone class="w-6 h-6 text-white" />
                </div>
                <div>
                  <p class="font-semibold text-gray-900">{{ $t('contact.phone.label') }}</p>
                  <a :href="`tel:${$t('contact.phone.value')}`" class="text-[#01265B] hover:text-[#01535B] transition-colors">
                    {{ $t('contact.phone.value') }}
                  </a>
                </div>
              </div>

              <!-- Email -->
              <div class="flex items-center gap-4 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                <div class="w-12 h-12 bg-gradient-to-br from-[#01265B] to-[#01535B] rounded-lg flex items-center justify-center">
                  <Mail class="w-6 h-6 text-white" />
                </div>
                <div>
                  <p class="font-semibold text-gray-900">{{ $t('contact.email.label') }}</p>
                  <a :href="`mailto:${$t('contact.email.value').replace('[at]', '@')}`" class="text-[#01265B] hover:text-[#01535B] transition-colors">
                    {{ $t('contact.email.value').replace('[at]', '@') }}
                  </a>
                </div>
              </div>

              <!-- Address -->
              <div class="flex items-start gap-4 p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors">
                <div class="w-12 h-12 bg-gradient-to-br from-[#01265B] to-[#01535B] rounded-lg flex items-center justify-center mt-1">
                  <MapPin class="w-6 h-6 text-white" />
                </div>
                <div>
                  <p class="font-semibold text-gray-900">{{ $t('contact.address.label') }}</p>
                  <p class="text-gray-600 mb-2">{{ $t('contact.address.value') }}</p>
                  <a 
                    :href="`https://maps.google.com/?q=${encodeURIComponent($t('contact.address.value'))}`" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-2 text-[#01265B] hover:text-[#01535B] transition-colors"
                  >
                    {{ $t('contact.address.mapLink') }}
                    <ExternalLink class="w-4 h-4" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <!-- Contact Form -->
          <div class="bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl p-8 text-white shadow-2xl">
            <div class="mb-6">
              <div class="bg-gray-700 rounded-lg p-4 mb-6">
                <p class="text-gray-300 text-sm">
                  {{ $t('contact.form.description') }}
                </p>
              </div>
              <h2 class="text-2xl font-bold mb-6">{{ $t('contact.form.title') }}</h2>
            </div>

            <form @submit.prevent="handleSubmit" class="space-y-6">
              <!-- Name -->
              <div>
                <label for="name" class="block text-sm font-medium mb-2">{{ $t('contact.form.name') }}</label>
                <input
                  id="name"
                  v-model="formData.name"
                  type="text"
                  required
                  class="w-full px-4 py-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#01265B] focus:border-transparent"
                  :placeholder="$t('contact.form.namePlaceholder')"
                />
              </div>

              <!-- Email -->
              <div>
                <label for="email" class="block text-sm font-medium mb-2">{{ $t('contact.form.email') }}</label>
                <input
                  id="email"
                  v-model="formData.email"
                  type="email"
                  required
                  class="w-full px-4 py-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#01265B] focus:border-transparent"
                  :placeholder="$t('contact.form.emailPlaceholder')"
                />
              </div>

              <!-- Phone -->
              <div>
                <label for="phone" class="block text-sm font-medium mb-2">{{ $t('contact.form.phone') }}</label>
                <input
                  id="phone"
                  v-model="formData.phone"
                  type="tel"
                  required
                  class="w-full px-4 py-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#01265B] focus:border-transparent"
                  :placeholder="$t('contact.form.phonePlaceholder')"
                />
              </div>

              <!-- Subject -->
              <div>
                <label for="subject" class="block text-sm font-medium mb-2">{{ $t('contact.form.subject') }}</label>
                <input
                  id="subject"
                  v-model="formData.subject"
                  type="text"
                  required
                  class="w-full px-4 py-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#01265B] focus:border-transparent"
                  :placeholder="$t('contact.form.subjectPlaceholder')"
                />
              </div>

              <!-- Message -->
              <div>
                <label for="message" class="block text-sm font-medium mb-2">{{ $t('contact.form.message') }}</label>
                <textarea
                  id="message"
                  v-model="formData.message"
                  rows="4"
                  required
                  class="w-full px-4 py-3 rounded-lg bg-gray-700 border border-gray-600 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#01265B] focus:border-transparent resize-none"
                  :placeholder="$t('contact.form.messagePlaceholder')"
                ></textarea>
              </div>

              <!-- Submit Button -->
              <button
                type="submit"
                :disabled="isSubmitting"
                class="w-full bg-white text-gray-900 px-8 py-4 rounded-xl font-semibold hover:bg-yellow-300 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                <span v-if="isSubmitting" class="flex items-center justify-center gap-2">
                  <Loader2 class="w-5 h-5 animate-spin" />
                  {{ $t('contact.form.sending') }}
                </span>
                <span v-else>{{ $t('contact.form.submit') }}</span>
              </button>
            </form>

            <!-- Success/Error Messages -->
            <div v-if="message" class="mt-4 p-4 rounded-lg" :class="messageType === 'success' ? 'bg-green-600' : 'bg-red-600'">
              <p class="text-white">{{ message }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <Footer />
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { Phone, Mail, MapPin, ExternalLink, Loader2 } from 'lucide-vue-next'

// Form data
const formData = ref({
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: ''
})

// Form state
const isSubmitting = ref(false)
const message = ref('')
const messageType = ref('')

// Handle form submission
const handleSubmit = async () => {
  isSubmitting.value = true
  message.value = ''
  messageType.value = ''

  try {
    const response = await $fetch('/api/contact', {
      method: 'POST',
      body: formData.value
    })

    message.value = 'Thank you for your message! We will get back to you soon.'
    messageType.value = 'success'
    
    // Reset form
    formData.value = {
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: ''
    }
  } catch (error) {
    console.error('Error sending contact form:', error)
    message.value = 'Sorry, there was an error sending your message. Please try again.'
    messageType.value = 'error'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<style scoped>
/* Custom scrollbar for webkit browsers */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: #f1f5f9;
}

::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}
</style> 