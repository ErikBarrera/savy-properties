<template>
    <v-dialog
      :model-value="isOpen"
      @update:model-value="$emit('update:is-open', $event)"
      max-width="800px"
    >
      <v-card class="rounded-lg">
        <v-card-title class="px-6 py-4 rounded-t-lg flex items-center gap-2">
          <template v-if="showingResults">
            <v-btn
              icon="mdi-arrow-left"
              variant="text"
              size="small"
              @click="backToList"
            />
          </template>
          <span class="text-lg font-semibold">
            {{ showingResults ? 'Resultados Formulario' : 'Lista de Resultados Formulario' }}
          </span>
        </v-card-title>
  
        <v-card-text class="px-6 py-4">
          <!-- List View -->
          <div v-if="!showingResults" class="space-y-4">
            <div v-if="isLoading" class="text-center py-4">
              Cargando resultados de formulario...
            </div>
            <div v-else-if="!formResults.length" class="text-center py-4">
              No se encontraron resultados de formulario para este cliente.
            </div>
            <template v-else>
              <div
                v-for="result in formResults"
                :key="result.form"
                class="p-4 rounded-lg cursor-pointer"
                @click="viewResult(result)"
              >
                <div class="flex justify-between items-center">
                  <div>
                    <h3 class="font-medium">{{ result.Form.name }}</h3>
                    <p class="text-sm">
                      {{ result.questionCount }} preguntas respondidas
                    </p>
                    <p class="text-sm">
                      Enviado: {{ new Date(result.created).toLocaleString() }}
                    </p>
                  </div>
                  <v-icon size="small">mdi-chevron-right</v-icon>
                </div>
              </div>
            </template>
          </div>
  
          <!-- Results View -->
          <div v-else class="space-y-6">
            <div v-if="isLoading" class="text-center py-4">
              Cargando detalles del resultado...
            </div>
            <template v-else>
              <div class="mb-4">
                <h2 class="text-xl font-semibold">{{ selectedForm?.name }}</h2>
                <p v-if="selectedForm?.description" class="mt-1">
                  {{ selectedForm.description }}
                </p>
                <p class="text-sm mt-2">
                  Enviado: {{ new Date(selectedResult?.created).toLocaleString() }}
                </p>
              </div>
              <div class="border-t my-4"></div>
              <div class="space-y-6">
                <div v-for="question in questions" :key="question.id" class="space-y-2">
                  <h3 class="font-medium">{{ question.question }}</h3>
                  <p class="whitespace-pre-wrap">
                    {{ getAnswerForQuestion(question.id) }}
                  </p>
                  <div class="border-b"></div>
                </div>
              </div>
            </template>
          </div>
        </v-card-text>
  
        <v-card-actions class="px-6 py-4 rounded-b-lg">
          <v-spacer />
          <v-btn
            variant="text"
            @click="$emit('close')"
          >
            Cerrar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </template>
  
  <script setup>
  import { ref, watch } from 'vue'
  import { useSupabaseClient } from '#imports'
  
  const props = defineProps({
    isOpen: {
      type: Boolean,
      required: true
    },
    client: {
      type: Object,
      required: true
    }
  })
  
  const emit = defineEmits(['update:is-open', 'close'])
  
  const supabase = useSupabaseClient()
  const isLoading = ref(true)
  const formResults = ref([])
  const showingResults = ref(false)
  const selectedResult = ref(null)
  const selectedForm = ref(null)
  const questions = ref([])
  const answers = ref({})
  
  const loadFormResults = async () => {
    isLoading.value = true
    try {
      console.log('Loading form results for client:', props.client.id)
      
      const { data: results, error } = await supabase
        .from('form_results')
        .select(`
          *,
          Form:forms (
            id,
            name,
            description
          )
        `)
        .eq('client', props.client.id)
        .order('created_at', { ascending: false })

      if (error) throw error
      
      console.log('Form results loaded:', results)
      
      // Group results by form
      const groupedResults = results.reduce((acc, result) => {
        if (!acc[result.form]) {
          acc[result.form] = {
            id: result.id,
            form: result.form,
            Form: result.Form,
            created: result.created_at,
            questionCount: 0
          }
        }
        acc[result.form].questionCount++
        return acc
      }, {})
      
      formResults.value = Object.values(groupedResults)
    } catch (error) {
      console.error('Error loading form results:', error)
      formResults.value = []
    } finally {
      isLoading.value = false
    }
  }
  
  const viewResult = async (result) => {
    isLoading.value = true
    try {
      console.log('Viewing result:', result)
      
      // Get the form details
      const { data: formData, error: formError } = await supabase
        .from('forms')
        .select('*')
        .eq('id', result.form)
        .single()

      if (formError) throw formError
      selectedForm.value = formData
      console.log('Form details:', selectedForm.value)
      
      // Get the questions for this form
      const { data: questionsData, error: questionsError } = await supabase
        .from('questions')
        .select('*')
        .eq('form', result.form)
        .order('order', { ascending: true })

      if (questionsError) throw questionsError
      questions.value = questionsData
      console.log('Questions loaded:', questions.value)
      
      // Get all form results for this form and client
      const { data: formResultsData, error: formResultsError } = await supabase
        .from('form_results')
        .select('*')
        .eq('client', props.client.id)
        .eq('form', result.form)

      if (formResultsError) throw formResultsError
      console.log('Form results for this form:', formResultsData)
      
      // Create a map of question IDs to answers
      answers.value = formResultsData.reduce((acc, fr) => {
        if (fr.question) {
          acc[fr.question] = fr.answer
        }
        return acc
      }, {})
      console.log('Answers map:', answers.value)
      
      selectedResult.value = result
      showingResults.value = true
    } catch (error) {
      console.error('Error loading result details:', error)
    } finally {
      isLoading.value = false
    }
  }
  
  const getAnswerForQuestion = (questionId) => {
    const answer = answers.value[questionId]
    if (!answer) return 'No answer provided'
    
    try {
      // Try to parse JSON for multiple choice answers
      const parsed = JSON.parse(answer)
      return Array.isArray(parsed) ? parsed.join(', ') : parsed
    } catch (e) {
      return answer
    }
  }
  
  const backToList = () => {
    showingResults.value = false
    selectedResult.value = null
    selectedForm.value = null
    questions.value = []
    answers.value = {}
  }
  
  watch(() => props.isOpen, async (newValue) => {
    if (newValue) {
      showingResults.value = false
      selectedResult.value = null
      selectedForm.value = null
      questions.value = []
      answers.value = {}
      await loadFormResults()
    }
  }, { immediate: true })
  </script> 