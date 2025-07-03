<template>
    <ColorScheme placeholder="">
        <div class="min-h-screen bg-gray-100 dark:bg-gray-900">
        <AdminSidebar />
        
        <div class="pl-64"> <!-- Offset for sidebar width -->
            <AdminNavbar title="Clientes" />
            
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
                        :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
                        color="surface"
                        class="max-w-md custom-dark-search"
                    />
                    <v-btn
                        color="primary"
                        prepend-icon="mdi-plus"
                        @click="openNewClientModal"
                        class="bg-blue-600 hover:bg-blue-700"
                    >
                        Cliente
                    </v-btn>
                    </div>
                </div>
    
                <!-- Table Section -->
                <v-card class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border-gray-100 dark:border-gray-700">
                    <v-card-text class="pa-0">
                    <div v-if="isLoading" class="text-center py-4 text-gray-600 dark:text-gray-400">
                        Cargando clientes...
                    </div>

                    <div v-else class="dark-table-wrapper">
                    <v-data-table
                        :headers="headers"
                        :items="tableRows"
                        hover
                        class="elevation-0"
                    >
                        <template v-slot:item.status="{ item }">
                        <v-chip
                            :color="getStatusColor(item.status)"
                            size="small"
                            class="text-white"
                        >
                            {{ item.status }}
                        </v-chip>
                        </template>
                        <template v-slot:item.message_wa="{ item }">
                        <v-icon
                            :color="item.message_wa ? 'success' : 'grey'"
                            size="small"
                        >
                            {{ item.message_wa ? 'mdi-check-circle' : 'mdi-circle-outline' }}
                        </v-icon>
                        </template>
                        <template v-slot:item.message_email="{ item }">
                        <v-icon
                            :color="item.message_email ? 'success' : 'grey'"
                            size="small"
                        >
                            {{ item.message_email ? 'mdi-check-circle' : 'mdi-circle-outline' }}
                        </v-icon>
                        </template>
                        <template v-slot:item.actions="{ item }">
                        <div class="flex gap-2">
                            <v-btn
                            v-if="item.substages?.order_number >= 3"
                            size="small"
                            icon="mdi-home"
                            variant="text"
                            class="text-gray-500 hover:text-blue-600"
                            @click="openPropertyInterests(item)"
                            />
                            <v-btn
                            v-if="item.substages?.order_number >= 4"
                            size="small"
                            icon="mdi-calendar"
                            variant="text"
                            class="text-gray-500 hover:text-blue-600"
                            @click="openAppointments(item)"
                            />
                            <v-btn
                            size="small"
                            icon="mdi-list-box-outline"
                            variant="text"
                            class="text-gray-500 hover:text-blue-600"
                            @click="openFormResults(item)"
                            />
                            <v-btn
                            v-if="item.substages?.order_number >= 6"
                            size="small"
                            icon="mdi-file-document"
                            variant="text"
                            class="text-gray-500 hover:text-blue-600"
                            @click="openDocumentReview(item)"
                            />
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
            <ClientEditModal
            v-if="selectedClient !== null"
            :is-open="isEditModalOpen"
            :client="selectedClient"
            @update:is-open="isEditModalOpen = $event"
            @close="closeModal"
            @save="handleSave"
            />
    
            <FormResultsModal
            v-if="selectedClient !== null"
            :is-open="isFormResultsOpen"
            :client="selectedClient"
            :stage="selectedClient.stage"
            :substage="selectedClient.substage"
            @update:is-open="isFormResultsOpen = $event"
            @close="closeFormResults"
            />
    
            <DeleteModal
            v-if="clientToDelete"
            :is-open="isDeleteModalOpen"
            :item="clientToDelete"
            entity-name="Cliente"
            display-field="company"
            table-name="clients"
            @update:is-open="isDeleteModalOpen = $event"
            @confirm="confirmDelete"
            @cancel="clientToDelete = null"
            @error="handleDeleteError"
            />
    
            <PropertyInterest
            v-if="selectedClient !== null"
            :is-open="isPropertyInterestOpen"
            :client="selectedClient"
            :stage="selectedClient.stage"
            :substage="selectedClient.substage"
            @update:is-open="isPropertyInterestOpen = $event"
            @save="handlePropertyInterests"
            />
    
            <AppointmentsModal
            v-if="selectedClient !== null"
            :is-open="isAppointmentsOpen"
            :client="selectedClient"
            :stage="selectedClient.stage"
            :substage="selectedClient.substage"
            @update:is-open="isAppointmentsOpen = $event"
            @close="closeAppointments"
            @refresh="refresh"
            />
    
            <DocumentReview
            v-if="selectedClient !== null"
            :is-open="isDocumentReviewOpen"
            :client="selectedClient"
            :stage="selectedClient.stage"
            :substage="selectedClient.substage"
            @update:is-open="isDocumentReviewOpen = $event"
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
  import DeleteModal from '../../components/admin/DeleteModal.vue'
  import FormResultsModal from '../../components/admin/FormResultsModal.vue'
  import PropertyInterest from '../../components/admin/PropertyInterest.vue'
  import DocumentReview from '../../components/admin/DocumentReview.vue'
  import AppointmentsModal from '../../components/admin/AppointmentsModal.vue'
  import ClientEditModal from '../../components/admin/ClientEditModal.vue'
  
  const isLoading = ref(true)
  const searchQuery = ref('')
  const supabase = useSupabaseClient()
  const colorMode = useColorMode()

  definePageMeta({
  layout: 'admin',
  middleware: 'admin'
})
  
  // Use composables for API calls
  const { data: clientsData, refresh } = await useAsyncData('clients', async () => {
    const { data, error } = await supabase
      .from('clients')
      .select(`
        *,
        profiles:assigned_to (
          id,
          first_name,
          last_name,
          email
        ),
        stages:stage (
          id,
          name,
          description,
          type,
          order
        ),
        substages:substage (
          id,
          name,
          description,
          order_number,
          client_type,
          type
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
  
  const tableRows = computed(() => {
    if (!clientsData.value) return []
    return clientsData.value.map(client => ({
      ...client,
      actions: '' // placeholder for actions column
    }))
  })
  
  const headers = [
    { title: 'Empresa', key: 'company' },
    { title: 'Tipo', key: 'type' },
    { title: 'Perfil', key: 'profile' },
    { title: 'Estatus', key: 'status' },
    { title: 'Acciones', key: 'actions', sortable: false }
  ]
  
  const isEditModalOpen = ref(false)
  const isDeleteModalOpen = ref(false)
  const selectedClient = ref(null)
  const clientToDelete = ref(null)
  const isFormResultsOpen = ref(false)
  const isPropertyInterestOpen = ref(false)
  const isAppointmentsOpen = ref(false)
  const isDocumentReviewOpen = ref(false)
  
  const getStatusColor = (status) => {
    const colors = {
      'active': 'success',
      'inactive': 'error',
      'pending': 'warning'
    }
    return colors[status?.toLowerCase()] || 'grey'
  }
  
  const openNewClientModal = () => {
    selectedClient.value = {
      id: null,
      company: '',
      address: '',
      email: '',
      phone: '',
      type: '',
      profile: '',
      message_wa: 0,
      message_email: 0,
      status: '',
      stage: 1,
      substage: 1
    }
    isEditModalOpen.value = true
  }
  
  const openEditModal = (client) => {
    console.log('Opening modal with client:', client)
    if (client && typeof client === 'object') {
      // Extract the assigned_to ID from the profiles relation
      const assignedToId = client.profiles?.id
      selectedClient.value = { 
        ...client,
        AssignedTo: assignedToId // Set the ID for the select input
      }
      isEditModalOpen.value = true
    } else {
      console.error('Invalid client data:', client)
    }
  }
  
  const closeModal = () => {
    isEditModalOpen.value = false
    selectedClient.value = null
  }
  
  const handleSave = () => {
    closeModal()
    refresh()
  }
  
  const handleDelete = async (client) => {
    clientToDelete.value = client
    isDeleteModalOpen.value = true
  }
  
  const handleDeleteError = (error) => {
    console.error('Error deleting client:', error)
    // You might want to show a toast notification here
  }
  
  const confirmDelete = async () => {
    try {
      await refresh()
      clientToDelete.value = null
    } catch (error) {
      console.error('Error refreshing after delete:', error)
    }
  }
  
  const openFormResults = (client) => {
    selectedClient.value = client
    isFormResultsOpen.value = true
  }
  
  const closeFormResults = () => {
    isFormResultsOpen.value = false
    selectedClient.value = null
  }
  
  const handlePropertyInterests = async (selectedPropertyIds) => {
    try {
      // Create property interests
      for (const propertyId of selectedPropertyIds) {
        await $fetch('/api/property-interests', {
          method: 'POST',
          body: {
            property: propertyId,
            client: selectedClient.value.id,
            status: 'Activa'
          }
        })
      }
      refresh()
    } catch (error) {
      console.error('Error saving property interests:', error)
    }
  }
  
  const openPropertyInterests = (client) => {
    selectedClient.value = client
    isPropertyInterestOpen.value = true
  }
  
  const openAppointments = (client) => {
    selectedClient.value = client
    isAppointmentsOpen.value = true
  }
  
  const closeAppointments = () => {
    isAppointmentsOpen.value = false
    selectedClient.value = null
  }
  
  const openDocumentReview = (client) => {
    selectedClient.value = client
    isDocumentReviewOpen.value = true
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