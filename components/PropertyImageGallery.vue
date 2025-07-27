<template>
  <div class="relative">
    <!-- Main Image -->
    <div class="relative h-48 overflow-hidden rounded-t-2xl">
      <NuxtImg
        :src="currentImage"
        :alt="property.name"
        class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        format="webp"
        quality="80"
      />
      
      <!-- Property badges -->
      <div class="absolute top-4 left-4">
        <span class="bg-[#01265B] text-white px-3 py-1 rounded-full text-sm font-semibold">
          {{ property.objective }}
        </span>
      </div>
      <div class="absolute top-4 right-4">
        <span class="bg-white/90 text-gray-800 px-3 py-1 rounded-full text-sm font-semibold">
          {{ property.type }}
        </span>
      </div>
      
      <!-- Photo counter -->
      <div v-if="totalImages > 1" class="absolute bottom-4 left-4">
        <span class="bg-black/70 text-white px-3 py-1 rounded-full text-xs font-medium flex items-center gap-1">
          {{ currentImageIndex + 1 }}
          <Camera class="w-3 h-3" />
          {{ totalImages }}
        </span>
      </div>
      
      <!-- Navigation arrows -->
      <div v-if="totalImages > 1" class="absolute inset-0 flex items-center justify-between p-2">
        <!-- Previous button -->
        <button
          @click="previousImage"
          class="bg-white/80 hover:bg-white text-gray-800 p-2 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
          :class="{ 'opacity-50 cursor-not-allowed': currentImageIndex === 0 }"
          :disabled="currentImageIndex === 0"
        >
          <ChevronLeft class="w-4 h-4" />
        </button>
        
        <!-- Next button -->
        <button
          @click="nextImage"
          class="bg-white/80 hover:bg-white text-gray-800 p-2 rounded-full shadow-lg transition-all duration-200 hover:scale-110"
          :class="{ 'opacity-50 cursor-not-allowed': currentImageIndex === totalImages - 1 }"
          :disabled="currentImageIndex === totalImages - 1"
        >
          <ChevronRight class="w-4 h-4" />
        </button>
      </div>
      
      <!-- Video indicator -->
      <div v-if="property.videoCount && property.videoCount > 0" class="absolute bottom-4 right-4">
        <span class="bg-red-600 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
          <Play class="w-3 h-3" />
          {{ property.videoCount }} videos
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { Play, Camera, ChevronLeft, ChevronRight } from 'lucide-vue-next'

const props = defineProps({
  property: {
    type: Object,
    required: true
  }
})

// Current image index for navigation
const currentImageIndex = ref(0)

// Get all available images
const availableImages = computed(() => {
  const images = []
  
  // Add main image if available
  if (props.property.mainImage) {
    images.push(props.property.mainImage)
  }
  
  // Add images from media array
  if (props.property.media && props.property.media.length > 0) {
    const photoMedia = props.property.media.filter(m => m.type === 'photo')
    photoMedia.forEach(media => {
      if (!images.includes(media.link)) {
        images.push(media.link)
      }
    })
  }
  
  // If no images found, add placeholder
  if (images.length === 0) {
    images.push(`https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=400&q=80&${props.property.id}`)
  }
  
  return images
})

const totalImages = computed(() => availableImages.value.length)

const currentImage = computed(() => {
  return availableImages.value[currentImageIndex.value] || availableImages.value[0]
})

// Navigation functions
const nextImage = () => {
  if (currentImageIndex.value < totalImages.value - 1) {
    currentImageIndex.value++
  }
}

const previousImage = () => {
  if (currentImageIndex.value > 0) {
    currentImageIndex.value--
  }
}
</script>

<style scoped>
/* Add any additional styles here */
</style> 