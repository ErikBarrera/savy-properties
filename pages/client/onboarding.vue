<script setup>
import ClientSidebar from '~/components/client/ClientSidebar.vue'
import ClientNavbar from '~/components/client/ClientNavbar.vue'
import { inject } from 'vue'

const supabase = useSupabaseClient()
const user = useSupabaseUser()
const { t } = useI18n()

definePageMeta({
  layout: 'client',
  middleware: 'client-onboarding'
})

const loading = ref(false)
const currentStep = ref(1) // 1 = profile info, 2 = service selection

// Get mobile state from layout
const isMobile = inject('isMobile', ref(false))

const formData = ref({
  first_name: '',
  last_name: '',
  phone: '',
  email: '',
  birthdate: '',
  company: ''
})

const selectedService = ref('') // 'inmigracion', 'inversion', or 'ambas'

// Function to format date to yyyy-MM-dd
const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toISOString().split('T')[0]
}

// Get mobile menu functions from layout
const openMobileMenu = inject('openMobileMenu', () => {})
const closeMobileMenu = inject('closeMobileMenu', () => {})

// Fetch existing profile data when component mounts
onMounted(async () => {
  try {
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.value.id)
      .single()

    if (error) {
      console.error('Error fetching profile:', error)
      navigateTo('/not-authorized')
      return
    }

    // Pre-fill form with existing data if available
    if (profile) {
      formData.value = {
        first_name: profile.first_name || '',
        last_name: profile.last_name || '',
        phone: profile.phone || '',
        email: profile.email || user.value.email || '',
        birthdate: formatDate(profile.birthdate),
        company: ''
      }
    } else {
      // If no profile exists, at least pre-fill the email
      formData.value.email = user.value.email || ''
    }

    // Try to fetch existing client data for company
    try {
      const { data: client, error: clientError } = await supabase
        .from('clients')
        .select('company')
        .eq('email', user.value.email)
        .single()

      if (client && !clientError) {
        formData.value.company = client.company || ''
      }
    } catch (clientError) {
      // Client doesn't exist yet, which is fine
      console.log('No existing client record found')
    }
  } catch (error) {
    console.error('Error fetching profile data:', error)
    navigateTo('/not-authorized')
  }
})

const handleProfileSubmit = async () => {
  try {
    loading.value = true

    // Create full_name from first_name and last_name
    const full_name = `${formData.value.first_name} ${formData.value.last_name}`.trim()

    // Update the existing profile
    const { error: profileError } = await supabase
      .from('profiles')
      .update({
        first_name: formData.value.first_name,
        last_name: formData.value.last_name,
        full_name: full_name,
        phone: formData.value.phone,
        email: formData.value.email,
        birthdate: formData.value.birthdate,
        user_type: 'Cliente',
        onboarding_completed: true,
        updated_at: new Date().toISOString()
      })
      .eq('id', user.value.id)

    if (profileError) throw profileError

    // Check if client record already exists
    const { data: existingClient, error: checkError } = await supabase
      .from('clients')
      .select('id')
      .eq('email', formData.value.email)
      .single()

    if (checkError && checkError.code !== 'PGRST116') {
      throw checkError
    }

    // Create or update client record
    let clientError
    if (existingClient) {
      // Update existing client record
      const { error } = await supabase
        .from('clients')
        .update({
          company: formData.value.company,
          phone: formData.value.phone,
          type: 'Cliente',
          status: 'Activo',
          updated_at: new Date().toISOString()
        })
        .eq('id', existingClient.id)
      clientError = error
    } else {
      // Create new client record
      const { error } = await supabase
        .from('clients')
        .insert({
          email: formData.value.email,
          company: formData.value.company,
          phone: formData.value.phone,
          type: 'Cliente',
          status: 'Activo',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
      clientError = error
    }

    if (clientError) throw clientError
    
    // Move to next step
    currentStep.value = 2
  } catch (error) {
    alert(error.message)
  } finally {
    loading.value = false
  }
}

const handleServiceSubmit = async () => {
  try {
    loading.value = true

    // Get the client ID
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select('id')
      .eq('email', formData.value.email)
      .single()

    if (clientError) throw clientError

    const clientId = client.id

    // Check existing services for this client
    const { data: existingServices, error: existingServicesError } = await supabase
      .from('client_services')
      .select('service')
      .eq('client', clientId)

    if (existingServicesError) throw existingServicesError

    // Get existing service IDs
    const existingServiceIds = existingServices.map(service => service.service)
    
    // Define service mappings - Fixed stage IDs based on actual stage types
    const serviceMappings = {
      inmigracion: { service: 3, stage: 7, substage: 18 }, // Immigration -> Legal stage
      inversion: { service: 2, stage: 1, substage: 1 }   // Investment -> Inversion stage
    }

    // Determine which services to create based on selection
    const servicesToCreate = []

    if (selectedService.value === 'inmigracion') {
      // Only create immigration service if it doesn't exist
      if (!existingServiceIds.includes(3)) {
        servicesToCreate.push({
          client: clientId,
          ...serviceMappings.inmigracion
        })
      }
    } else if (selectedService.value === 'inversion') {
      // Only create investment service if it doesn't exist
      if (!existingServiceIds.includes(2)) {
        servicesToCreate.push({
          client: clientId,
          ...serviceMappings.inversion
        })
      }
    } else if (selectedService.value === 'ambas') {
      // Create immigration service if it doesn't exist
      if (!existingServiceIds.includes(3)) {
        servicesToCreate.push({
          client: clientId,
          ...serviceMappings.inmigracion
        })
      }
      
      // Create investment service if it doesn't exist
      if (!existingServiceIds.includes(2)) {
        servicesToCreate.push({
          client: clientId,
          ...serviceMappings.inversion
        })
      }
    }

    // Insert only the new services
    if (servicesToCreate.length > 0) {
      const { error: servicesError } = await supabase
        .from('client_services')
        .insert(servicesToCreate)

      if (servicesError) throw servicesError
    }

    // Create log entry for completed onboarding
    const selectedServiceText = selectedService.value === 'inmigracion' 
      ? 'Inmigración' 
      : selectedService.value === 'inversion' 
        ? 'Inversión' 
        : 'Inmigración e Inversión'
    
    const logNotes = `Cliente completó el proceso de onboarding. Servicios seleccionados: ${selectedServiceText}. Información de perfil actualizada: ${formData.value.first_name} ${formData.value.last_name}, ${formData.value.email}, ${formData.value.phone}${formData.value.company ? `, Empresa: ${formData.value.company}` : ''}.`

    // Create logs for each service that was created/selected
    const logPromises = []
    
    if (selectedService.value === 'inmigracion' || selectedService.value === 'ambas') {
      logPromises.push(
        supabase
          .from('logs')
          .insert({
            client: clientId,
            user: user.value.id,
            service: 3, // Immigration service
            stage: 7,  // Legal stage
            substage: 18, // Corresponding substage
            status: 'completed',
            notes: `${logNotes} Servicio de Inmigración iniciado.`
          })
      )
    }
    
    if (selectedService.value === 'inversion' || selectedService.value === 'ambas') {
      logPromises.push(
        supabase
          .from('logs')
          .insert({
            client: clientId,
            user: user.value.id,
            service: 2, // Investment service
            stage: 1,  // Investment stage
            substage: 1, // Corresponding substage
            status: 'completed',
            notes: `${logNotes} Servicio de Inversión iniciado.`
          })
      )
    }

    // Execute all log insertions
    if (logPromises.length > 0) {
      const logResults = await Promise.all(logPromises)
      
      // Check for any log errors
      for (const result of logResults) {
        if (result.error) {
          console.error('Error creating onboarding log:', result.error)
          // Don't throw error here to avoid blocking the user flow
        }
      }
    }
    
    // Redirect to client profile after successful onboarding
    navigateTo('/client/profile')
  } catch (error) {
    alert(error.message)
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="flex h-screen">
    <!-- Sidebar - Only rendered on desktop -->
    <ClientSidebar v-if="!isMobile" />
    
    <!-- Main Content -->
    <div class="flex-1 flex flex-col transition-all duration-300"
         :class="isMobile ? 'ml-0' : 'ml-64'">
      <!-- Navbar -->
      <ClientNavbar 
        :title="currentStep === 1 ? t('onboarding.step1.title') : t('onboarding.step2.title')"
      />
      
      <!-- Content Area -->
      <div class="flex-1 bg-gray-50 flex items-center justify-center px-4 py-8 transition-all duration-300"
           :class="isMobile ? 'mt-16' : 'mt-16'">
        <div class="max-w-md w-full bg-white rounded-lg shadow-lg p-8 mx-4">
      <!-- Step indicator -->
      <div class="flex items-center justify-center mb-8">
        <div class="flex items-center">
          <div class="flex items-center relative">
            <div class="rounded-full transition duration-500 ease-in-out h-8 w-8 py-1 border-2 border-blue-600 flex items-center justify-center">
              <span class="text-sm font-medium text-blue-600">1</span>
            </div>
          </div>
          <div class="flex-auto border-t-2 transition duration-500 ease-in-out border-blue-600"></div>
          <div class="flex items-center relative">
            <div class="rounded-full transition duration-500 ease-in-out h-8 w-8 py-1 border-2 flex items-center justify-center"
                 :class="currentStep >= 2 ? 'border-blue-600' : 'border-gray-300'">
              <span class="text-sm font-medium" :class="currentStep >= 2 ? 'text-blue-600' : 'text-gray-500'">2</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Step 1: Profile Information -->
      <div v-if="currentStep === 1">
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ t('onboarding.step1.title') }}</h1>
          <p class="text-gray-600">{{ t('onboarding.step1.subtitle') }}</p>
        </div>
        
        <form @submit.prevent="handleProfileSubmit" class="space-y-6">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">{{ t('onboarding.step1.firstName') }}</label>
              <input
                v-model="formData.first_name"
                type="text"
                required
                class="w-full px-4 py-2 rounded border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                :placeholder="t('onboarding.step1.firstNamePlaceholder')"
              />
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">{{ t('onboarding.step1.lastName') }}</label>
              <input
                v-model="formData.last_name"
                type="text"
                required
                class="w-full px-4 py-2 rounded border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                :placeholder="t('onboarding.step1.lastNamePlaceholder')"
              />
            </div>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">{{ t('onboarding.step1.phone') }}</label>
            <input
              v-model="formData.phone"
              type="tel"
              required
              class="w-full px-4 py-2 rounded border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              :placeholder="t('onboarding.step1.phonePlaceholder')"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">{{ t('onboarding.step1.email') }}</label>
            <input
              v-model="formData.email"
              type="email"
              required
              class="w-full px-4 py-2 rounded border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              :placeholder="t('onboarding.step1.emailPlaceholder')"
            />
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">{{ t('onboarding.step1.birthdate') }}</label>
            <input
              v-model="formData.birthdate"
              type="date"
              required
              class="w-full px-4 py-2 rounded border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">{{ t('onboarding.step1.company') }}</label>
            <input
              v-model="formData.company"
              type="text"
              class="w-full px-4 py-2 rounded border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
              :placeholder="t('onboarding.step1.companyPlaceholder')"
            />
          </div>

          <button
            type="submit"
            class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded shadow transition"
            :disabled="loading"
          >
            {{ loading ? t('onboarding.step1.saving') : t('onboarding.step1.continue') }}
          </button>
        </form>
      </div>

      <!-- Step 2: Service Selection -->
      <div v-if="currentStep === 2">
        <div class="text-center mb-8">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ t('onboarding.step2.title') }}</h1>
          <p class="text-gray-600">{{ t('onboarding.step2.subtitle') }}</p>
        </div>
        
        <form @submit.prevent="handleServiceSubmit" class="space-y-6">
          <div class="space-y-4">
            <label class="flex items-center p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                   :class="selectedService === 'inmigracion' ? 'border-blue-600 bg-blue-50' : ''">
              <input
                type="radio"
                v-model="selectedService"
                value="inmigracion"
                class="mr-3 text-blue-600 focus:ring-blue-500"
                required
              />
              <div>
                <div class="font-medium text-gray-900">{{ t('onboarding.step2.immigration.title') }}</div>
                <div class="text-sm text-gray-600">{{ t('onboarding.step2.immigration.description') }}</div>
              </div>
            </label>

            <label class="flex items-center p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                   :class="selectedService === 'inversion' ? 'border-blue-600 bg-blue-50' : ''">
              <input
                type="radio"
                v-model="selectedService"
                value="inversion"
                class="mr-3 text-blue-600 focus:ring-blue-500"
                required
              />
              <div>
                <div class="font-medium text-gray-900">{{ t('onboarding.step2.investment.title') }}</div>
                <div class="text-sm text-gray-600">{{ t('onboarding.step2.investment.description') }}</div>
              </div>
            </label>

            <label class="flex items-center p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                   :class="selectedService === 'ambas' ? 'border-blue-600 bg-blue-50' : ''">
              <input
                type="radio"
                v-model="selectedService"
                value="ambas"
                class="mr-3 text-blue-600 focus:ring-blue-500"
                required
              />
              <div>
                <div class="font-medium text-gray-900">{{ t('onboarding.step2.both.title') }}</div>
                <div class="text-sm text-gray-600">{{ t('onboarding.step2.both.description') }}</div>
              </div>
            </label>
          </div>

          <button
            type="submit"
            class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded shadow transition"
            :disabled="loading || !selectedService"
          >
            {{ loading ? t('onboarding.step2.saving') : t('onboarding.step2.complete') }}
          </button>
        </form>
      </div>
        </div>
      </div>
    </div>
  </div>
</template>
