<template>
  <div class="relative min-h-screen overflow-hidden">
    <!-- Background Image -->
    <img
      src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1500&q=80"
      alt="Luxury Residence"
      class="absolute inset-0 w-full h-full object-cover object-center"
    />
    <!-- Overlay -->
    <div class="absolute inset-0 bg-gradient-to-r from-gray-900/70 to-gray-700/30" />

    <!-- Navbar -->
    <nav class="flex items-center justify-between px-10 py-6 relative">
      <div class="text-2xl font-bold text-gray-900 dark:text-white">Global Investments</div>
      <div class="flex items-center gap-8 text-lg font-medium text-gray-700 dark:text-gray-200">
        <a href="#" class="hover:text-blue-900 transition">Properties</a>
        <a href="#" class="hover:text-blue-900 transition">Featured</a>
        <a href="#" class="hover:text-blue-900 transition">Blog</a>
        <a href="#" class="hover:text-blue-900 transition">Contact</a>
      </div>
      <button class="bg-blue-900 text-white px-5 py-2 rounded-lg font-semibold shadow hover:bg-blue-800 transition">View Listings</button>
    </nav>

    <!-- Hero Section -->
    <section class="px-10 pt-24 pb-32 max-w-4xl relative">
      <span class="inline-block bg-blue-100 text-blue-900 px-4 py-1 rounded-full mb-4 font-medium">Premium Properties</span>
      <h1 class="text-5xl md:text-6xl font-extrabold text-white leading-tight mb-6 drop-shadow-lg">
        Find Your Perfect<br />Luxury Residence
      </h1>
      <p class="text-xl text-gray-200 mb-10 max-w-2xl">
        Discover exceptional properties in the most prestigious locations worldwide. Experience luxury living at its finest.
      </p>
      <div class="flex gap-4">
        <button class="bg-blue-900 text-white px-7 py-3 rounded-lg font-semibold text-lg shadow hover:bg-blue-800 transition">Browse Properties</button>
        <button class="bg-white/70 text-blue-900 px-7 py-3 rounded-lg font-semibold text-lg shadow hover:bg-white/90 transition flex items-center gap-2">
          Contact Agent
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg>
        </button>
      </div>
    </section>

    <!-- Floating Property Card -->
    <div class="absolute bottom-10 right-10 w-96 max-w-full bg-white/90 rounded-2xl shadow-xl p-6 flex flex-col gap-3">
      <div class="text-lg font-semibold">Luxury Downtown Penthouse</div>
      <div class="flex items-center text-gray-500 gap-2 text-sm">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
        San Francisco, CA
      </div>
      <div class="text-2xl font-bold text-gray-900">$3,950,000</div>
      <div class="flex items-center justify-between mt-2">
        <div class="flex gap-1">
          <span class="inline-block w-2 h-2 bg-blue-900 rounded-full"></span>
          <span class="inline-block w-2 h-2 bg-gray-300 rounded-full"></span>
        </div>
        <a href="#" class="text-blue-900 font-semibold flex items-center gap-1 hover:underline">View Details <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M17 8l4 4m0 0l-4 4m4-4H3"/></svg></a>
      </div>
    </div>
  </div>
</template> 