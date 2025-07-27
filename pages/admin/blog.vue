<template>
  <ColorScheme placeholder="">
    <div class="min-h-screen">
      <AdminSidebar />
      <div class="pl-64">
        <AdminNavbar title="Blog" />
        <div class="pt-[64px]">
          <div class="p-6">
            <div class="max-w-[1400px] mx-auto">
              <!-- Search and Actions Bar -->
              <div class="rounded-lg p-4 shadow-sm mb-6">
                <div class="flex justify-between items-center gap-2">
                  <div class="flex gap-4 items-center">
                    <v-text-field
                      v-model="searchQuery"
                      prepend-inner-icon="mdi-magnify"
                      placeholder="Buscar posts..."
                      variant="solo-filled"
                      density="comfortable"
                      hide-details
                      clearable
                      @click:clear="searchQuery = ''"
                      :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
                      color="surface"
                      class="w-96 custom-dark-search"
                    />
                  </div>
                  <v-btn
                    color="primary"
                    prepend-icon="mdi-plus"
                    @click="openCreateModal"
                    :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
                    class="shadow-md"
                  >
                    Nuevo Post
                  </v-btn>
                </div>
              </div>
              <!-- Posts List -->
              <v-card class="rounded-lg shadow-sm">
                <v-card-text class="pa-0">
                  <div v-if="loading" class="text-center py-16">
                    <v-progress-circular indeterminate color="primary" size="32" />
                    <p class="mt-2 text-gray-600 dark:text-gray-400">Cargando posts...</p>
                  </div>
                  <div v-else-if="filteredPosts.length === 0" class="text-center py-16">
                    <v-icon size="48" color="gray" class="mb-4">mdi-file-document-outline</v-icon>
                    <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No hay posts disponibles</h3>
                    <p class="text-gray-600 dark:text-gray-400 mb-4">Crea tu primer post para comenzar.</p>
                    <v-btn
                      color="primary"
                      prepend-icon="mdi-plus"
                      @click="openCreateModal"
                      :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
                    >
                      Crear Primer Post
                    </v-btn>
                  </div>
                  <div v-else>
                    <div
                      v-for="post in filteredPosts"
                      :key="post.id"
                      class="p-6 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                    >
                      <div class="flex items-center justify-between">
                        <div class="flex-1">
                          <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">{{ post.title }}</h3>
                          <p v-if="post.summary" class="text-gray-600 dark:text-gray-400 mb-2">{{ post.summary }}</p>
                          <div class="flex items-center text-sm text-gray-500 dark:text-gray-400">
                            <v-icon class="mr-1">mdi-calendar</v-icon>
                            {{ formatDate(post.created_at) }}
                            <span class="mx-2">•</span>
                            <v-icon class="mr-1">mdi-link</v-icon>
                            {{ post.slug }}
                          </div>
                        </div>
                        <div class="flex items-center space-x-2">
                          <v-btn
                            size="small"
                            icon="mdi-pencil"
                            variant="text"
                            class="text-gray-500 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400"
                            @click="editPost(post)"
                          />
                          <v-btn
                            size="small"
                            icon="mdi-delete"
                            variant="text"
                            class="text-gray-500 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400"
                            @click="deletePost(post.id)"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </v-card-text>
              </v-card>
            </div>
          </div>
        </div>
        
        <!-- Blog Modal -->
        <BlogModal
          :is-open="showModal"
          :editing-post="editingPost"
          @close="closeModal"
          @saved="handlePostSaved"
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
import BlogModal from '../../components/admin/BlogModal.vue'

const colorMode = useColorMode()
const searchQuery = ref('')
const posts = ref([])
const loading = ref(true)
const showModal = ref(false)
const editingPost = ref(null)

const filteredPosts = computed(() => {
  if (!searchQuery.value) return posts.value
  const query = searchQuery.value.toLowerCase().trim()
  return posts.value.filter(post =>
    post.title.toLowerCase().includes(query) ||
    (post.summary && post.summary.toLowerCase().includes(query)) ||
    (post.slug && post.slug.toLowerCase().includes(query))
  )
})

onMounted(async () => {
  await loadPosts()
})

const loadPosts = async () => {
  try {
    loading.value = true
    const { data, error } = await $fetch('/api/blog/posts')
    
    if (error) {
      console.error('Error loading posts:', error)
    } else {
      posts.value = data || []
    }
  } catch (error) {
    console.error('Error loading posts:', error)
  } finally {
    loading.value = false
  }
}

const openCreateModal = () => {
  editingPost.value = null
  showModal.value = true
}

const editPost = (post) => {
  editingPost.value = post
  showModal.value = true
}

const closeModal = () => {
  showModal.value = false
  editingPost.value = null
}

const handlePostSaved = async (savedPost) => {
  // Refresh the posts list after a post is saved
  await loadPosts()
}

const deletePost = async (postId) => {
  if (!confirm('Are you sure you want to delete this post?')) {
    return
  }
  
  try {
    const { error } = await $fetch(`/api/blog/posts/${postId}`, {
      method: 'DELETE'
    })
    
    if (error) {
      console.error('Error deleting post:', error)
    } else {
      await loadPosts()
    }
  } catch (error) {
    console.error('Error deleting post:', error)
  }
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}
</script>

 