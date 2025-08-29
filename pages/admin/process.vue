<template>
<ColorScheme placeholder="">
    <div class="min-h-screen">
      <AdminSidebar />
      
      <div class="pl-64"> <!-- Offset for sidebar width -->
        <AdminNavbar title="Seguimiento a Clientes" />
        
        <div class="pt-[64px]">
          <div class="p-6">
            <div class="max-w-[1400px] mx-auto">
              <!-- Search and Actions Bar -->
              <div class="rounded-lg p-4 shadow-sm mb-6">
                <div class="flex justify-between items-center gap-4">
                  <div class="flex gap-8 items-center">
                    <v-text-field
                      v-model="searchQuery"
                      prepend-inner-icon="mdi-magnify"
                      placeholder="Buscar cliente..."
                      variant="solo-filled"
                      density="comfortable"
                      hide-details
                      clearable
                      @click:clear="searchQuery = ''"
                      class="min-w-80"
                    />
                    <v-select
                      v-model="selectedServiceType"
                      :items="serviceTypeOptions"
                      label="Tipo de Servicio"
                      variant="outlined"
                      density="comfortable"
                      hide-details
                      class="min-w-64"
                    />
                  </div>
                </div>
              </div>
  
              <!-- Kanban Board -->
              <div class="grid grid-cols-4 gap-6">
                <div
                  v-for="column in stageColumns"
                  :key="column.id"
                  class="rounded-lg shadow-sm p-4"
                >
                  <div class="flex items-center justify-between mb-4">
                    <h2 class="text-lg font-semibold">{{ column.name }}</h2>
                    <div class="px-2 py-1 rounded-md text-sm font-medium">
                      {{ column.clientServices.length }}
                    </div>
                  </div>
                  <div class="space-y-4">
                    <div
                      v-for="clientService in column.clientServices"
                      :key="clientService.id"
                      class="border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                      @click="openStatusModal(clientService)"
                    >
                      <div class="flex justify-between items-start mb-2">
                        <h3 class="font-medium">{{ clientService.Client?.company || 'Sin empresa' }}</h3>
                      </div>
                      <p class="text-sm mb-3">{{ clientService.Service?.name || 'Sin servicio' }}</p>
                      <div class="text-sm">
                        <div class="flex items-center gap-1">
                          <span v-if="clientService.Substage" class="text-blue-600">
                            {{ clientService.Substage.name }}
                          </span>
                          <span v-else>Sin subestado</span>
                        </div>
                        <div class="flex items-center gap-1 mt-1">
                          <span class="font-medium">Asesor:</span>
                          <span>
                            {{ clientService.Client?.AssignedTo?.full_name || 'Sin asignar' }}
                          </span>
                        </div>
                        <div class="flex items-center gap-1 mt-1">
                          <span class="font-medium">Tipo:</span>
                          <span class="text-green-600">
                            {{ clientService.Service?.type || 'N/A' }}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
  
        <!-- Modals -->
        <ProcessModal
          v-if="selectedClientService !== null"
          :is-open="isStatusModalOpen"
          :client="selectedClientService"
          @update:is-open="isStatusModalOpen = $event"
          @close="closeStatusModal"
          @refresh="refresh"
        />
      </div>
    </div>
</ColorScheme>
  </template>
  
  <script setup>
  import { ref, computed } from 'vue'
  import AdminNavbar from '../../components/admin/AdminNavbar.vue'
  import AdminSidebar from '../../components/admin/AdminSidebar.vue'
  import ProcessModal from '../../components/admin/ProcessModal.vue'
  import { useColorMode, useSupabaseClient } from '#imports'
  
  const isLoading = ref(true)
  const searchQuery = ref('')
  const selectedServiceType = ref('Inversion')
  const colorMode = useColorMode()
  const supabase = useSupabaseClient()

  definePageMeta({
  layout: 'admin',
  middleware: 'admin'
})

  // Service type options
  const serviceTypeOptions = [
    { title: 'Inversión', value: 'Inversion' },
    { title: 'Legal', value: 'Legal' }
  ]
  
  // Fetch stages data - make it reactive to service type changes
  const { data: stagesData, error: stagesError, refresh: refreshStages } = await useAsyncData('stages', async () => {
    const { data, error } = await supabase
      .from('stages')
      .select('*')
      .eq('type', selectedServiceType.value)
      .order('order', { ascending: true })

    if (error) {
      console.error('Error fetching stages:', error)
      return []
    }

    return data
  }, {
    watch: [selectedServiceType] // This makes it reactive to selectedServiceType changes
  })
  
  if (stagesError.value) {
    console.error('Error fetching stages:', stagesError.value)
  }
  
  // Fetch client services data
  const { data: clientServicesData, refresh } = await useAsyncData('clientServices', async () => {
    const { data, error } = await supabase
      .from('client_services')
      .select(`
        *,
        Client:clients (
          id,
          company,
          email,
          phone,
          assigned_to,
          AssignedTo:profiles (
            id,
            first_name,
            last_name,
            full_name
          )
        ),
        Service:services (
          id,
          name,
          type
        ),
        Substage:substages (
          id,
          name
        )
      `)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching client services:', error)
      return []
    }

    return data
  })
  isLoading.value = false
  
  // Filter client services based on search query and service type
  const filteredClientServices = computed(() => {
    if (!clientServicesData.value) return []
    
    let filtered = clientServicesData.value
    
    // Filter by service type
    if (selectedServiceType.value) {
      filtered = filtered.filter(cs => cs.Service?.type === selectedServiceType.value)
    }
    
    // Filter by search query
    const query = searchQuery.value.toLowerCase().trim()
    if (query) {
      filtered = filtered.filter(cs => {
        return cs.Client?.company?.toLowerCase().includes(query) ||
               cs.Client?.email?.toLowerCase().includes(query) ||
               cs.Client?.phone?.toLowerCase().includes(query) ||
               cs.Service?.name?.toLowerCase().includes(query)
      })
    }
    
    return filtered
  })
  
  // Computed properties for each stage
  const stageColumns = computed(() => {
    if (!stagesData.value || !Array.isArray(stagesData.value)) {
      console.log('No valid stages data available')
      return []
    }
    
    // Sort stages by order if available, otherwise by id
    const sortedStages = [...stagesData.value].sort((a, b) => {
      if (a.order !== undefined && b.order !== undefined) {
        return a.order - b.order
      }
      return a.id - b.id
    })
  
    return sortedStages.map(stage => ({
      id: stage.id,
      name: stage.name,
      clientServices: filteredClientServices.value.filter(cs => cs.stage === stage.id)
    }))
  })
  
  // Modal state management
  const isStatusModalOpen = ref(false)
  const selectedClientService = ref(null)
  
  const openStatusModal = (clientService) => {
    selectedClientService.value = clientService
    isStatusModalOpen.value = true
  }
  
  const closeStatusModal = () => {
    isStatusModalOpen.value = false
    selectedClientService.value = null
  }
  
  const formatDate = (date) => {
    if (!date) return ''
    return new Date(date).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short'
    })
  }
  </script>
  
  <style scoped>
  /* Add any additional styles here */
  </style> 