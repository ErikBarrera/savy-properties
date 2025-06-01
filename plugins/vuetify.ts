import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import { useColorMode } from '#imports'

export default defineNuxtPlugin((app) => {
  const colorMode = useColorMode()
  
  const vuetify = createVuetify({
    theme: {
      defaultTheme: colorMode.value,
      themes: {
        light: {
          dark: false,
          colors: {
            background: '#ffffff',
            surface: '#ffffff',
            primary: '#3b82f6',
            secondary: '#64748b',
            accent: '#82b1ff',
            error: '#ef4444',
            info: '#3b82f6',
            success: '#22c55e',
            warning: '#f59e0b',
          }
        },
        dark: {
          dark: true,
          colors: {
            background: '#1f2937',
            surface: '#232b38',
            primary: '#3b82f6',
            secondary: '#94a3b8',
            accent: '#82b1ff',
            error: '#ef4444',
            info: '#3b82f6',
            success: '#22c55e',
            warning: '#f59e0b',
          }
        }
      }
    }
  })

  // Watch for color mode changes and update Vuetify theme
  watch(() => colorMode.value, (newValue) => {
    vuetify.theme.global.name.value = newValue
  }, { immediate: true })

  app.vueApp.use(vuetify)
})