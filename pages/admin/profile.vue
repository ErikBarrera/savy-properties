<script setup>
import { useColorMode } from '#imports'
const colorMode = useColorMode()


definePageMeta({
  layout: 'admin',
  middleware: 'admin'
})
</script>

<template>
  <div :class="colorMode.value === 'dark' ? 'bg-gray-900' : 'bg-gray-100'" class="min-h-screen flex flex-col justify-center py-12 sm:px-6 lg:px-8">
    <div class="sm:mx-auto sm:w-full sm:max-w-md">
      <h2 :class="colorMode.value === 'dark' ? 'text-white' : 'text-gray-900'" class="mt-6 text-center text-3xl font-extrabold">
          Configuración de Perfil
      </h2>
      <p :class="colorMode.value === 'dark' ? 'text-gray-400' : 'text-gray-600'" class="mt-2 text-center text-sm">
        Administra tu información y preferencias
      </p>
    </div>

    <div class="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
      <div :class="colorMode.value === 'dark' ? 'bg-gray-800' : 'bg-white'" class="py-8 px-4 shadow sm:rounded-lg sm:px-10">
        <Account />
      </div>
    </div>
  </div>
</template>
