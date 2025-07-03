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
                  <v-text-field
                    v-model="searchQuery"
                    prepend-inner-icon="mdi-magnify"
                    placeholder="Buscar cliente..."
                    variant="solo-filled"
                    density="comfortable"
                    hide-details
                    clearable
                    @click:clear="searchQuery = ''"
                    class="max-w-md"
                  />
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
                      {{ column.clients.length }}
                    </div>
                  </div>
                  <div class="space-y-4">
                    <div
                      v-for="client in column.clients"
                      :key="client.id"
                      class="border rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                      @click="openStatusModal(client)"
                    >
                      <div class="flex justify-between items-start mb-2">
                        <h3 class="font-medium">{{ client.company }}</h3>
                      </div>
                      <p class="text-sm mb-3">{{ client.description }}</p>
                      <div class="text-sm">
                        <div class="flex items-center gap-1">
                          <span v-if="client.Substage" class="text-blue-600">
                            {{ client.Substage.name }}
                          </span>
                          <span v-else>Sin subestado</span>
                        </div>
                        <div class="flex items-center gap-1 mt-1">
                          <span class="font-medium">Asesor:</span>
                          <span>
                            {{ client.AssignedTo?.full_name || '' }}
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
          v-if="selectedClient !== null"
          :is-open="isStatusModalOpen"
          :client="selectedClient"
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
  const colorMode = useColorMode()
  const supabase = useSupabaseClient()

  definePageMeta({
  layout: 'admin',
  middleware: 'admin'
})
  
  // Fetch stages data
  const { data: stagesData, error: stagesError } = await useAsyncData('stages', async () => {
    const { data, error } = await supabase
      .from('stages')
      .select('*')
      .eq('type', 'Inversion')
      .order('order', { ascending: true })

    if (error) {
      console.error('Error fetching stages:', error)
      return []
    }

    return data
  })
  
  if (stagesError.value) {
    console.error('Error fetching stages:', stagesError.value)
  }
  
  // Fetch clients data
  const { data: clientsData, refresh } = await useAsyncData('clients', async () => {
    const { data, error } = await supabase
      .from('clients')
      .select(`
        *,
        Substage:substages (
          id,
          name
        ),
        AssignedTo:profiles (
          id,
          first_name,
          last_name,
          full_name
        )
      `)
      .ilike('company', `%${searchQuery.value}%`)
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching clients:', error)
      return []
    }


    return data
  })
  isLoading.value = false
  
  // Filter clients based on search query
  const filteredClients = computed(() => {
    if (!clientsData.value) return []
    
    const query = searchQuery.value.toLowerCase().trim()
    if (!query) return clientsData.value
  
    return clientsData.value.filter(client => {
      return client.company?.toLowerCase().includes(query) ||
             client.email?.toLowerCase().includes(query) ||
             client.phone?.toLowerCase().includes(query)
    })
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
      clients: filteredClients.value.filter(client => client.stage === stage.id)
    }))
  })
  
  // Modal state management
  const isStatusModalOpen = ref(false)
  const selectedClient = ref(null)
  
  const openStatusModal = (client) => {
    selectedClient.value = client
    isStatusModalOpen.value = true
  }
  
  const closeStatusModal = () => {
    isStatusModalOpen.value = false
    selectedClient.value = null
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