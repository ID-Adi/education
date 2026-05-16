<template>
  <div class="flex h-full w-full flex-col p-3 md:p-5">
    <!-- Header navigasi bulan -->
    <div
      class="mb-3 flex items-center justify-between rounded-xl border border-primary-100 bg-white px-3 py-2 shadow-soft"
    >
      <div class="flex items-center gap-2">
        <button
          type="button"
          class="rounded-md p-1.5 text-gray-600 transition-colors hover:bg-primary-50 hover:text-primary-700 focus-visible:ring-2 focus-visible:ring-primary-400"
          aria-label="Bulan sebelumnya"
          @click="decrementMonth"
        >
          <ChevronLeft class="h-4 w-4" />
        </button>
        <span class="text-sm font-semibold text-primary-700 md:text-base">
          {{ getMonth() }} {{ currentYear }}
        </span>
        <button
          type="button"
          class="rounded-md p-1.5 text-gray-600 transition-colors hover:bg-primary-50 hover:text-primary-700 focus-visible:ring-2 focus-visible:ring-primary-400"
          aria-label="Bulan berikutnya"
          @click="incrementMonth"
        >
          <ChevronRight class="h-4 w-4" />
        </button>
      </div>

      <!-- Toggle view (mobile only) -->
      <div class="flex md:hidden">
        <button
          type="button"
          class="rounded-md px-2 py-1 text-xs font-medium transition-colors"
          :class="
            mobileView === 'agenda'
              ? 'bg-primary-50 text-primary-700'
              : 'text-gray-500 hover:text-primary-700'
          "
          @click="mobileView = 'agenda'"
        >
          Agenda
        </button>
        <button
          type="button"
          class="rounded-md px-2 py-1 text-xs font-medium transition-colors"
          :class="
            mobileView === 'grid'
              ? 'bg-primary-50 text-primary-700'
              : 'text-gray-500 hover:text-primary-700'
          "
          @click="mobileView = 'grid'"
        >
          Grid
        </button>
      </div>

      <button
        type="button"
        class="hidden rounded-md border border-primary-200 bg-white px-2.5 py-1 text-xs font-medium text-primary-700 transition-colors hover:bg-primary-50 md:inline-flex"
        @click="goToToday"
      >
        Hari ini
      </button>
    </div>

    <!-- View utama -->
    <div class="flex-1 overflow-y-auto">
      <!-- Mobile Agenda -->
      <div
        v-if="mobileView === 'agenda'"
        class="space-y-3 md:hidden"
      >
        <template v-if="agendaList.length > 0">
          <div
            v-for="group in agendaList"
            :key="group.date"
            class="rounded-xl border border-primary-100 bg-white p-3 shadow-soft"
          >
            <div class="mb-2 flex items-center gap-2">
              <span
                class="flex h-9 w-9 flex-col items-center justify-center rounded-lg bg-primary-50 text-primary-700"
              >
                <span class="text-[10px] font-medium uppercase leading-none">
                  {{ formatDayShort(group.date) }}
                </span>
                <span class="text-sm font-bold leading-none">
                  {{ formatDayNumber(group.date) }}
                </span>
              </span>
              <span class="text-sm font-medium text-gray-700">
                {{ formatFullDate(group.date) }}
              </span>
            </div>
            <div class="space-y-2">
              <CalendarEvent
                v-for="ev in group.events"
                :key="ev.name + group.date"
                :event="ev"
                :date="parseToDate(group.date)"
                class="cursor-pointer"
              />
            </div>
          </div>
        </template>
        <MissingData
          v-else
          icon="calendar"
          title="Belum ada jadwal"
          subtitle="Jadwal untuk bulan ini akan muncul di sini."
        />
      </div>

      <!-- Grid Bulan (desktop selalu, mobile jika dipilih) -->
      <div
        :class="mobileView === 'grid' ? 'block' : 'hidden md:block'"
        class="h-full"
      >
        <!-- Header hari -->
        <div class="grid w-full grid-cols-7 pb-2">
          <span
            v-for="day in daysList"
            :key="day"
            class="text-center text-xs font-medium text-gray-500 md:text-sm"
          >
            {{ day }}
          </span>
        </div>

        <!-- Grid tanggal -->
        <div
          class="grid h-[calc(100%-2rem)] min-h-[420px] grid-cols-7 grid-rows-6 overflow-hidden rounded-xl border border-l border-t border-primary-100 bg-white"
        >
          <div
            v-for="(date, idx) in currentMonthDates"
            :key="idx"
            class="border-b border-r border-primary-100"
          >
            <div
              class="flex h-full min-h-[60px] flex-col px-1 py-1 md:min-h-[88px]"
              :class="
                currentMonthDate(date)
                  ? 'bg-white'
                  : 'bg-primary-50/30 text-gray-300'
              "
            >
              <div class="flex items-start justify-between">
                <span
                  class="text-[11px] md:text-xs"
                  :class="
                    isToday(date)
                      ? 'flex h-5 w-5 items-center justify-center rounded-full bg-primary-500 font-bold text-white'
                      : currentMonthDate(date)
                      ? 'font-medium text-gray-700'
                      : 'text-gray-300'
                  "
                >
                  {{ date.getDate() }}
                </span>
              </div>
              <div
                v-if="currentMonthDate(date)"
                class="mt-1 flex flex-1 flex-col gap-1 overflow-y-auto"
              >
                <CalendarEvent
                  v-for="calendarEvent in parsedData[parseDate(date)]"
                  :key="calendarEvent.name"
                  :event="calendarEvent"
                  :date="date"
                  class="cursor-pointer"
                  :draggable="false"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { getCalendarDates, groupBy } from '../utils'
import { computed, ref } from 'vue'
import CalendarEvent from './CalendarEvent.vue'
import MissingData from './MissingData.vue'
import { ChevronLeft, ChevronRight } from 'lucide-vue-next'

const props = defineProps({
  events: {
    type: Array,
    required: false,
    default: () => [],
  },
})

const currentMonth = ref(new Date().getMonth())
const currentYear = ref(new Date().getFullYear())
const mobileView = ref('agenda') // 'agenda' | 'grid'

const monthList = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
]

const daysList = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

const currentMonthDates = computed(() =>
  getCalendarDates(currentMonth.value, currentYear.value)
)

const parsedData = computed(() =>
  groupBy(props.events || [], (row) => row.date)
)

const agendaList = computed(() => {
  // Hanya event di bulan & tahun terpilih, urutkan tanggal asc
  const all = (props.events || []).filter((ev) => {
    const d = parseToDate(ev.date)
    return (
      d &&
      d.getMonth() === currentMonth.value &&
      d.getFullYear() === currentYear.value
    )
  })
  const grouped = groupBy(all, (row) => row.date)
  return Object.keys(grouped)
    .sort()
    .map((date) => ({ date, events: grouped[date] }))
})

function parseDate(date) {
  let dd = date.getDate()
  let mm = date.getMonth() + 1
  let yyyy = date.getFullYear()
  if (dd < 10) dd = '0' + dd
  if (mm < 10) mm = '0' + mm
  return `${yyyy}-${mm}-${dd}`
}

function parseToDate(dateStr) {
  if (!dateStr) return null
  const parts = String(dateStr).split('-')
  if (parts.length !== 3) return null
  return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]))
}

function formatDayShort(dateStr) {
  const d = parseToDate(dateStr)
  if (!d) return ''
  return daysList[d.getDay()]
}
function formatDayNumber(dateStr) {
  const d = parseToDate(dateStr)
  if (!d) return ''
  return d.getDate()
}
function formatFullDate(dateStr) {
  const d = parseToDate(dateStr)
  if (!d) return dateStr
  return `${daysList[d.getDay()]}, ${d.getDate()} ${monthList[d.getMonth()]} ${d.getFullYear()}`
}

function getMonth() {
  return monthList[currentMonth.value]
}

function incrementMonth() {
  currentMonth.value++
  if (currentMonth.value > 11) {
    currentMonth.value = 0
    currentYear.value++
  }
}

function decrementMonth() {
  currentMonth.value--
  if (currentMonth.value < 0) {
    currentMonth.value = 11
    currentYear.value--
  }
}

function goToToday() {
  const now = new Date()
  currentMonth.value = now.getMonth()
  currentYear.value = now.getFullYear()
}

function currentMonthDate(date) {
  return date.getMonth() === currentMonth.value
}

function isToday(date) {
  return (
    date.toDateString() === new Date().toDateString() &&
    currentMonthDate(date)
  )
}
</script>

<style></style>
