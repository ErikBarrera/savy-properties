<template>
    <ColorScheme placeholder="">
    <div class="min-h-screen bg-gray-100 dark:bg-gray-900">
      <AdminSidebar/>
      
      <div class="pl-64"> <!-- Offset for sidebar width -->
        <AdminNavbar title="Propiedades" />
        
        <div class="pt-[64px]">
          <div class="p-6">
            <div class="max-w-[1400px] mx-auto">
              <!-- Search and Actions Bar -->
              <div class="rounded-lg p-4 shadow-sm mb-6">
                <div class="flex justify-between items-center gap-4">
                  <v-text-field
                    v-model="searchQuery"
                    prepend-inner-icon="mdi-magnify"
                    placeholder="Buscar propiedad..."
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
                    @click="openNewPropertyModal"
                    class="bg-blue-600 hover:bg-blue-700"
                  >
                    Propiedad
                  </v-btn>
                </div>
              </div>
  
              <!-- Table Section -->
              <v-card class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border-gray-100 dark:border-gray-700">
                <v-card-text class="pa-0">
                  <div v-if="isLoading" class="text-center py-4 text-gray-600 dark:text-gray-400">
                    Cargando propiedades...
                  </div>
                  
                  <div v-else class="dark-table-wrapper">
                  <v-data-table
                    :headers="headers"
                    :items="tableRows"
                    hover
                    class="elevation-0"
                  >
                    <template v-slot:item.cost_public_mxn="{ item }">
                      {{ item.cost_public_mxn ? `$${Number(item.cost_public_mxn).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-' }}
                    </template>
  
                    <template v-slot:item.cost_public_usd="{ item }">
                      {{ item.cost_public_usd ? `$${Number(item.cost_public_usd).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '-' }}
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
        <PropertyEditModal
          v-if="selectedProperty !== null"
          :is-open="isEditModalOpen"
          :property="selectedProperty"
          :clients="clients || []"
          :users="users || []"
          :current-user="user"
          @update:is-open="isEditModalOpen = $event"
          @close="closeModal"
          @save="handleSave"
        />
  
        <DeleteModal
          v-if="propertyToDelete"
          :is-open="isDeleteModalOpen"
          :item="propertyToDelete"
          entity-name="Property"
          display-field="name"
          table-name="properties"
          @update:is-open="isDeleteModalOpen = $event"
          @confirm="confirmDelete"
          @cancel="propertyToDelete = null"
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
  import PropertyEditModal from '../../components/admin/PropertyEditModal.vue'
  import DeleteModal from '../../components/admin/DeleteModal.vue'
  
  const isLoading = ref(true)
  const searchQuery = ref('')
  const supabase = useSupabaseClient()
  const colorMode = useColorMode()

  definePageMeta({
  layout: 'admin',
  middleware: 'admin'
})
  
  // Get current user
  const user = useSupabaseUser()
  
  // Fetch properties, clients and users data
  const propertiesData = ref([])
  const clients = ref([])
  const users = ref([])

  const fetchData = async () => {
    try {
      isLoading.value = true

      // Fetch properties
      const { data: properties, error: propertiesError } = await supabase
        .from('properties')
        .select('*')
        .order('created_at', { ascending: false })

      if (propertiesError) throw propertiesError
      propertiesData.value = properties

      // Fetch clients
      const { data: clientsData, error: clientsError } = await supabase
        .from('clients')
        .select('*')
        .order('company', { ascending: true })

      if (clientsError) throw clientsError
      clients.value = clientsData

      // Fetch users
      const { data: usersData, error: usersError } = await supabase
        .from('profiles')
        .select('*')
        .order('full_name', { ascending: true })

      if (usersError) throw usersError
      users.value = usersData

    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      isLoading.value = false
    }
  }

  // Initial fetch
  await fetchData()
  
  const filteredProperties = computed(() => {
    if (!propertiesData.value) return []
    
    const query = searchQuery.value.toLowerCase().trim()
    if (!query) return propertiesData.value
  
    return propertiesData.value.filter(property => {
      return property.name?.toLowerCase().includes(query) ||
             property.formatted_address?.toLowerCase().includes(query) ||
             property.description?.toLowerCase().includes(query)
    })
  })
  
  const tableRows = computed(() => {
    return filteredProperties.value.map(property => ({
      ...property,
      actions: '' // placeholder for actions column
    }))
  })
  
  const headers = [
    { title: 'Nombre', key: 'name' },
    { title: 'Dirección', key: 'formatted_address' },
    { title: 'Precio MXN', key: 'cost_public_mxn', align: 'end' },
    { title: 'Precio USD', key: 'cost_public_usd', align: 'end' },
    { title: 'Recámaras', key: 'bedrooms', align: 'center' },
    { title: 'Baños', key: 'bathrooms', align: 'center' },
    { title: 'Acciones', key: 'actions', sortable: false, align: 'center' }
  ]
  
  const isEditModalOpen = ref(false)
  const isDeleteModalOpen = ref(false)
  const selectedProperty = ref(null)
  const propertyToDelete = ref(null)
  
  const openNewPropertyModal = () => {
    selectedProperty.value = {
      id: null,
      name: '',
      type: '',
      description: '',
      owner: null,
      broker: null,
      address: '',
      street: '',
      neighborhood: '',
      city: '',
      state: '',
      country: '',
      postal_code: '',
      latitude: null,
      longitude: null,
      bedrooms: null,
      bathrooms: null,
      meters_sq: null,
      foot_sq: null,
      parking: null,
      pets: null,
      amenities: '[]',
      equipment: '[]',
      cost_min_mxn: null,
      cost_public_mxn: null,
      cost_min_usd: null,
      cost_public_usd: null,
      maps_url: ''
    }
    isEditModalOpen.value = true
  }
  
  const openEditModal = (property) => {
    if (property && typeof property === 'object') {
      selectedProperty.value = { ...property }
      isEditModalOpen.value = true
    }
  }
  
  const closeModal = () => {
    isEditModalOpen.value = false
    selectedProperty.value = null
  }
  
  const handleSave = async (propertyData) => {
    closeModal()
    await fetchData()
  }
  
  const handleDelete = async (property) => {
    propertyToDelete.value = property
    isDeleteModalOpen.value = true
  }
  
  const confirmDelete = async () => {
    try {
      await fetchData()
      propertyToDelete.value = null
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