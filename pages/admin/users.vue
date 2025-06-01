<template>
  <ColorScheme placeholder="">
    <div class="min-h-screen bg-gray-100 dark:bg-gray-900">
      <AdminSidebar/>
      
      <div class="pl-64"> <!-- Offset for sidebar width -->
        <AdminNavbar title="Usuarios"/>
        
        <div class="pt-[64px]">
          <div class="p-6">
            <div class="max-w-[1400px] mx-auto">
              <!-- Search and Actions Bar -->
              <div class="rounded-lg p-4 shadow-sm mb-6">
                <div class="flex justify-between items-center gap-2">
                  <div class="flex gap-4  items-center">
                    <v-text-field
                      v-model="searchQuery"
                      prepend-inner-icon="mdi-magnify"
                      placeholder="Buscar usuario..."
                      variant="solo-filled"
                      density="comfortable"
                      hide-details
                      clearable
                      @click:clear="searchQuery = ''"
                      :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
                      color="surface"
                      class="w-96 custom-dark-search"
                    />
                    <v-select
                      v-model="statusFilter"
                      :items="[
                        { title: 'Todos', value: 'all' },
                        { title: 'Activos', value: 'Activo' },
                        { title: 'Inactivos', value: 'Inactivo' }
                      ]"
                      variant="solo-filled"
                      density="comfortable"
                      hide-details
                      class="w-40"
                      :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
                    />
                  </div>
                  <v-btn
                    color="primary"
                    prepend-icon="mdi-plus"
                    @click="openNewUserModal"
                    :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
                    class="shadow-md"
                  >
                    Usuario
                  </v-btn>
                </div>
              </div>

              <!-- Table Section -->
              <v-card class="bg-white dark:bg-gray-800 rounded-lg shadow-sm border-gray-100 dark:border-gray-700">
                <v-card-text class="pa-0">
                  <div v-if="isLoading" class="text-center py-4 text-gray-600 dark:text-gray-400">
                    Cargando usuarios...
                  </div>
                  <div v-else class="dark-table-wrapper">
                    <v-data-table
                      :headers="headers"
                      :items="tableRows"
                      hover
                      class="elevation-0"
                    >
                      <template v-slot:header.full_name>
                        <span class="text-gray-700 dark:text-gray-100">Nombre</span>
                      </template>
                      <template v-slot:header.email>
                        <span class="text-gray-700 dark:text-gray-100">Correo</span>
                      </template>
                      <template v-slot:header.phone>
                        <span class="text-gray-700 dark:text-gray-100">Teléfono</span>
                      </template>
                      <template v-slot:header.user_type>
                        <span class="text-gray-700 dark:text-gray-100">Tipo</span>
                      </template>
                      <template v-slot:header.status>
                        <span class="text-gray-700 dark:text-gray-100">Estado</span>
                      </template>
                      <template v-slot:header.actions>
                        <span class="text-gray-700 dark:text-gray-100">Acciones</span>
                      </template>
                      <template v-slot:item.full_name="{ item }">
                        <span class="text-gray-900 dark:text-gray-200">{{ item.full_name }}</span>
                      </template>
                      <template v-slot:item.email="{ item }">
                        <span class="text-gray-900 dark:text-gray-200">{{ item.email }}</span>
                      </template>
                      <template v-slot:item.phone="{ item }">
                        <span class="text-gray-900 dark:text-gray-200">{{ item.phone }}</span>
                      </template>
                      <template v-slot:item.user_type="{ item }">
                        <span class="text-gray-900 dark:text-gray-200">{{ item.user_type }}</span>
                      </template>
                      <template v-slot:item.status="{ item }">
                        <v-chip
                          :color="item.status === 'Inactivo' ? 'error' : 'success'"
                          size="small"
                          class="text-white"
                        >
                          {{ item.status }}
                        </v-chip>
                      </template>
                      <template v-slot:item.actions="{ item }">
                        <div class="flex gap-2">
                          <v-btn
                            size="small"
                            icon="mdi-email"
                            variant="text"
                            class="text-gray-500 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400"
                            @click="handleInvite(item)"
                          />
                          <v-btn
                            size="small"
                            icon="mdi-pencil"
                            variant="text"
                            class="text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-100"
                            @click="openEditModal(item)"
                          />
                          <v-btn
                            size="small"
                            icon="mdi-delete"
                            variant="text"
                            class="text-gray-500 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400"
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
        <UserEditModal
          v-if="selectedUser !== null"
          :is-open="isEditModalOpen"
          :user="selectedUser"
          @update:is-open="isEditModalOpen = $event"
          @close="closeModal"
          @save="handleSave"
        />

        <UserInviteModal
          v-if="userToInvite"
          :is-open="isInviteModalOpen"
          :user="userToInvite"
          @update:is-open="isInviteModalOpen = $event"
          @confirm="handleInviteConfirm"
        />

        <DeleteUserModal
          v-if="userToDelete"
          :is-open="isDeleteModalOpen"
          :item="userToDelete"
          entity-name="User"
          display-field="full_name"
          @update:is-open="isDeleteModalOpen = $event"
          @confirm="confirmDelete"
          @cancel="userToDelete = null"
        />
      </div>
    </div>
  </ColorScheme>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useColorMode } from '#imports'
import AdminNavbar from '../../components/admin/AdminNavbar.vue'
import AdminSidebar from '../../components/admin/AdminSidebar.vue'
import UserEditModal from '../../components/admin/UserEditModal.vue'
import UserInviteModal from '../../components/admin/UserInviteModal.vue'
import DeleteUserModal from '../../components/admin/DeleteUserModal.vue'

const colorMode = useColorMode()
const supabase = useSupabaseClient()
const isLoading = ref(true)
const searchQuery = ref('')
const users = ref([])

definePageMeta({
  layout: 'admin',
  middleware: 'admin'
})

const fetchUsers = async () => {
  try {
    isLoading.value = true
    const { data, error } = await supabase
      .from('user_invites')
      .select('*')
    
    if (error) throw error
    users.value = data || []
  } catch (error) {
    console.error('Error fetching users:', error)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  fetchUsers()
})

const statusFilter = ref('all')
const filteredUsers = computed(() => {
  if (!users.value) return []
  
  const query = searchQuery.value.toLowerCase().trim()
  let filtered = users.value

  // Apply status filter
  if (statusFilter.value !== 'all') {
    filtered = filtered.filter(user => user.status === statusFilter.value)
  }

  // Apply search filter
  if (query) {
    filtered = filtered.filter(user => {
      const fullName = `${user.first_name} ${user.last_name}`.toLowerCase()
      return fullName.includes(query) ||
             user.email?.toLowerCase().includes(query) ||
             user.phone?.toLowerCase().includes(query)
    })
  }

  return filtered
})

const tableRows = computed(() => {
  return filteredUsers.value.map(user => ({
    ...user,
    full_name: `${user.first_name} ${user.last_name}`.trim(),
    actions: '' // placeholder for actions column
  }))
})

const headers = [
  { title: 'Nombre', key: 'full_name' },
  { title: 'Correo', key: 'email' },
  { title: 'Teléfono', key: 'phone' },
  { title: 'Tipo', key: 'user_type' },
  { title: 'Estado', key: 'status' },
  { title: 'Acciones', key: 'actions', sortable: false }
]

const isEditModalOpen = ref(false)
const isDeleteModalOpen = ref(false)
const selectedUser = ref(null)
const userToDelete = ref(null)
const isInviteModalOpen = ref(false)
const userToInvite = ref(null)

const openNewUserModal = () => {
  selectedUser.value = {
    id: null,
    full_name: '',
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    user_type: null,
    birthdate: null,
  }
  isEditModalOpen.value = true
}

const openEditModal = (user) => {
  console.log('Opening modal with user:', user)
  if (user && typeof user === 'object') {
    const { actions, ...userData } = user
    selectedUser.value = { ...userData }
    isEditModalOpen.value = true
  } else {
    console.error('Invalid user data:', user)
  }
}

const closeModal = () => {
  isEditModalOpen.value = false
  selectedUser.value = null
}

const handleSave = async (userData) => {
  closeModal()
  fetchUsers()
}

const handleDelete = (user) => {
  userToDelete.value = user
  isDeleteModalOpen.value = true
}

const confirmDelete = async () => {
    userToDelete.value = null
    isDeleteModalOpen.value = false
    fetchUsers()
}

const handleInvite = (user) => {
  userToInvite.value = user
  isInviteModalOpen.value = true
}

const handleInviteConfirm = () => {
  userToInvite.value = null
  isInviteModalOpen.value = false
  fetchUsers()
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