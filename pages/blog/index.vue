<template>
  <div class="min-h-screen bg-white text-gray-800">
    <!-- Navbar -->
    <Navbar />

    <!-- Hero Section -->
    <section class="relative py-24 bg-gradient-to-br from-[#01265B]/5 via-[#09015B]/5 to-[#01535B]/5 px-6">
      <div class="max-w-7xl mx-auto text-center">
        <div class="inline-flex items-center gap-2 bg-gradient-to-r from-[#01265B] to-[#01265B] text-white rounded-full px-6 py-3 mb-6 shadow-lg">
          <FileText class="w-5 h-5" />
          <span class="text-sm font-semibold">{{ $t('blog.badge') }}</span>
        </div>
        <h1 class="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 text-[#01265B]">
          {{ $t('blog.hero.title') }}
        </h1>
        <p class="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
          {{ $t('blog.hero.subtitle') }}
        </p>
      </div>
    </section>

    <!-- Blog Posts Grid -->
    <section class="py-16 px-6">
      <div class="max-w-7xl mx-auto">
        <div v-if="loading" class="text-center py-16">
          <div class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#01265B] to-[#01535B] rounded-full mb-6">
            <Loader2 class="w-8 h-8 text-white animate-spin" />
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">{{ $t('blog.loading') }}</h3>
        </div>
        <div v-else-if="posts.length === 0" class="text-center py-16">
          <div class="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#01265B] to-[#01535B] rounded-full mb-6">
            <FileText class="w-8 h-8 text-white" />
          </div>
          <h3 class="text-xl font-semibold text-gray-900 mb-2">{{ $t('blog.noPosts.title') }}</h3>
          <p class="text-gray-600">{{ $t('blog.noPosts.description') }}</p>
        </div>
        <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <article 
            v-for="post in posts" 
            :key="post.id"
            class="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 border border-gray-200 hover:border-[#01265B]/30 relative overflow-hidden group cursor-pointer"
            @click="navigateToPost(post.slug)"
          >
            <div class="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#01265B] to-[#01535B]"></div>
            
            <!-- Featured Image -->
            <div v-if="post.image_url" class="h-48 overflow-hidden">
              <img 
                :src="post.image_url" 
                :alt="post.title"
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            
            <div class="p-8">
              <div class="flex items-center text-sm text-gray-500 mb-4">
                <Calendar class="w-4 h-4 mr-2" />
                {{ formatDate(post.created_at) }}
              </div>
              <h3 class="text-xl font-bold text-gray-900 mb-4 group-hover:text-[#01265B] transition-colors duration-300 line-clamp-2">
                {{ post.title }}
              </h3>
              <p v-if="post.summary" class="text-gray-600 mb-6 leading-relaxed line-clamp-3">
                {{ post.summary }}
              </p>
              <div class="flex items-center text-[#01265B] font-semibold group-hover:translate-x-2 transition-transform duration-300">
                {{ $t('blog.readMore') }}
                <ArrowRight class="w-4 h-4 ml-2" />
              </div>
            </div>
            <div class="absolute inset-0 bg-gradient-to-br from-[#01265B]/5 to-[#01535B]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </article>
        </div>
      </div>
    </section>

    <!-- Footer -->
    <Footer />
  </div>
</template>

<script setup>
import Navbar from '~/components/Navbar.vue'
import { ref, onMounted } from 'vue'
import { FileText, Calendar, ArrowRight, Loader2 } from 'lucide-vue-next'

const posts = ref([])
const loading = ref(true)

const fetchPosts = async () => {
  try {
    loading.value = true
    const response = await $fetch('/api/blog/posts')
    posts.value = response.data || []
  } catch (error) {
    console.error('Error fetching posts:', error)
    posts.value = []
  } finally {
    loading.value = false
  }
}

const navigateToPost = (slug) => {
  navigateTo(`/blog/${slug}`)
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}

onMounted(fetchPosts)
</script>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.line-clamp-3 {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
</style> 