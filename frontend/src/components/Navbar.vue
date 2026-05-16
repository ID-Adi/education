<template>
  <header
    class="flex h-14 items-center justify-between gap-3 border-b border-primary-100 bg-white px-4 md:px-5"
  >
    <div class="flex min-w-0 items-center gap-2">
      <h3 class="truncate text-base font-semibold text-gray-900 md:text-lg">
        {{ pageTitle }}
      </h3>
    </div>
    <div class="flex flex-row items-center gap-2">
      <Button
        v-if="currentRoute === 'Attendance'"
        variant="solid"
        :label="leaveButtonLabel"
        class="!bg-primary-500 hover:!bg-primary-600"
        @click="setIsAttendancePage(true)"
        icon-left="plus"
      />
    </div>
  </header>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { leaveStore } from '@/stores/leave'

const router = useRouter()
const currentRoute = computed(() => router.currentRoute.value.name)

const routeTitleMap = {
  Schedule: 'Jadwal',
  Grades: 'Nilai',
  Fees: 'Pembayaran',
  Attendance: 'Kehadiran',
}

const pageTitle = computed(
  () => routeTitleMap[currentRoute.value] || 'Portal Siswa'
)

// Tombol "Ajukan Izin" disingkat di mobile agar muat
const leaveButtonLabel = computed(() =>
  window?.innerWidth && window.innerWidth < 640 ? 'Izin' : 'Ajukan Izin'
)

const { setIsAttendancePage } = leaveStore()
</script>
