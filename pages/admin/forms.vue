<template>
    <ColorScheme placeholder="">
    <div class="min-h-screen bg-gray-100 dark:bg-gray-900">
      <AdminSidebar />
      
      <div class="pl-64"> <!-- Offset for sidebar width -->
        <AdminNavbar title="Formularios" />
        
        <div class="pt-[64px]">
          <div class="p-6">
            <div class="max-w-[1400px] mx-auto">
              <!-- Search and Actions Bar -->
              <div class="rounded-lg p-4 shadow-sm mb-6">
                <div class="flex justify-between items-center gap-4">
                  <v-text-field
                    v-model="searchQuery"
                    prepend-inner-icon="mdi-magnify"
                    placeholder="Buscar formulario..."
                    variant="solo-filled"
                    density="comfortable"
                    hide-details
                    clearable
                    @click:clear="searchQuery = ''"
                    :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
                    color="surface"
                    class="max-w-md custom-dark-search"
                  />
                  <v-btn
                    color="primary"
                    prepend-icon="mdi-plus"
                    @click="openNewFormModal"
                    class="bg-blue-600 hover:bg-blue-700"
                  >
                    Formulario
                  </v-btn>
                </div>
              </div>
  
              <!-- Table Section -->
              <v-card class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border-gray-100 dark:border-gray-700">
                <v-card-text class="pa-0">
                  <div v-if="isLoading" class="text-center py-4 text-gray-600 dark:text-gray-400">
                    Cargando formularios...
                  </div>

                  <div v-else class="dark-table-wrapper">
                  <v-data-table
                    :headers="headers"
                    :items="tableRows"
                    hover
                    class="elevation-0"
                  >
                    <template v-slot:item.questionCount="{ item }">
                      {{ item.questionCount }}
                    </template>
                    <template v-slot:item.actions="{ item }">
                      <div class="flex gap-2">
                        <v-btn
                          size="small"
                          icon="mdi-pencil"
                          variant="text"
                          class="text-gray-500 hover:text-gray-700"
                          @click="openEditModal(item)"
                        />
                        <v-btn
                          size="small"
                          icon="mdi-delete"
                          variant="text"
                          class="text-gray-500 hover:text-red-600"
                          @click="handleDelete(item)"
                        />
                      </div>
                    </template>
                  </v-data-table>
                </div>
                </v-card-text>
              </v-card>
            </div>
          </div>
        </div>
  
        <!-- Modals -->
        <FormEditModal
          v-if="selectedForm !== null"
          :is-open="isEditModalOpen"
          :form="selectedForm"
          :questions="formQuestions"
          @update:is-open="isEditModalOpen = $event"
          @close="closeModal"
          @save="handleSave"
          @update-questions="handleQuestionsUpdate"
        />
  
        <DeleteModal
          v-if="formToDelete"
          :is-open="isDeleteModalOpen"
          :item="formToDelete"
          entity-name="Form"
          display-field="name"
          table-name="forms"
          @update:is-open="isDeleteModalOpen = $event"
          @confirm="confirmDelete"
          @cancel="formToDelete = null"
        />
      </div>
    </div>
</ColorScheme>
  </template>
  
  <script setup>
  import { ref, computed } from 'vue'
  import { useColorMode, useSupabaseClient } from '#imports'
  import AdminNavbar from '../../components/admin/AdminNavbar.vue'
  import AdminSidebar from '../../components/admin/AdminSidebar.vue'
  import FormEditModal from '../../components/admin/FormEditModal.vue'
  import DeleteModal from '../../components/admin/DeleteModal.vue'
  
  const isLoading = ref(true)
  const searchQuery = ref('')
  const formQuestions = ref([])
  const supabase = useSupabaseClient()
  const colorMode = useColorMode()

  definePageMeta({
  layout: 'admin',
  middleware: 'admin'
})
  
  // Use composables for API calls
  const { data: formsData, refresh } = await useAsyncData('forms', async () => {
    const { data, error } = await supabase
      .from('forms')
      .select(`
        *,
        questions(count)
      `)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching forms:', error)
      return []
    }

    return data
  })
  isLoading.value = false
  
  const tableRows = computed(() => {
    if (!formsData.value) return []
    return formsData.value.map(form => ({
      ...form,
      questionCount: form.questions?.[0]?.count || 0,
      actions: '' // placeholder for actions column
    }))
  })
  
  const headers = [
    { title: 'Nombre', key: 'name' },
    { title: 'Descripción', key: 'description' },
    { title: 'Preguntas', key: 'questionCount', align: 'center' },
    { title: 'Acciones', key: 'actions', sortable: false }
  ]
  
  const isEditModalOpen = ref(false)
  const isDeleteModalOpen = ref(false)
  const selectedForm = ref(null)
  const formToDelete = ref(null)
  
  const openNewFormModal = () => {
    selectedForm.value = {
      id: null,
      name: '',
      description: ''
    }
    formQuestions.value = []
    isEditModalOpen.value = true
  }
  
  const openEditModal = async (form) => {
    if (form && typeof form === 'object') {
      selectedForm.value = { ...form }
      // Fetch questions for this form
      const { data: questions, error } = await supabase
        .from('questions')
        .select('*')
        .eq('form', form.id)
        .order('order', { ascending: true })

      if (error) {
        console.error('Error fetching questions:', error)
        formQuestions.value = []
      } else {
        formQuestions.value = questions
      }
      isEditModalOpen.value = true
    } else {
      console.error('Invalid form data:', form)
    }
  }
  
  const closeModal = () => {
    isEditModalOpen.value = false
    selectedForm.value = null
    formQuestions.value = []
  }
  
  const handleQuestionsUpdate = (updatedQuestions) => {
    formQuestions.value = updatedQuestions;
  }
  
  const handleSave = () => {
    closeModal()
    refresh()
  }
  
  const handleDelete = async (form) => {
    formToDelete.value = form
    isDeleteModalOpen.value = true
  }
  
  const confirmDelete = async () => {
    try {
      await refresh()
      formToDelete.value = null
    } catch (error) {
      console.error('Error refreshing after delete:', error)
    }
  }
  </script>
  
  <style>
  .v-data-table {
    background: transparent !important;
    }

    .v-data-table th {
    background: #f8fafc !important;
    color: #64748b !important;
    font-weight: 600 !important;
    text-transform: none !important;
    letter-spacing: 0 !important;
    }

    .dark .dark-table-wrapper .v-data-table {
    background-color: #232b38 !important;
    }

    .dark .dark-table-wrapper .v-data-table th {
    background-color: #181f2a !important;
    color: #e5e7eb !important;
    }

    .dark .dark-table-wrapper .v-data-table td {
    color: #e5e7eb !important;
    }

    .v-data-table tr {
    background: #fff !important;
    }

    .dark .dark-table-wrapper .v-data-table tr {
    background: #232b38 !important;
    }

    .custom-dark-search .v-field {
    background-color: #ffffff !important;
    color: #1f2937 !important;
    }

    .dark .custom-dark-search .v-field {
    background-color: #232b38 !important;
    color: #e5e7eb !important;
    }
  </style> 