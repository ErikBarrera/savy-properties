<template>
  <div class="aspect-[9/16] w-full max-w-xs mx-auto relative bg-black rounded-xl overflow-hidden shadow-lg">
    <img
      :src="`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`"
      class="w-full h-full object-cover"
      loading="lazy"
      :alt="`Video thumbnail for ${videoId}`"
      @click="showIframe = true"
    />
    <button
      v-if="!showIframe"
      @click="showIframe = true"
      class="absolute inset-0 flex items-center justify-center text-white text-6xl hover:scale-110 transition-transform duration-200 group"
    >
      <div class="bg-black/50 rounded-full p-4 group-hover:bg-black/70 transition-colors duration-200">
        <svg class="w-16 h-16" fill="currentColor" viewBox="0 0 24 24">
          <path d="M8 5v14l11-7z"/>
        </svg>
      </div>
    </button>
    <iframe
      v-if="showIframe"
      :src="`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`"
      frameborder="0"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
      allowfullscreen
      class="absolute inset-0 w-full h-full"
      title="YouTube video player"
    />
  </div>
</template>

<script setup>
const props = defineProps({
  videoId: {
    type: String,
    required: true
  }
})

const showIframe = ref(false)
</script> 