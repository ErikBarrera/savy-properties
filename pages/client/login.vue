<script setup>
const user = useSupabaseUser()

definePageMeta({
  layout: 'admin'
})

if (user.value) {
  navigateTo('/client/profile')
}

watch(user, (val) => {
  if (val) {
    navigateTo('/client/profile')
  }
})
</script>

<template>
  <div>
    <Auth
      title="Iniciar Sesión"
      description="Inicia sesión con tu email"
      marketingText="Bienvenido a tu portal de cliente."
      marketingLink="#"
      marketingLinkText="LEARN MORE"
      image="https://images.unsplash.com/photo-1464983953574-0892a716854b?auto=format&fit=crop&w=800&q=80"
    />
  </div>
</template> 