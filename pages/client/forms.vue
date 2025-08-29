<script setup>
import ClientSidebar from '~/components/client/ClientSidebar.vue'
import ClientNavbar from '~/components/client/ClientNavbar.vue'
import { inject } from 'vue'

const supabase = useSupabaseClient()
const user = useSupabaseUser()
const { t, locale } = useI18n()

definePageMeta({
  layout: 'client',
  middleware: 'client'
})

const loading = ref(false)
const currentFormIndex = ref(0)
const clientServices = ref([])
const forms = ref([])
const currentForm = ref(null)
const currentQuestions = ref([])
const formAnswers = ref({})
const isMobile = inject('isMobile', ref(false))

// Get mobile menu functions from layout
const openMobileMenu = inject('openMobileMenu', () => {})
const closeMobileMenu = inject('closeMobileMenu', () => {})

// Fetch client services and forms when component mounts
onMounted(async () => {
  try {
    loading.value = true
    
    // Get client ID from user email
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select('id')
      .eq('email', user.value.email)
      .single()

    if (clientError) {
      console.error('Error fetching client:', clientError)
      navigateTo('/not-authorized')
      return
    }

    // Fetch client services with service details
    const { data: services, error: servicesError } = await supabase
      .from('client_services')
      .select(`
        *,
        service:services (
          id,
          name,
          description,
          form
        )
      `)
      .eq('client', client.id)
      .order('service', { ascending: true })

    if (servicesError) {
      console.error('Error fetching client services:', servicesError)
      return
    }

    clientServices.value = services.filter(s => s.service && s.service.form)
    
    // If no services with forms, redirect to onboarding
    if (clientServices.value.length === 0) {
      navigateTo('/client/onboarding')
      return
    }

    // Load the first form
    await loadForm(0)
  } catch (error) {
    console.error('Error in onMounted:', error)
    navigateTo('/not-authorized')
  } finally {
    loading.value = false
  }
})

const loadForm = async (formIndex) => {
  try {
    loading.value = true
    currentFormIndex.value = formIndex
    
    const service = clientServices.value[formIndex]
    if (!service || !service.service || !service.service.form) {
      console.error('No form found for service:', service)
      return
    }

    // Fetch form details
    const { data: formData, error: formError } = await supabase
      .from('forms')
      .select('*')
      .eq('id', service.service.form)
      .single()

    if (formError) {
      console.error('Error fetching form:', formError)
      return
    }

    currentForm.value = formData

    // Fetch questions for this form
    const { data: questionsData, error: questionsError } = await supabase
      .from('questions')
      .select('*')
      .eq('form', service.service.form)
      .order('order', { ascending: true })

    if (questionsError) {
      console.error('Error fetching questions:', questionsError)
      return
    }

    currentQuestions.value = questionsData

    // Fetch existing form results for this client and form
    const { data: resultsData, error: resultsError } = await supabase
      .from('form_results')
      .select('*')
      .eq('client', service.client)
      .eq('form', service.service.form)

    if (resultsError) {
      console.error('Error fetching form results:', resultsError)
      return
    }

    // Initialize form answers with existing results or defaults
    formAnswers.value = currentQuestions.value.reduce((acc, question) => {
      const existingResult = resultsData.find(r => r.question === question.id)
      if (existingResult) {
        if (question.type === 'check' || question.type === 'multiple') {
          try {
            acc[question.id] = JSON.parse(existingResult.answer || '[]')
          } catch (e) {
            acc[question.id] = question.type === 'multiple' ? [] : false
          }
        } else {
          acc[question.id] = existingResult.answer
        }
      } else {
        acc[question.id] = question.type === 'multiple' ? [] : 
                          question.type === 'check' ? false : ''
      }
      return acc
    }, {})
  } catch (error) {
    console.error('Error loading form:', error)
  } finally {
    loading.value = false
  }
}

const handleFormSubmit = async () => {
  try {
    loading.value = true
    
    const service = clientServices.value[currentFormIndex.value]
    if (!service || !currentForm.value) return

    // Prepare form result data
    const formResultData = Object.entries(formAnswers.value).map(([questionId, answer]) => ({
      client: service.client,
      form: currentForm.value.id,
      question: parseInt(questionId),
      answer: typeof answer === 'object' ? JSON.stringify(answer) : String(answer ?? ''),
      created_at: new Date().toISOString()
    }))

    // Delete existing results for this client and form
    const { error: deleteError } = await supabase
      .from('form_results')
      .delete()
      .eq('client', service.client)
      .eq('form', currentForm.value.id)

    if (deleteError) {
      console.error('Error deleting existing form results:', deleteError)
      return
    }

    // Insert new results
    const { error: saveError } = await supabase
      .from('form_results')
      .insert(formResultData)

    if (saveError) {
      console.error('Error saving form results:', saveError)
      return
    }

    // Create log entry for form completion
    const logNotes = `Formulario "${currentForm.value.name}" completado por el cliente. Servicio: ${service.service.name}.`
    const { error: logError } = await supabase
      .from('logs')
      .insert({
        client: service.client,
        user: user.value.id,
        stage: service.stage,
        substage: service.substage,
        service: service.service.id,
        status: 'completed',
        notes: logNotes,
        form: currentForm.value.id
      })

    if (logError) {
      console.error('Error creating form completion log:', logError)
      // Don't throw error here to avoid blocking the user flow
    }

    // Move to next form or complete
    if (currentFormIndex.value < clientServices.value.length - 1) {
      await loadForm(currentFormIndex.value + 1)
    } else {
      // All forms completed, redirect to thank you page
      navigateTo('/client/thankyou')
    }
  } catch (error) {
    console.error('Error submitting form:', error)
    alert(error.message)
  } finally {
    loading.value = false
  }
}

const goToPreviousForm = async () => {
  if (currentFormIndex.value > 0) {
    await loadForm(currentFormIndex.value - 1)
  }
}

const goToNextForm = async () => {
  if (currentFormIndex.value < clientServices.value.length - 1) {
    await loadForm(currentFormIndex.value + 1)
  }
}

const getProgressPercentage = () => {
  if (clientServices.value.length === 0) return 0
  return ((currentFormIndex.value + 1) / clientServices.value.length) * 100
}

// Translation mapping for common Spanish form content to English
const translateFormContent = (text) => {
  if (!text) return text
  
  const translations = {
    // Form Titles
    'Perfilamiento Migración': t('formTranslations.titles.migrationProfiling'),
    'Perfilamiento Inversión': t('formTranslations.titles.investmentProfiling'),
    
    // Questions
    '¿Quieres residir legalmente en México?': t('formTranslations.questions.residence'),
    '¿Por qué?': t('formTranslations.questions.whyResidence'),
    '¿Has estado en México antes?': t('formTranslations.questions.beenToMexico'),
    '¿Has tenido alguna vez una condición de estancia en México?': t('formTranslations.questions.irregularStatus'),
    '¿Has obtenido alguna vez una visa mexicana?': t('formTranslations.questions.mexicanVisa'),
    '¿Quieres trabajar en México?': t('formTranslations.questions.workInMexico'),
    '¿Cuentas con Visa Americana?': t('formTranslations.questions.americanVisa'),
    '¿Dónde recibes tus ingresos y dónde los declaras?': t('formTranslations.questions.incomeDeclaration'),
    '¿Dónde vives actualmente?': t('formTranslations.questions.currentResidence'),
    '¿A qué te dedicas?': t('formTranslations.questions.occupation'),
    
    // Property search questions
    '¿En qué tipo de propiedad estás interesado?': t('formTranslations.questions.propertyInterest'),
    '¿Qué tipo de inmueble estás buscando?': t('formTranslations.questions.propertyType'),
    '¿En qué rango de costo estás buscando el inmueble? En MXN': t('formTranslations.questions.costRange'),
    
    // Options
    'Unidad familiar': t('formTranslations.options.familyUnit'),
    'Trabajo': t('formTranslations.options.yes'),
    'Inversión': t('formTranslations.options.investment'),
    'Retirado/pensión': t('formTranslations.options.retirement'),
    'Segunda casa': t('formTranslations.options.secondHome'),
    'Me encuentro de manera irregular': t('formTranslations.options.irregularSituation'),
    'Obtuve una visa mexicana': t('formTranslations.options.obtainedVisa'),
    'Visa Americana': t('formTranslations.options.yes'),
    
    // Irregular status options
    'Temporal': t('formTranslations.options.temporal'),
    'Permanente': t('formTranslations.options.permanent'),
    'Fronterizo': t('formTranslations.options.border'),
    'Refugiado': t('formTranslations.options.refugee'),
    
    // Property search options
    'Venta': t('formTranslations.options.sale'),
    'Renta': t('formTranslations.options.rent'),
    'Departamento': t('formTranslations.options.apartment'),
    'Casa': t('formTranslations.options.house'),
    'Terreno': t('formTranslations.options.land'),
    'Comercial': t('formTranslations.options.commercial'),
    'Industrial': t('formTranslations.options.industrial'),
    '<$1M': t('formTranslations.options.lessThan1M'),
    '$1M-$3M': t('formTranslations.options.oneToThreeM'),
    '$3M-$5M': t('formTranslations.options.threeToFiveM'),
    '$5M-$10M': t('formTranslations.options.fiveToTenM'),
    '>$10M': t('formTranslations.options.moreThan10M'),
    
    // Placeholders/Names - Always translate these to show "Yes/Si"
    'Residencia México': t('formTranslations.options.yes'),
    'Estancia en México': t('formTranslations.options.yes'),
    'Razón': t('formTranslations.placeholders.reason'),
    'Si': t('formTranslations.options.yes'),
    'Confirmar': t('formTranslations.options.yes'),
    'Acepto': t('formTranslations.options.yes'),
    'Estoy de acuerdo': t('formTranslations.options.yes')
  }
  
  return translations[text] || text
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
        :title="t('clientForms.title')"
      />
      
      <!-- Content Area -->
      <div class="flex-1 bg-gray-50 flex items-center justify-center px-2 sm:px-4 py-4 sm:py-8 transition-all duration-300"
           :class="isMobile ? 'mt-16' : 'mt-16'">
        <div class="w-full max-w-2xl bg-white rounded-lg shadow-lg p-4 sm:p-6 lg:p-8 mx-2 sm:mx-4">
          <!-- Progress indicator -->
          <div class="mb-6 sm:mb-8">
            <div class="flex items-center justify-between mb-2 px-1">
              <span class="text-xs sm:text-sm font-medium text-gray-700">
                {{ t('clientForms.progress', { current: currentFormIndex + 1, total: clientServices.length }) }}
              </span>
              <span class="text-xs sm:text-sm font-medium text-blue-600">
                {{ Math.round(getProgressPercentage()) }}%
              </span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div 
                class="bg-blue-600 h-2 rounded-full transition-all duration-500"
                :style="{ width: getProgressPercentage() + '%' }"
              ></div>
            </div>
          </div>

          <!-- Form Navigation -->
          <div class="flex flex-col sm:flex-row items-center justify-between mb-6 gap-4">
            <button
              v-if="currentFormIndex > 0"
              @click="goToPreviousForm"
              class="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-800 transition-colors text-sm sm:text-base"
              :disabled="loading"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
              </svg>
              <span class="hidden sm:inline">{{ t('clientForms.previous') }}</span>
            </button>
            <div v-else class="w-16 sm:w-20"></div>

            <div class="text-center order-first sm:order-none">
              <h1 class="text-xl sm:text-2xl font-bold text-gray-900 px-2">
                {{ translateFormContent(currentForm?.name) || t('clientForms.loading') }}
              </h1>
            </div>

            <button
              v-if="currentFormIndex < clientServices.length - 1"
              @click="goToNextForm"
              class="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-800 transition-colors text-sm sm:text-base"
              :disabled="loading"
            >
              <span class="hidden sm:inline">{{ t('clientForms.next') }}</span>
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path>
              </svg>
            </button>
            <div v-else class="w-16 sm:w-20"></div>
          </div>

          <!-- Loading State -->
          <div v-if="loading" class="text-center py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p class="text-gray-600 mt-4">{{ t('clientForms.loading') }}</p>
          </div>

          <!-- Form Content -->
          <div v-else-if="currentForm && currentQuestions.length > 0">
            <form @submit.prevent="handleFormSubmit" class="space-y-6">
              <!-- Questions -->
              <div v-for="question in currentQuestions" :key="question.id" class="space-y-3">
                <label :for="`q-${question.id}`" class="block text-sm font-medium text-gray-700 break-words">
                  {{ translateFormContent(question.question) }}
                </label>
                
                <!-- Text Input -->
                <input
                  v-if="question.type === 'text'"
                  :id="`q-${question.id}`"
                  v-model="formAnswers[question.id]"
                  type="text"
                  required
                  class="w-full px-4 py-2 rounded border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  :placeholder="t('clientForms.textPlaceholder')"
                />
                
                <!-- Number Input -->
                <input
                  v-if="question.type === 'num'"
                  :id="`q-${question.id}`"
                  v-model.number="formAnswers[question.id]"
                  type="number"
                  required
                  class="w-full px-4 py-2 rounded border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent"
                  :placeholder="t('clientForms.numberPlaceholder')"
                />
                
                <!-- Checkbox Input -->
                <div v-if="question.type === 'check'" class="flex items-center">
                  <input
                    :id="`q-${question.id}`"
                    v-model="formAnswers[question.id]"
                    type="checkbox"
                    class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <label :for="`q-${question.id}`" class="ml-2 text-sm text-gray-700">
                    {{ translateFormContent(question.name) || t('clientForms.confirm') }}
                  </label>
                </div>
                
                <!-- Radio Group (Single Option) -->
                <div v-if="question.type === 'option'" class="space-y-2">
                  <div v-for="option in (question.options || '').split(',').map(opt => opt.trim())" :key="option" class="flex items-start">
                    <input
                      :id="`q-${question.id}-${option}`"
                      v-model="formAnswers[question.id]"
                      type="radio"
                      :value="option"
                      required
                      class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 mt-0.5 flex-shrink-0"
                    />
                    <label :for="`q-${question.id}-${option}`" class="ml-2 text-sm text-gray-700 break-words leading-relaxed">
                      {{ translateFormContent(option) }}
                    </label>
                  </div>
                </div>
                
                <!-- Checkbox Group (Multiple Options) -->
                <div v-if="question.type === 'multiple'" class="space-y-2">
                  <div v-for="option in (question.options || '').split(',').map(opt => opt.trim())" :key="option" class="flex items-start">
                    <input
                      :id="`q-${question.id}-${option}`"
                      v-model="formAnswers[question.id]"
                      type="checkbox"
                      :value="option"
                      class="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-0.5 flex-shrink-0"
                    />
                    <label :for="`q-${question.id}-${option}`" class="ml-2 text-sm text-gray-700 break-words leading-relaxed">
                      {{ translateFormContent(option) }}
                    </label>
                  </div>
                </div>
              </div>

              <!-- Submit Button -->
              <div class="pt-4 sm:pt-6 border-t border-gray-200">
                <button
                  type="submit"
                  class="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded shadow transition text-sm sm:text-base"
                  :disabled="loading"
                >
                  {{ loading ? t('clientForms.saving') : 
                     currentFormIndex < clientServices.length - 1 ? t('clientForms.saveAndContinue') : t('clientForms.complete') }}
                </button>
              </div>
            </form>
          </div>

          <!-- No Form Available -->
          <div v-else class="text-center py-12">
            <div class="text-gray-500 text-lg mb-4">{{ t('clientForms.noFormAvailable') }}</div>
            <NuxtLink 
              to="/client/onboarding"
              class="text-blue-600 hover:text-blue-700 font-medium"
            >
              {{ t('clientForms.goToOnboarding') }}
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Mobile-specific styles to prevent horizontal overflow */
@media (max-width: 640px) {
  .max-w-2xl {
    max-width: calc(100vw - 1rem);
  }
  
  /* Ensure form inputs don't overflow */
  input[type="text"],
  input[type="number"] {
    max-width: 100%;
    box-sizing: border-box;
  }
  
  /* Ensure labels wrap properly */
  label {
    word-wrap: break-word;
    overflow-wrap: break-word;
  }
}
</style>
