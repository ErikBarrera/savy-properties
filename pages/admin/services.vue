<template>
    <ColorScheme placeholder="">
    <div class="min-h-screen bg-gray-100 dark:bg-gray-900">
      <AdminSidebar />
      
      <div class="pl-64"> <!-- Offset for sidebar width -->
        <AdminNavbar title="Servicios" />
        
        <div class="pt-[64px]">
          <div class="p-6">
            <div class="max-w-[1400px] mx-auto">
              <!-- Search and Actions Bar -->
              <div class="rounded-lg p-4 shadow-sm mb-6">
                <div class="flex justify-between items-center gap-4">
                  <v-text-field
                    v-model="searchQuery"
                    prepend-inner-icon="mdi-magnify"
                    placeholder="Buscar servicio..."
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
                    @click="openNewServiceModal"
                    class="bg-blue-600 hover:bg-blue-700"
                  >
                    Servicio
                  </v-btn>
                </div>
              </div>
  
              <!-- Table Section -->
              <v-card class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border-gray-100 dark:border-gray-700">
                <v-card-text class="pa-0">
                  <div v-if="isLoading" class="text-center py-4 text-gray-600 dark:text-gray-400">
                    Cargando servicios...
                  </div>
                  
                  <div v-else class="dark-table-wrapper">
                  <v-data-table
                    :headers="headers"
                    :items="tableRows"
                    hover
                    class="elevation-0"
                  >
                    <template v-slot:item.cost_mxn="{ item }">
                      {{ item.cost_mxn ? `$${Number(item.cost_mxn).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-' }}
                    </template>
                    <template v-slot:item.cost_usd="{ item }">
                      {{ item.cost_usd ? `$${Number(item.cost_usd).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-' }}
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
        <ServiceEditModal
          v-if="selectedService !== null"
          :is-open="isEditModalOpen"
          :service="selectedService"
          @update:is-open="isEditModalOpen = $event"
          @close="closeModal"
          @save="handleSave"
        />
  
        <DeleteModal
          v-if="serviceToDelete"
          :is-open="isDeleteModalOpen"
          :item="serviceToDelete"
          entity-name="Service"
          display-field="name"
          @update:is-open="isDeleteModalOpen = $event"
          @confirm="confirmDelete"
          @cancel="serviceToDelete = null"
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
  import ServiceEditModal from '../../components/admin/ServiceEditModal.vue'
  import DeleteModal from '../../components/admin/DeleteModal.vue'
  
  const isLoading = ref(true)
  const searchQuery = ref('')
  const supabase = useSupabaseClient()
  const colorMode = useColorMode()

  definePageMeta({
  layout: 'admin',
  middleware: 'admin'
})
  
  // Use composables for API calls
  const { data: servicesData, refresh } = await useAsyncData('services', async () => {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Error fetching services:', error)
      return []
    }

    return data
  })
  isLoading.value = false
  
  const filteredServices = computed(() => {
    if (!servicesData.value) return []
    
    const query = searchQuery.value.toLowerCase().trim()
    if (!query) return servicesData.value
  
    return servicesData.value.filter(service => {
      return service.name?.toLowerCase().includes(query) ||
             service.description?.toLowerCase().includes(query) ||
             service.type?.toLowerCase().includes(query)
    })
  })
  
  const tableRows = computed(() => {
    return filteredServices.value.map(service => ({
      ...service,
      actions: '' // placeholder for actions column
    }))
  })
  
  const headers = [
    { title: 'Nombre', key: 'name' },
    { title: 'Costo (MXN)', key: 'cost_mxn' },
    { title: 'Costo (USD)', key: 'cost_usd' },
    { title: 'Tipo', key: 'type' },
    { title: 'Acciones', key: 'actions', sortable: false }
  ]
  
  const isEditModalOpen = ref(false)
  const isDeleteModalOpen = ref(false)
  const selectedService = ref(null)
  const serviceToDelete = ref(null)
  
  const openNewServiceModal = () => {
    selectedService.value = {
      id: null,
      name: '',
      description: '',
      cost_mxn: null,
      cost_usd: null,
      type: null
    }
    isEditModalOpen.value = true
  }
  
  const openEditModal = (service) => {
    console.log('Opening modal with service:', service)
    if (service && typeof service === 'object') {
      selectedService.value = { ...service }
      isEditModalOpen.value = true
    } else {
      console.error('Invalid service data:', service)
    }
  }
  
  const closeModal = () => {
    isEditModalOpen.value = false
    selectedService.value = null
  }
  
  const handleSave = () => {
    closeModal()
    refresh()
  }
  
  const handleDelete = async (service) => {
    serviceToDelete.value = service
    isDeleteModalOpen.value = true
  }
  
  const confirmDelete = async () => {
    try {
      await refresh()
      serviceToDelete.value = null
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