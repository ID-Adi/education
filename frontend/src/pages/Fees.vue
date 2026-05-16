<template>
  <div class="px-3 py-4 md:px-5">
    <!-- Loading -->
    <div v-if="feesResource.loading">
      <SkeletonLoader type="card" :count="3" :grid-cols="1" container-class="md:hidden" />
      <SkeletonLoader type="list" :count="4" container-class="hidden md:block" />
    </div>

    <!-- Data tersedia -->
    <template v-else-if="tableData.rows.length > 0">
      <!-- Mobile: Card stack -->
      <div class="space-y-3 md:hidden">
        <article
          v-for="row in tableData.rows"
          :key="row.invoice || row.id"
          class="rounded-xl border border-primary-100 bg-white p-4 shadow-soft"
        >
          <div class="flex items-start justify-between gap-2">
            <div class="min-w-0">
              <p class="truncate text-sm font-semibold text-gray-900">
                {{ row.program }}
              </p>
              <p class="mt-0.5 text-xs text-gray-500">
                Jatuh tempo: {{ formatDate(row.due_date) }}
              </p>
            </div>
            <Badge
              variant="subtle"
              :theme="badgeColor(row.status) || 'gray'"
              size="md"
              :label="statusLabel(row.status)"
            />
          </div>

          <div class="mt-3 flex items-end justify-between gap-3">
            <div>
              <p class="text-[11px] uppercase tracking-wide text-gray-400">
                Jumlah
              </p>
              <p class="text-lg font-bold text-primary-700">
                {{ formatCurrency(row.amount) }}
              </p>
            </div>
            <div class="text-right">
              <p class="text-[11px] uppercase tracking-wide text-gray-400">
                Tanggal Bayar
              </p>
              <p class="text-sm text-gray-700">
                {{ row.payment_date ? formatDate(row.payment_date) : '–' }}
              </p>
            </div>
          </div>

          <div class="mt-4">
            <Button
              v-if="row.status === 'Paid'"
              class="!w-full !bg-white hover:!bg-primary-50"
              icon-left="download"
              label="Unduh Faktur"
              @click="openInvoicePDF(row)"
            />
            <Button
              v-else
              variant="solid"
              class="!w-full !bg-primary-500 hover:!bg-primary-600"
              icon-left="credit-card"
              label="Bayar Sekarang"
              @click="openModal(row)"
            />
          </div>
        </article>
      </div>

      <!-- Desktop: ListView -->
      <div class="hidden md:block">
        <ListView
          :columns="tableData.columns"
          :rows="tableData.rows"
          :options="{
            selectable: false,
            showTooltip: false,
            onRowClick: () => {},
          }"
          row-key="id"
        >
          <ListHeader>
            <ListHeaderItem
              v-for="column in tableData.columns"
              :key="column.key"
              :item="column"
            />
          </ListHeader>
          <ListRow
            v-for="row in tableData.rows"
            :key="row.id"
            :row="row"
            v-slot="{ column, item }"
          >
            <ListRowItem :item="item" :align="column.align">
              <Badge
                v-if="column.key === 'status'"
                variant="subtle"
                :theme="badgeColor(row.status) || 'gray'"
                size="md"
                :label="statusLabel(item)"
              />
              <span
                v-else-if="column.key === 'amount'"
                class="font-semibold text-primary-700"
              >
                {{ formatCurrency(item) }}
              </span>
              <Button
                v-else-if="column.key === 'cta' && row.status === 'Paid'"
                @click="openInvoicePDF(row)"
                class="hover:!bg-primary-50 hover:!text-primary-700"
                icon-left="download"
                label="Unduh Faktur"
              />
              <Button
                v-else-if="column.key === 'cta' && row.status !== 'Paid'"
                variant="solid"
                class="!bg-primary-500 hover:!bg-primary-600"
                @click="openModal(row)"
                icon-left="credit-card"
                label="Bayar Sekarang"
              />
            </ListRowItem>
          </ListRow>
        </ListView>
      </div>

      <FeesPaymentDialog
        v-if="currentRow"
        :row="currentRow"
        :student="studentInfo"
        v-model="showPaymentDialog"
        @success="success()"
      />
    </template>

    <!-- Empty -->
    <MissingData
      v-else
      icon="file"
      title="Belum ada tagihan"
      subtitle="Tagihan pembayaran Anda akan muncul di sini setelah diterbitkan oleh sekolah."
      :show-reload="true"
      @reload="feesResource.reload()"
    />
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import {
  ListView,
  ListHeader,
  ListHeaderItem,
  ListRow,
  ListRowItem,
  Badge,
  createResource,
} from 'frappe-ui'
import FeesPaymentDialog from '@/components/FeesPaymentDialog.vue'
import { studentStore } from '@/stores/student'
import MissingData from '@/components/MissingData.vue'
import SkeletonLoader from '@/components/SkeletonLoader.vue'
import { successToast } from '@/utils'

const { getStudentInfo } = studentStore()
let studentInfo = getStudentInfo().value

const feesResource = createResource({
  url: 'education.education.api.get_student_invoices',
  params: {
    student: studentInfo.name,
  },
  onSuccess: (response) => {
    printFormat = response?.print_format
    let invoices = response?.invoices || []
    invoices = invoices.sort((a, b) => {
      const statusOrder = { Overdue: 0, Unpaid: 1, Paid: 2 }
      const statusA = statusOrder[a.status]
      const statusB = statusOrder[b.status]
      if (statusA !== statusB) return statusA - statusB
      return 0
    })
    tableData.rows = invoices
  },
  auto: true,
})

const tableData = reactive({
  rows: [],
  columns: [
    { label: 'Program', key: 'program', width: 1 },
    { label: 'Status', key: 'status', width: 1 },
    { label: 'Tanggal Bayar', key: 'payment_date', width: 1 },
    { label: 'Jatuh Tempo', key: 'due_date', width: 1 },
    { label: 'Jumlah', key: 'amount', width: 1 },
    { label: 'Faktur', key: 'cta', width: 1 },
  ],
})

const currentRow = ref(null)
const showPaymentDialog = ref(false)

let printFormat = 'Standard'
const openInvoicePDF = (row) => {
  let url = `/api/method/frappe.utils.print_format.download_pdf?doctype=${encodeURIComponent(
    'Sales Invoice'
  )}&name=${encodeURIComponent(row.invoice)}&format=${encodeURIComponent(
    printFormat
  )}`
  window.open(url, '_blank')
}

const openModal = (row) => {
  currentRow.value = row
  showPaymentDialog.value = true
}

const success = () => {
  feesResource.reload()
  successToast('Pembayaran berhasil')
}

const statusMap = {
  Paid: 'Lunas',
  Unpaid: 'Belum Bayar',
  Overdue: 'Terlambat',
  'Partly Paid': 'Sebagian',
}
const statusLabel = (status) => statusMap[status] || status

const badgeColor = (status) => {
  const badgeColorMap = {
    Paid: 'green',
    Unpaid: 'red',
    Overdue: 'red',
    'Partly Paid': 'orange',
  }
  return badgeColorMap[status]
}

function formatCurrency(value) {
  if (value === null || value === undefined || value === '') return '–'
  const num = Number(value)
  if (Number.isNaN(num)) return value
  try {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(num)
  } catch {
    return `Rp ${num.toLocaleString('id-ID')}`
  }
}

function formatDate(value) {
  if (!value) return '–'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  return d.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}
</script>
