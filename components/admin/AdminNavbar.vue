<template>
  <ColorScheme placeholder="">
    <v-app-bar
      class="border-b border-gray-200 dark:border-gray-700"
      :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
      elevation="0"
      :style="{ left: '256px', width: 'calc(100% - 256px)' }"
    >
      <div class="max-w-[1400px] mx-auto px-4 h-16 flex justify-between items-center w-full">
        <!-- Page Title -->
        <h1 class="text-lg font-semibold text-gray-700 dark:text-gray-100">
          {{ title }}
        </h1>
      </div>
    </v-app-bar>
  </ColorScheme>
</template>

<script setup>
const colorMode = useColorMode()

defineProps({
  title: {
    type: String,
    required: true
  }
})
</script>

<style>
.v-app-bar {
  background-color: var(--v-theme-surface) !important;
}
</style> 