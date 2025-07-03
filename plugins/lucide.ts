import { defineNuxtPlugin } from '#app'
import * as icons from 'lucide-vue-next'

export default defineNuxtPlugin((nuxtApp) => {
  for (const [name, component] of Object.entries(icons)) {
    // Only register actual Vue components (those that are functions and not the default export)
    if (typeof component === 'function' && name !== 'default') {
      nuxtApp.vueApp.component(name, component as any)
    }
  }
})