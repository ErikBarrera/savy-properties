<template>
    <div class="min-h-screen">
      <AdminSidebar />
      
      <div class="pl-64"> <!-- Offset for sidebar width -->
        <AdminNavbar title="Herramientas" />
        
        <div class="pt-[64px]">
          <div class="p-6">
            <div class="max-w-[1400px] mx-auto">
              <!-- Tools Grid -->
              <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <!-- Mortgage Calculator Card -->
                <v-card class="rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200">
                  <v-card-text class="p-6">
                    <div class="flex items-start gap-4">
                      <v-icon
                        icon="mdi-calculator"
                        size="40"
                        color="primary"
                        class="mt-1"
                      />
                      <div>
                        <h3 class="text-xl font-semibold mb-2">
                          Calculadora Hipotecaria
                        </h3>
                        <p>
                          Calcula pagos mensuales, intereses totales y genera tablas de amortización para préstamos hipotecarios.
                        </p>
                      </div>
                    </div>
                  </v-card-text>
                  <v-card-actions class="justify-center pb-6">
                    <v-btn
                      color="primary"
                      to="/admin/mortgage"
                      class="px-6"
                    >
                      Usar Calculadora
                    </v-btn>
                  </v-card-actions>
                </v-card>
  
                <!-- Blog Management Card -->
                <v-card class="rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200">
                  <v-card-text class="p-6">
                    <div class="flex items-start gap-4">
                      <v-icon
                        icon="mdi-pencil-edit"
                        size="40"
                        color="primary"
                        class="mt-1"
                      />
                      <div>
                        <h3 class="text-xl font-semibold mb-2">
                          Gestión de Blog
                        </h3>
                        <p>
                          Crea y edita posts del blog con un editor WYSIWYG. Incluye opciones para adjuntar PDFs como descargas.
                        </p>
                      </div>
                    </div>
                  </v-card-text>
                  <v-card-actions class="justify-center pb-6">
                    <v-btn
                      color="primary"
                      to="/admin/blog"
                      class="px-6"
                    >
                      Gestionar Blog
                    </v-btn>
                  </v-card-actions>
                </v-card>

                <!-- More tool cards can be added here -->
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </template>
  
  <script setup>
  import AdminNavbar from '../../components/admin/AdminNavbar.vue'
  import AdminSidebar from '../../components/admin/AdminSidebar.vue'
  </script>
  
  <style scoped>
  .v-card {
    transition: all 0.2s ease-in-out;
  }
  
  .v-card:hover {
    transform: translateY(-2px);
  }
  </style> 