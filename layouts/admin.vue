<script setup>
import { useTheme } from 'vuetify'
import { useColorMode } from '#imports'
import { useUserTheme } from '@/composables/useUserTheme'
import { ref, provide } from 'vue'

const loading = ref(true)
await useUserTheme()
loading.value = false
provide('themeLoading', loading)

const theme = useTheme()
const colorMode = useColorMode()

watchEffect(() => {
  theme.global.name.value = colorMode.value
})
</script>

<template>
  <ColorScheme placeholder="">
    <div :class="colorMode.value" class="min-h-screen w-full bg-gray-100 dark:bg-gray-900 transition-colors duration-200">
      <slot v-if="!loading" />
    </div>
  </ColorScheme>
</template> 