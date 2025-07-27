<template>
  <div class="min-h-screen bg-gray-50">
    <!-- Navbar -->
    <Navbar />
    
    <!-- Header -->
    <div class="bg-white shadow-sm pt-16">
      <div class="max-w-4xl mx-auto px-6 py-8">
        <div v-if="post">
          <h1 class="text-4xl font-bold text-gray-900 mb-4">{{ post.title }}</h1>
          <p v-if="post.summary" class="text-xl text-gray-600 mb-6">{{ post.summary }}</p>
          <div class="flex items-center text-sm text-gray-500">
            <v-icon class="mr-1">mdi-calendar</v-icon>
            {{ formatDate(post.created_at) }}
          </div>
        </div>
        
        <div v-else-if="loading" class="text-center py-12">
          <v-progress-circular indeterminate color="primary" size="64" />
          <p class="mt-4 text-gray-600">{{ $t('blog.post.loading') }}</p>
        </div>
        
        <div v-else class="text-center py-12">
          <v-icon size="64" color="gray" class="mb-4">mdi-file-document-outline</v-icon>
          <h2 class="text-2xl font-semibold text-gray-900 mb-2">{{ $t('blog.post.notFound.title') }}</h2>
          <p class="text-gray-600">{{ $t('blog.post.notFound.description') }}</p>
        </div>
      </div>
    </div>

    <!-- Content -->
    <div v-if="post" class="max-w-4xl mx-auto px-6 py-8">
      <div class="bg-white rounded-lg shadow-sm p-8">
        <!-- Featured Image -->
        <div v-if="post.image_url" class="mb-8">
          <img 
            :src="post.image_url" 
            :alt="post.title"
            class="w-full h-64 md:h-96 object-cover rounded-lg shadow-md"
          />
        </div>
        
        <article class="blog-content">
          <div v-html="post.content_html"></div>
        </article>
        
        <!-- PDF Download Link -->
        <div v-if="post.file_url" class="mt-8 pt-8 border-t border-gray-200">
          <a 
            :href="post.file_url" 
            target="_blank"
            class="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <v-icon class="mr-2">mdi-file-pdf-box</v-icon>
            {{ $t('blog.post.downloadPdf') }}
          </a>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <Footer />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useHead } from '@vueuse/head'

const route = useRoute()
const post = ref(null)
const loading = ref(true)

onMounted(async () => {
  try {
    const response = await $fetch(`/api/blog/posts/slug/${route.params.slug}`)
    
    if (response.success) {
      post.value = response.data
      if (post.value) {
        useHead({
          title: post.value.title,
          meta: [
            { name: 'description', content: post.value.summary },
            { property: 'og:title', content: post.value.title },
            { property: 'og:description', content: post.value.summary },
            { property: 'og:type', content: 'article' },
            { property: 'og:url', content: typeof window !== 'undefined' ? window.location.href : '' },
          ]
        })
      }
    } else {
      post.value = null
    }
  } catch (error) {
    console.error('Error fetching post:', error)
    post.value = null
  } finally {
    loading.value = false
  }
})

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  })
}
</script>

<style>
/* Global styles for blog content */
.blog-content {
  line-height: 1.6;
  color: #374151;
  max-width: 100%;
}

.blog-content h1 {
  font-size: 2.5rem;
  font-weight: 700;
  margin-top: 2rem;
  margin-bottom: 1rem;
  color: #111827;
  line-height: 1.2;
}

.blog-content h2 {
  font-size: 2rem;
  font-weight: 600;
  margin-top: 1.75rem;
  margin-bottom: 0.75rem;
  color: #1f2937;
  line-height: 1.3;
}

.blog-content h3 {
  font-size: 1.5rem;
  font-weight: 600;
  margin-top: 1.5rem;
  margin-bottom: 0.5rem;
  color: #374151;
  line-height: 1.4;
}

.blog-content p {
  margin-bottom: 1rem;
  line-height: 1.7;
  color: #374151;
}

.blog-content ul, .blog-content ol {
  margin: 1rem 0;
  padding-left: 2rem;
}

.blog-content li {
  margin-bottom: 0.5rem;
  line-height: 1.6;
}

.blog-content strong {
  font-weight: 700;
  color: #111827;
}

.blog-content em {
  font-style: italic;
  color: #4b5563;
}

.blog-content blockquote {
  border-left: 4px solid #e5e7eb;
  padding-left: 1rem;
  margin: 1rem 0;
  font-style: italic;
  color: #6b7280;
}

.blog-content br {
  margin-bottom: 0.5rem;
}

.blog-content img {
  max-width: 100%;
  height: auto;
  border-radius: 0.5rem;
  margin: 1.5rem 0;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
}

.blog-content img:hover {
  transform: scale(1.02);
  transition: transform 0.2s ease-in-out;
}

/* PDF Content Specific Styles */
.pdf-content {
  max-width: 100%;
}

.pdf-content header {
  margin-bottom: 2rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #e5e7eb;
}

.pdf-content header h1 {
  color: #111827;
  font-size: 2.5rem;
  font-weight: 700;
  margin-bottom: 1rem;
}

.pdf-content .summary {
  font-size: 1.25rem;
  color: #6b7280;
  font-style: italic;
  margin-bottom: 1rem;
}

.pdf-content .content {
  margin-top: 2rem;
}

.pdf-content .content h2 {
  color: #1f2937;
  font-size: 1.75rem;
  font-weight: 600;
  margin-top: 2rem;
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #e5e7eb;
}

.pdf-content .content h3 {
  color: #374151;
  font-size: 1.5rem;
  font-weight: 600;
  margin-top: 1.5rem;
  margin-bottom: 0.75rem;
}

.pdf-content .content p {
  margin-bottom: 1rem;
  line-height: 1.7;
  color: #374151;
}

.pdf-content .content ul {
  margin: 1rem 0;
  padding-left: 2rem;
}

.pdf-content .content ol {
  margin: 1rem 0;
  padding-left: 2rem;
}

.pdf-content .content li {
  margin-bottom: 0.5rem;
  line-height: 1.6;
}

.pdf-content .content strong {
  font-weight: 700;
  color: #111827;
}

.pdf-content .content em {
  font-style: italic;
  color: #4b5563;
}

.pdf-content .content br {
  margin-bottom: 0.5rem;
}

.pdf-content .alert {
  background-color: #f3f4f6;
  border: 1px solid #d1d5db;
  border-radius: 0.5rem;
  padding: 1rem;
  margin: 1rem 0;
}

.pdf-content .alert-info {
  background-color: #eff6ff;
  border-color: #93c5fd;
  color: #1e40af;
}
</style> 