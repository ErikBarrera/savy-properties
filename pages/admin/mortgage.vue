<template>
      <ColorScheme placeholder="">
    <div class="min-h-screen bg-gray-100 dark:bg-gray-900">
      <AdminSidebar />
      
      <div class="pl-64"> <!-- Offset for sidebar width -->
        <AdminNavbar title="Calculadora de Hipoteca" />
        
        <div class="pt-[64px]">
          <div class="p-6">
            <div class="max-w-[1400px] mx-auto">
              <!-- Calculator Form -->
                <v-form class="mb-8" @submit.prevent="calculateMortgage" >
                  <v-row>
                    <v-col cols="12" md="4">
                      <v-select
                        v-model="selectedClient"
                        :items="clients"
                        item-title="company"
                        item-value="id"
                        label="Cliente"
                        variant="solo-filled"
                        density="comfortable"
                        color="surface"
                        required
                        class="pt-2"
                        return-object
                        :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
                      />
                    </v-col>
                    <v-col cols="12" md="4">
                      <v-text-field
                        v-model.number="propertyAmount"
                        label="Monto de la Propiedad"
                        type="number"
                        prefix="$"
                        variant="solo-filled"
                        color="surface"
                        density="comfortable"
                        required
                        class="pt-2"
                        :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
                      />
                    </v-col>
                    <v-col cols="12" md="4">
                      <v-text-field
                        v-model.number="downPayment"
                        label="Monto de Enganche"
                        type="number"
                        prefix="$"
                        variant="solo-filled"
                        color="surface"
                        density="comfortable"
                        required
                        class="pt-2"
                        :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
                      />
                    </v-col>
                    <v-col cols="12" md="4">
                      <v-text-field
                        v-model.number="interestRate"
                        label="Tasa de Interés (%)"
                        type="number"
                        suffix="%"
                        variant="solo-filled"
                        color="surface"
                        density="comfortable"
                        required
                        class="pt-2"
                        :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
                      />
                    </v-col>
                    <v-col cols="12" md="4">
                      <v-text-field
                        v-model.number="loanTerm"
                        label="Plazo (Meses)"
                        type="number"
                        suffix="meses"
                        variant="solo-filled"
                        color="surface"
                        density="comfortable"
                        required
                        class="pt-2"
                        :theme="colorMode.value === 'dark' ? 'dark' : 'light'"
                      />
                    </v-col>
                  </v-row>
  
                  <div class="d-flex justify-end mt-4">
                    <v-btn
                      color="primary"
                      type="submit"
                      :loading="isCalculating"
                    >
                      Calcular
                    </v-btn>
                  </div>
                </v-form>
  
              <!-- Results -->
              <v-card v-if="loanSummary" class="rounded-lg shadow-sm p-6">
                <div class="d-flex justify-between align-center mb-4">
                  <h2 class="text-xl font-semibold">Resumen del Préstamo</h2>
                  <v-btn
                    color="primary"
                    prepend-icon="mdi-file-pdf"
                    @click="exportToPDF"
                  >
                    Exportar PDF
                  </v-btn>
                </div>
                
                <v-row>
                  <v-col cols="12" md="4">
                    <v-card variant="outlined" class="pa-4">
                      <h3 class="text-lg font-medium mb-3">Monto de la Propiedad</h3>
                      <div class="text-2xl font-bold text-primary">
                        ${{ formatNumber(loanSummary.propertyAmount) }}
                      </div>
                    </v-card>
                  </v-col>
  
                  <v-col cols="12" md="4">
                    <v-card variant="outlined" class="pa-4">
                      <h3 class="text-lg font-medium mb-3">Enganche</h3>
                      <div class="text-2xl font-bold text-primary">
                        ${{ formatNumber(loanSummary.downPayment) }}
                      </div>
                      <div class="text-sm mt-1">
                        {{ ((loanSummary.downPayment / loanSummary.propertyAmount) * 100).toFixed(1) }}% del valor
                      </div>
                    </v-card>
                  </v-col>
  
                  <v-col cols="12" md="4">
                    <v-card variant="outlined" class="pa-4">
                      <h3 class="text-lg font-medium mb-3">Monto del Préstamo</h3>
                      <div class="text-2xl font-bold text-primary">
                        ${{ formatNumber(loanSummary.loanAmount) }}
                      </div>
                      <div class="text-sm mt-1">
                        {{ ((loanSummary.loanAmount / loanSummary.propertyAmount) * 100).toFixed(1) }}% del valor
                      </div>
                    </v-card>
                  </v-col>
                </v-row>
  
                <v-row class="mt-4">
                  <v-col cols="12" md="6">
                    <v-card variant="outlined" class="pa-4">
                      <h3 class="text-lg font-medium mb-3">Pagos Mensuales</h3>
                      <div class="text-2xl font-bold text-primary">
                        ${{ formatNumber(loanSummary.monthlyPayment) }}
                      </div>
                      <div class="text-sm mt-1">
                        por {{ loanTerm }} meses
                      </div>
                    </v-card>
                  </v-col>
  
                  <v-col cols="12" md="6">
                    <v-card variant="outlined" class="pa-4">
                      <h3 class="text-lg font-medium mb-3">Total a Pagar</h3>
                      <div class="text-2xl font-bold text-primary">
                        ${{ formatNumber(loanSummary.totalPayment) }}
                      </div>
                      <div class="text-sm mt-1">
                        Incluye ${{ formatNumber(loanSummary.totalInterest) }} en intereses
                      </div>
                    </v-card>
                  </v-col>
                </v-row>
  
                <!-- Amortization Table -->
                <div class="mt-6">
                  <h3 class="text-lg font-medium mb-3">Tabla de Amortización</h3>
                  <div class="dark-table-wrapper">
                    <v-table class="elevation-1">
                      <thead>
                        <tr>
                          <th>Mes</th>
                          <th>Pago</th>
                          <th>Principal</th>
                          <th>Interés</th>
                          <th>Balance</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="(payment, index) in loanSummary.schedule" :key="index">
                          <td>{{ index + 1 }}</td>
                          <td>${{ formatNumber(payment.payment) }}</td>
                          <td>${{ formatNumber(payment.principal) }}</td>
                          <td>${{ formatNumber(payment.interest) }}</td>
                          <td>${{ formatNumber(payment.balance) }}</td>
                        </tr>
                      </tbody>
                    </v-table>
                  </div>
                </div>
              </v-card>
            </div>
          </div>
        </div>
      </div>
    </div>
</ColorScheme>
  </template>
  
  <script setup>
  import { ref, computed } from 'vue'
  import AdminNavbar from '../../components/admin/AdminNavbar.vue'
  import AdminSidebar from '../../components/admin/AdminSidebar.vue'
  import { Loan } from 'loanjs'
  import { useSupabaseClient, useColorMode } from '#imports'
  
  // Initialize Supabase client
  const supabase = useSupabaseClient()
  const colorMode = useColorMode()

  definePageMeta({
  layout: 'admin',
  middleware: 'admin'
})
  
  // Fetch clients data using Supabase
  const { data: clientsData } = await useAsyncData('clients', async () => {
    const { data, error } = await supabase
      .from('clients')
      .select('*')
      .order('company', { ascending: true })
  
    if (error) {
      console.error('Error fetching clients:', error)
      return []
    }
  
    return data
  })
  
  const clients = computed(() => clientsData.value || [])
  
  const propertyAmount = ref(0)
  const downPayment = ref(0)
  const interestRate = ref(0)
  const loanTerm = ref(0)
  const isCalculating = ref(false)
  const loanSummary = ref(null)
  const selectedClient = ref(null)
  
  const calculateMortgage = () => {
    isCalculating.value = true
    
    try {
      // Calculate loan amount by subtracting down payment from property amount
      const loanAmount = propertyAmount.value - downPayment.value
  
      console.log('Input values:', {
        clientId: selectedClient.value?.id,
        propertyAmount: propertyAmount.value,
        downPayment: downPayment.value,
        loanAmount,
        interestRate: interestRate.value,
        loanTerm: loanTerm.value
      })
  
      const loan = new Loan(
        loanAmount,         // amount
        loanTerm.value,     // installmentsNumber
        interestRate.value, // interestRate (in percent)
        'annuity'          // loanType: 'annuity' | 'annuityDue' | 'diminishing'
      )
  
      loanSummary.value = {
        clientId: selectedClient.value?.id,
        propertyAmount: propertyAmount.value,
        downPayment: downPayment.value,
        loanAmount,
        monthlyPayment: loan.installments[0].installment,
        totalPayment: loan.sum,
        totalInterest: loan.interestSum,
        schedule: loan.installments.map(installment => ({
          payment: installment.installment,
          principal: installment.capital,
          interest: installment.interest,
          balance: installment.remain
        }))
      }
    } catch (error) {
      console.error('Error calculating mortgage:', error)
    } finally {
      isCalculating.value = false
    }
  }
  
  const formatNumber = (number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(number)
  }
  
  const exportToPDF = async () => {
    // Dynamically import jsPDF and its plugin
    const { jsPDF } = await import('jspdf')
    const { applyPlugin } = await import('jspdf-autotable')
    
    // Apply the plugin to jsPDF
    applyPlugin(jsPDF)
    
    const doc = new jsPDF()
    
    // Add company header
    doc.setFontSize(24)
    doc.setTextColor(66, 66, 66) // Dark gray
    doc.text('Global Investments', 105, 20, { align: 'center' })
    
    // Add client information section
    doc.setFontSize(14)
    doc.setTextColor(66, 66, 66)
    doc.text('Información del Cliente', 20, 40)
    
    // Draw client info card
    doc.setDrawColor(224, 224, 224) // Light gray border
    doc.setFillColor(255, 255, 255) // White background
    doc.roundedRect(20, 45, 170, 30, 3, 3, 'FD') // Rounded rectangle with fill and draw
    
    doc.setFontSize(12)
    doc.setTextColor(51, 65, 85) // Slate-700
    doc.text(`Empresa: ${selectedClient.value.company}`, 25, 55)
    doc.text(`Teléfono: ${selectedClient.value.phone || 'No disponible'}`, 25, 62)
    doc.text(`Email: ${selectedClient.value.email || 'No disponible'}`, 25, 69)
    
    // Add property and loan details section
    doc.setFontSize(14)
    doc.setTextColor(66, 66, 66)
    doc.text('Detalles de la Propiedad y Préstamo', 20, 90)
    
    // Draw property amount card
    doc.setDrawColor(224, 224, 224)
    doc.setFillColor(255, 255, 255)
    doc.roundedRect(20, 95, 55, 40, 3, 3, 'FD')
    
    doc.setFontSize(12)
    doc.setTextColor(51, 65, 85)
    doc.text('Monto de la', 25, 105)
    doc.text('Propiedad', 25, 112)
    doc.setFontSize(14)
    doc.setTextColor(59, 130, 246) // Blue-500
    doc.text(`$${formatNumber(loanSummary.value.propertyAmount)}`, 25, 125)
    
    // Draw down payment card
    doc.setDrawColor(224, 224, 224)
    doc.setFillColor(255, 255, 255)
    doc.roundedRect(80, 95, 55, 40, 3, 3, 'FD')
    
    doc.setFontSize(12)
    doc.setTextColor(51, 65, 85)
    doc.text('Enganche', 85, 105)
    doc.setFontSize(14)
    doc.setTextColor(59, 130, 246)
    doc.text(`$${formatNumber(loanSummary.value.downPayment)}`, 85, 125)
    doc.setFontSize(10)
    doc.setTextColor(100, 116, 139) // Slate-500
    doc.text(`${((loanSummary.value.downPayment / loanSummary.value.propertyAmount) * 100).toFixed(1)}% del valor`, 85, 132)
    
    // Draw loan amount card
    doc.setDrawColor(224, 224, 224)
    doc.setFillColor(255, 255, 255)
    doc.roundedRect(140, 95, 55, 40, 3, 3, 'FD')
    
    doc.setFontSize(12)
    doc.setTextColor(51, 65, 85)
    doc.text('Monto del', 145, 105)
    doc.text('Préstamo', 145, 112)
    doc.setFontSize(14)
    doc.setTextColor(59, 130, 246)
    doc.text(`$${formatNumber(loanSummary.value.loanAmount)}`, 145, 125)
    doc.setFontSize(10)
    doc.setTextColor(100, 116, 139)
    doc.text(`${((loanSummary.value.loanAmount / loanSummary.value.propertyAmount) * 100).toFixed(1)}% del valor`, 145, 132)
    
    // Add loan details
    doc.setFontSize(12)
    doc.setTextColor(51, 65, 85)
    doc.text(`Tasa de Interés: ${interestRate.value}%`, 20, 150)
    doc.text(`Plazo: ${loanTerm.value} meses`, 20, 157)
    
    // Add monthly payment card
    doc.setDrawColor(224, 224, 224)
    doc.setFillColor(255, 255, 255)
    doc.roundedRect(20, 170, 85, 40, 3, 3, 'FD')
    
    doc.setFontSize(12)
    doc.setTextColor(51, 65, 85)
    doc.text('Pagos Mensuales', 25, 180)
    doc.setFontSize(14)
    doc.setTextColor(59, 130, 246)
    doc.text(`$${formatNumber(loanSummary.value.monthlyPayment)}`, 25, 195)
    doc.setFontSize(10)
    doc.setTextColor(100, 116, 139)
    doc.text(`por ${loanTerm.value} meses`, 25, 202)
    
    // Add total payment card
    doc.setDrawColor(224, 224, 224)
    doc.setFillColor(255, 255, 255)
    doc.roundedRect(110, 170, 85, 40, 3, 3, 'FD')
    
    doc.setFontSize(12)
    doc.setTextColor(51, 65, 85)
    doc.text('Total a Pagar', 115, 180)
    doc.setFontSize(14)
    doc.setTextColor(59, 130, 246)
    doc.text(`$${formatNumber(loanSummary.value.totalPayment)}`, 115, 195)
    doc.setFontSize(10)
    doc.setTextColor(100, 116, 139)
    doc.text(`Incluye $${formatNumber(loanSummary.value.totalInterest)} en intereses`, 115, 202)
    
    // Add amortization table section
    doc.setFontSize(14)
    doc.setTextColor(66, 66, 66)
    doc.text('Tabla de Amortización', 20, 230)
    
    const tableData = loanSummary.value.schedule.map((payment, index) => [
      (index + 1).toString(),
      `$${formatNumber(payment.payment)}`,
      `$${formatNumber(payment.principal)}`,
      `$${formatNumber(payment.interest)}`,
      `$${formatNumber(payment.balance)}`
    ])
    
    doc.autoTable({
      startY: 235,
      head: [['Mes', 'Pago', 'Principal', 'Interés', 'Balance']],
      body: tableData,
      theme: 'grid',
      headStyles: { 
        fillColor: [248, 250, 252], // Slate-50
        textColor: [100, 116, 139], // Slate-500
        fontStyle: 'bold',
        fontSize: 10
      },
      styles: { 
        fontSize: 9,
        cellPadding: 3,
        textColor: [51, 65, 85] // Slate-700
      },
      columnStyles: {
        0: { cellWidth: 15 },
        1: { cellWidth: 35 },
        2: { cellWidth: 35 },
        3: { cellWidth: 35 },
        4: { cellWidth: 35 }
      }
    })
    
    // Save the PDF
    doc.save(`Calculadora_Hipotecaria_${selectedClient.value.company.replace(/\s+/g, '_')}.pdf`)
  }
  </script>
  
  <style scoped>
  .v-table {
    background: transparent !important;
  }
  
  .v-table th {
    background: #f8fafc !important;
    color: #64748b !important;
    font-weight: 600 !important;
    text-transform: none !important;
    letter-spacing: 0 !important;
  }
  
  .v-table tr:hover {
    background: #f8fafc !important;
  }
  
  .v-table td {
    color: #334155 !important;
  }
  
  .dark .v-input__control, .dark .v-field {
    background-color: #232b38 !important;
    color: #e5e7eb !important;
  }
  .dark .v-label {
    color: #e5e7eb !important;
  }
  
  .dark .dark-table-wrapper .v-table {
    background-color: #232b38 !important;
  }
  .dark .dark-table-wrapper .v-table th {
    background-color: #181f2a !important;
    color: #e5e7eb !important;
  }
  .dark .dark-table-wrapper .v-table td {
    color: #e5e7eb !important;
  }
  .dark .dark-table-wrapper .v-table tr {
    background: #232b38 !important;
  }
  </style> 