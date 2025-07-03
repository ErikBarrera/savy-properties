<template>
    <v-dialog
      :model-value="isOpen"
      @update:model-value="$emit('update:is-open', $event)"
      max-width="800px"
    >
      <v-card class="rounded-lg">
        <v-card-title class="px-6 py-4 rounded-t-lg">
          <span class="text-lg font-semibold ">
            {{ form.id ? 'Edit Form' : 'New Form' }}
          </span>
        </v-card-title>
  
        <v-card-text class="px-6 py-4">
          <div class="grid gap-4">
            <!-- Form Name -->
            <div>
              <v-text-field
                v-model="formData.name"
                label="Nombre Formulario"
                variant="outlined"
                density="comfortable"
                :rules="[v => !!v || 'Nombre Formulario es requerido']"
                required
              />
            </div>
  
            <!-- Description -->
            <div>
              <v-textarea
                v-model="formData.description"
                label="Descripción"
                variant="outlined"
                density="comfortable"
                rows="2"
              />
            </div>
  
            <!-- Questions Section -->
            <div class="mt-4">
              <div class="flex justify-between items-center mb-4">
                <h3 class="text-lg font-semibold">Preguntas</h3>
                <v-btn
                  color="primary"
                  size="small"
                  prepend-icon="mdi-plus"
                  @click="addQuestion"
                  class="bg-blue-600 hover:bg-blue-700"
                >
                  Pregunta
                </v-btn>
              </div>
  
              <!-- Draggable Questions List -->
              <draggable
                v-model="questionsData"
                item-key="id"
                handle=".drag-handle"
                @end="updateQuestionOrder"
                class="space-y-3"
                :animation="150"
              >
                <template #item="{ element, index }">
                  <div class="p-4 rounded-lg">
                    <div class="flex items-start gap-4">
                      <v-icon
                        size="20"
                        class="drag-handle cursor-move text-gray-400 mt-4"
                      >
                        mdi-drag
                      </v-icon>
                      
                      <div class="flex-grow">
                        <v-text-field
                          v-model="element.name"
                          label="Nombre Pregunta"
                          variant="outlined"
                          density="comfortable"
                          class="mb-2"
                        />
                        <v-textarea
                          v-model="element.question"
                          label="Texto Pregunta"
                          variant="outlined"
                          density="comfortable"
                          rows="2"
                        />
                        <v-select
                          v-model="element.type"
                          label="Tipo de Pregunta"
                          :items="[
                            { title: 'Número', value: 'num' },
                            { title: 'Texto', value: 'text' },
                            { title: 'Checkbox', value: 'check' },
                            { title: 'Opción Múltiple', value: 'multiple' },
                            { title: 'Opción Única', value: 'option' }
                          ]"
                          variant="outlined"
                          density="comfortable"
                          class="mt-2"
                        />
                        <v-textarea
                          v-if="element.type === 'option' || element.type === 'multiple'"
                          v-model="element.options"
                          label="Opciones (separadas por coma)"
                          variant="outlined"
                          density="comfortable"
                          rows="2"
                          class="mt-2"
                          hint="Ingrese las opciones separadas por coma"
                          persistent-hint
                        />
                      </div>
  
                      <v-btn
                        icon="mdi-delete"
                        variant="text"
                        size="small"
                        color="error"
                        class="mt-2"
                        @click="removeQuestion(index)"
                      />
                    </div>
                  </div>
                </template>
              </draggable>
            </div>
          </div>
        </v-card-text>
  
        <v-card-actions class="px-6 py-4 rounded-b-lg">
          <v-spacer />
          <v-btn
            variant="text"
            @click="$emit('close')"
            class="text-gray-700"
          >
            Cancelar
          </v-btn>
          <v-btn
            color="primary"
            @click="save"
            :loading="isSaving"
            class="bg-blue-600 hover:bg-blue-700"
          >
            Save
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </template>
  
  <script setup>
  import { ref, watch } from 'vue'
  import draggable from 'vuedraggable'
  import { useSupabaseClient } from '#imports'
  
  const props = defineProps({
    isOpen: {
      type: Boolean,
      required: true
    },
    form: {
      type: Object,
      required: true
    },
    questions: {
      type: Array,
      default: () => []
    }
  })
  
  const emit = defineEmits(['update:is-open', 'close', 'save'])
  const supabase = useSupabaseClient()
  
  const formData = ref({ ...props.form }) 
  const questionsData = ref([...props.questions])
  const isSaving = ref(false)
  
  watch(() => props.form, (newForm) => {
    formData.value = { ...newForm }
  }, { deep: true })
  
  watch(() => props.questions, (newQuestions) => {
    questionsData.value = [...newQuestions]
  }, { deep: true })
  
  const addQuestion = () => {
    questionsData.value.push({
      id: `temp_${Date.now()}`, // Temporary ID for new questions
      name: '',
      question: '',
      form: formData.value.id,
      order: questionsData.value.length,
      type: 'text', // Default type
      options: '' // Default empty options
    })
  }
  
  const removeQuestion = (index) => {
    questionsData.value.splice(index, 1)
    updateQuestionOrder()
  }
  
  const updateQuestionOrder = () => {
    questionsData.value = questionsData.value.map((q, index) => ({
      ...q,
      order: index
    }))
  }
  
  const save = async () => {
    isSaving.value = true
    try {
      let finalFormId = formData.value.id

      // 1. Save or Create the Form
      if (finalFormId) {
        // Update existing form
        const { id, actions, _count, questionCount, questions, ...updateData } = formData.value
        const { error } = await supabase
          .from('forms')
          .update(updateData)
          .eq('id', id)

        if (error) throw error
      } else {
        // Create new form
        const { id, actions, _count, questionCount, questions, ...newFormData } = formData.value
        const { data, error } = await supabase
          .from('forms')
          .insert([newFormData])
          .select()
          .single()

        if (error) throw error
        finalFormId = data.id
      }

      // 2. Save Questions
      if (questionsData.value && questionsData.value.length > 0) {
        const questionsToSave = questionsData.value.map(q => {
          const { form, Form, id, ...questionData } = q
          return {
            ...questionData,
            form: finalFormId,
            created_at: new Date().toISOString()
          }
        })

        // Delete existing questions for this form
        const { error: deleteError } = await supabase
          .from('questions')
          .delete()
          .eq('form', finalFormId)

        if (deleteError) throw deleteError

        // Insert new questions
        const { error: insertError } = await supabase
          .from('questions')
          .insert(questionsToSave)

        if (insertError) throw insertError
      }

      emit('save')
      emit('update:is-open', false)
    } catch (error) {
      console.error('Error saving form:', error)
    } finally {
      isSaving.value = false
    }
  }
  </script>
  
  <style scoped>
  .drag-handle {
    cursor: move;
    cursor: -webkit-grabbing;
  }
  </style> 