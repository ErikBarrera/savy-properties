<script setup>
const user = useSupabaseUser()

definePageMeta({
  layout: 'admin'
})

if (user.value) {
  navigateTo('/admin/users')
}

watch(user, (val) => {
  if (val) {
    navigateTo('/admin/users')
  }
})
</script>

<template>
  <div>
    <Auth
      title="Iniciar Sesión"
      description="Inicia sesión con tu email"
      marketingText="Una nueva forma de experienciar la inmobiliaria en el espacio virtual infinito."
      marketingLink="#"
      marketingLinkText="LEARN MORE"
      image="https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=800&q=80"
    />
  </div>
</template>