<template>
    <v-dialog
      :model-value="isOpen"
      @update:model-value="$emit('update:is-open', $event)"
      max-width="1000px"
    >
      <v-card class="rounded-lg">
          <v-card-title class="px-6 py-4 rounded-t-lg">
          <div class="flex justify-between items-center w-full">
            <span class="text-lg font-semibold">Documentos del Cliente</span>
            <v-btn
              color="primary"
              prepend-icon="mdi-upload"
              @click="openUploadModal"
              class="bg-blue-600 hover:bg-blue-700"
            >
              Documento
            </v-btn>
          </div>
        </v-card-title>
  
        <v-card-text class="px-6 py-4">
          <div v-if="isLoading" class="text-center py-4">
            <v-progress-circular indeterminate color="primary" />
          </div>
  
          <div v-else-if="!selectedDocument" class="space-y-4">
            <div class="dark-table-wrapper">
              <v-data-table
                :headers="headers"
                :items="documents"
                hover
                class="elevation-0"
              >
                <template v-slot:item.created_at="{ item }">
                  {{ new Date(item.created_at).toLocaleDateString() }}
                </template>
                <template v-slot:item.actions="{ item }">
                  <div class="flex gap-2">
                    <v-btn
                      size="small"
                      icon="mdi-eye"
                      variant="text"
                      class="text-gray-500 hover:text-blue-600"
                      @click="selectDocument(item)"
                    />
                    <v-btn
                      size="small"
                      icon="mdi-download"
                      variant="text"
                      class="text-gray-500 hover:text-blue-600"
                      @click="downloadDocument(item)"
                    />
                  </div>
                </template>
              </v-data-table>
            </div>
          </div>
  
          <div v-else class="space-y-4">
            <div class="flex justify-between items-center">
              <v-btn
                icon="mdi-arrow-left"
                variant="text"
                @click="selectedDocument = null"
              />
              <h3 class="text-lg font-semibold">{{ selectedDocument.name }}</h3>
            </div>
  
            <v-card class="pa-4">
              <div class="space-y-4">
                <div>
                  <div class="text-sm text-gray-500">Descripción</div>
                  <div>{{ selectedDocument.description || 'Sin descripción' }}</div>
                </div>
                <div>
                  <div class="text-sm text-gray-500">Fecha de creación</div>
                  <div>{{ new Date(selectedDocument.created_at).toLocaleDateString() }}</div>
                </div>
                <div>
                  <div class="text-sm text-gray-500">Propiedad asociada</div>
                  <div>{{ selectedDocument.Property?.name || 'No asociada a una propiedad' }}</div>
                </div>
                <div class="pt-4">
                  <v-btn
                    color="primary"
                    prepend-icon="mdi-download"
                    @click="downloadDocument(selectedDocument)"
                    class="bg-blue-600 hover:bg-blue-700"
                  >
                    Descargar Documento
                  </v-btn>
                </div>
              </div>
            </v-card>
          </div>
        </v-card-text>
      </v-card>
  
      <!-- Document Upload Modal -->
      <DocumentUpload
        v-if="isUploadModalOpen"
        :is-open="isUploadModalOpen"
        :client="client"
        :stage="stage"
        :substage="substage"
        :should-update-substage="false"
        @update:is-open="isUploadModalOpen = $event"
        @save="handleDocumentUpload"
      />
    </v-dialog>
  </template>
  
  <script setup>
  import { ref, onMounted } from 'vue'
  import { useSupabaseClient } from '#imports'
  import DocumentUpload from './DocumentUpload.vue'
  
  const props = defineProps({
    isOpen: {
      type: Boolean,
      required: true
    },
    client: {
      type: Object,
      required: true
    },
    stage: {
      type: Number,
      required: true
    },
    substage: {
      type: Number,
      required: true
    }
  })
  
  const emit = defineEmits(['update:is-open'])
  const supabase = useSupabaseClient()
  
  const isLoading = ref(true)
  const documents = ref([])
  const selectedDocument = ref(null)
  const isUploadModalOpen = ref(false)
  
  const headers = [
    { title: 'Nombre', key: 'name' },
    { title: 'Fecha de creación', key: 'created_at' },
    { title: 'Propiedad', key: 'Property.name' },
    { title: 'Acciones', key: 'actions', sortable: false }
  ]
  
  const loadDocuments = async () => {
    try {
      isLoading.value = true
      const { data, error } = await supabase
        .from('documents')
        .select(`
          *,
          Property:properties (
            id,
            name,
            address
          )
        `)
        .eq('client', props.client.id)
        .order('created_at', { ascending: false })
      
      if (error) {
        console.error('Error loading documents:', error)
        throw error
      }
      
      documents.value = data || []
    } catch (error) {
      console.error('Error loading documents:', error)
      documents.value = []
    } finally {
      isLoading.value = false
    }
  }
  
  const selectDocument = (document) => {
    selectedDocument.value = document
  }
  
  const openUploadModal = () => {
    isUploadModalOpen.value = true
  }
  
  const handleDocumentUpload = async () => {
    await loadDocuments()
    isUploadModalOpen.value = false
  }
  
  const downloadDocument = async (doc) => {
    try {
      // Get signed URL from Supabase Storage
      const { data, error } = await supabase.storage
        .from('clients')
        .createSignedUrl(doc.link, 60) // 60 seconds expiry
      
      if (error) {
        console.error('Error creating signed URL:', error)
        throw error
      }
      
      // Open the signed URL in a new tab or trigger download
      window.open(data.signedUrl, '_blank')
    } catch (error) {
      console.error('Error downloading document:', error)
      alert('Error al descargar el documento')
    }
  }
  
  onMounted(() => {
    loadDocuments()
  })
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
  </style> 