<template>
    <v-dialog
      :model-value="isOpen"
      @update:model-value="$emit('update:is-open', $event)"
      max-width="800px"
      persistent
    >
      <v-card class="rounded-lg">
        <v-card-title class="px-6 py-4 rounded-t-lg">
          <span class="text-lg font-semibold">{{ form?.name || 'Completar Formulario' }}</span>
        </v-card-title>
        <v-card-text class="px-6 py-4 max-h-[60vh] overflow-y-auto">
          <div class="space-y-6">
            <div v-if="form?.description">
              <p>{{ form.description }}</p>
            </div>
            
            <!-- Render Questions -->
            <div v-for="question in questions" :key="question.id" class="py-3 border-b last:border-b-0">
              <label :for="`q-${question.id}`" class="block text-sm font-medium mb-2">{{ question.question }}</label>
              
              <!-- Text Input -->
              <v-text-field
                v-if="question.type === 'text'"
                :id="`q-${question.id}`"
                v-model="formAnswers[question.id]"
                variant="outlined"
                density="comfortable"
              />
              
              <!-- Number Input -->
              <v-text-field
                v-if="question.type === 'num'"
                :id="`q-${question.id}`"
                v-model.number="formAnswers[question.id]"
                type="number"
                variant="outlined"
                density="comfortable"
              />
              
              <!-- Checkbox Input -->
              <v-checkbox
                v-if="question.type === 'check'"
                :id="`q-${question.id}`"
                v-model="formAnswers[question.id]"
                :label="question.name || 'Confirmar'"
                density="comfortable"
              />
              
              <!-- Radio Group (Single Option) -->
              <v-select
                v-if="question.type === 'option'"
                v-model="formAnswers[question.id]"
                :id="`q-${question.id}`"
                :items="(question.options || '').split(',').map(opt => opt.trim())"
                variant="outlined"
                density="comfortable"
                :label="question.name || 'Selecciona una opción'"
              />
              
              <!-- Checkbox Group (Multiple Options) -->
              <div v-if="question.type === 'multiple'" class="space-y-1">
                <v-checkbox
                  v-for="option in (question.options || '').split(',')" 
                  :key="option.trim()"
                  v-model="formAnswers[question.id]" 
                  :label="option.trim()"
                  :value="option.trim()"
                  multiple
                  density="comfortable"
                  hide-details
                ></v-checkbox>
              </div>
            </div>
          </div>
        </v-card-text>
        <v-card-actions class="px-6 py-4 rounded-b-lg">
          <v-spacer />
          <v-btn
            variant="text"
            @click="close"
            class="text-gray-700"
          >
            Cancelar
          </v-btn>
          <v-btn
            color="primary"
            @click="saveFormResults"
            class="bg-blue-600 hover:bg-blue-700"
          >
            Guardar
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
    },
    clientService: {
      type: Object,
      default: null
    },
    formId: {
      type: Number,
      required: true
    },
    stage: {
      type: Number,
      required: true
    },
    substage: {
      type: Number,
      required: true
    },
    shouldUpdateSubstage: {
      type: Boolean,
      default: false
    }
  })
  
  const emit = defineEmits(['update:is-open', 'save'])
  const supabase = useSupabaseClient()
  
  const form = ref(null)
  const questions = ref([])
  const formAnswers = ref({})
  
  const loadFormData = async () => {
    try {
      // Fetch Form and its Questions
      const { data: formData, error: formError } = await supabase
        .from('forms')
        .select(`
          id,
          name,
          description,
          Question:questions (
            id,
            question,
            type,
            name,
            options,
            order
          )
        `)
        .eq('id', props.formId)
        .single()
  
      if (formError) {
        console.error('Error fetching form:', formError)
        return
      }
      console.log('Form data loaded successfully:', formData)
  
      if (!formData || !formData.Question) {
        console.error(`Failed to fetch form or questions for ID: ${props.formId}`)
        return
      }
  
      form.value = { 
        id: formData.id, 
        name: formData.name, 
        description: formData.description 
      }
      questions.value = formData.Question.sort((a, b) => a.order - b.order)
  
      // Fetch existing FormResults for this client and form
      const { data: resultsData, error: resultsError } = await supabase
        .from('form_results')
        .select('*')
        .eq('client', props.client.id)
        .eq('form', props.formId)
  
      if (resultsError) {
        console.error('Error fetching form results:', resultsError)
        return
      }
      console.log('Form results loaded successfully:', resultsData)
  
      // Process results into a lookup map { questionId: answer }
      const currentFormResults = (resultsData || []).reduce((acc, result) => {
        if (result.question) {
          acc[result.question] = result.answer
        }
        return acc
      }, {})
  
      // Initialize formAnswers based on existing results or defaults
      formAnswers.value = questions.value.reduce((acc, q) => {
        acc[q.id] = currentFormResults[q.id] || null
        if (q.type === 'check' || q.type === 'multiple') {
          try {
            acc[q.id] = JSON.parse(currentFormResults[q.id] || '[]')
          } catch (e) { 
            acc[q.id] = q.type === 'multiple' ? [] : false
          }          
        }
        return acc
      }, {})
    } catch (error) {
      console.error('Error loading form data:', error)
    }
  }
  
  const close = () => {
    emit('update:is-open', false)
  }
  
  const saveFormResults = async () => {
    try {
      // 1. Prepare FormResult data
      const formResultData = Object.entries(formAnswers.value).map(([questionId, answer]) => ({
        client: props.client.id,
        form: props.formId,
        question: parseInt(questionId),
        answer: typeof answer === 'object' ? JSON.stringify(answer) : String(answer ?? ''),
        created_at: new Date().toISOString()
      }))
  
      // 2. Save FormResult data
      // First, delete existing results for this client and form
      const { error: deleteError } = await supabase
        .from('form_results')
        .delete()
        .eq('client', props.client.id)
        .eq('form', props.formId)

      if (deleteError) {
        console.error('Error deleting existing form results:', deleteError)
        return
      }
      console.log('Existing form results deleted successfully')

      // Then insert new results
      const { data: savedResults, error: saveError } = await supabase
        .from('form_results')
        .insert(formResultData)
        .select()

      if (saveError) {
        console.error('Error saving form results:', saveError)
        return
      }
      console.log('Form results saved successfully:', savedResults)

      // 3. Create Log entry
      const logNotes = `Formulario "${form.value.name}" completado.`
      const { data: newLog, error: logError } = await supabase
        .from('logs')
        .insert({
          client: props.client.id,
          stage: props.stage,
          substage: props.substage,
          status: 'completed',
          notes: logNotes
        })
        .select()
        .single()

      if (logError) {
        console.error('Error creating log:', logError)
        return
      }
      console.log('Log created successfully:', newLog)

      // 4. Update client_service stage and substage only if shouldUpdateSubstage is true
      if (props.shouldUpdateSubstage && props.clientService) {
        console.log('Updating client_service stage and substage:', {
          clientServiceId: props.clientService.id,
          stage: props.stage,
          substage: props.substage
        })
        
        const { data: updatedClientService, error: updateError } = await supabase
          .from('client_services')
          .update({
            stage: props.stage,
            substage: props.substage
          })
          .eq('id', props.clientService.id)
          .select()

        if (updateError) {
          console.error('Error updating client_service:', updateError)
          return
        }
        console.log('Client service updated successfully:', updatedClientService)
      }

      emit('save', newLog)
      close()
    } catch (error) {
      console.error('Error saving form results:', error)
    }
  }

  // Load form data when modal opens
  watch(() => props.isOpen, async (newValue) => {
    if (newValue) {
      await loadFormData()
    }
  })
  </script>