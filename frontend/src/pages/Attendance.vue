<template>
  <div class="flex flex-col py-4">
    <!-- Header program & filter kelompok -->
    <div class="flex flex-col gap-2 px-3 md:flex-row md:items-center md:gap-3 md:px-5">
      <h2 class="truncate text-xl font-semibold text-gray-900 md:text-2xl">
        {{ programName || 'Kehadiran' }}
      </h2>
      <Dropdown :options="allStudentGroups">
        <template #default="{ open }">
          <Button :label="selectedGroup">
            <template #suffix>
              <FeatherIcon
                :name="open ? 'chevron-up' : 'chevron-down'"
                class="h-4 text-gray-500"
              />
            </template>
          </Button>
        </template>
      </Dropdown>
    </div>

    <!-- Legend status -->
    <div class="mt-3 flex flex-wrap items-center gap-2 px-3 md:mt-4 md:px-5">
      <span
        v-for="legend in statusLegend"
        :key="legend.label"
        class="inline-flex items-center gap-1.5 rounded-full border border-primary-100 bg-white px-2.5 py-1 text-xs text-gray-700"
      >
        <span
          class="h-2 w-2 rounded-full"
          :class="legend.dot"
          aria-hidden="true"
        />
        {{ legend.label }}
      </span>
    </div>

    <!-- Calendar -->
    <div class="mt-2 h-full">
      <div v-if="attendanceResource.loading" class="px-3 md:px-5">
        <SkeletonLoader type="calendar" />
      </div>
      <Calendar
        v-else-if="attendanceResource.data && attendanceResource.data.length > 0"
        :events="attendanceResource.data"
      />
      <div v-else class="px-3 md:px-5">
        <MissingData
          icon="calendar"
          title="Belum ada data kehadiran"
          subtitle="Data kehadiran akan muncul di sini setelah ada catatan."
          :show-reload="true"
          @reload="attendanceResource.reload()"
        />
      </div>
    </div>

    <!-- Dialog Ajukan Izin -->
    <Dialog
      v-model="isAttendancePage"
      :options="{
        size: '2xl',
        title: 'Ajukan Izin',
      }"
    >
      <template #body-content>
        <NewLeave :newLeave="newLeave" />
      </template>
      <template #actions="{ close }">
        <div class="flex flex-row-reverse gap-2">
          <Button
            :disabled="
              !newLeave.from_date ||
              !newLeave.to_date ||
              !newLeave.total_days ||
              !newLeave.reason
            "
            variant="solid"
            label="Simpan"
            class="!bg-primary-500 hover:!bg-primary-600"
            @click="applyLeave.submit()"
          />
          <Button label="Batal" @click="close" />
        </div>
      </template>
    </Dialog>
  </div>
</template>
<script setup>
import { onMounted, reactive, ref } from 'vue'
import { leaveStore } from '@/stores/leave'
import { studentStore } from '@/stores/student'

import { Dialog, createResource, Dropdown, FeatherIcon } from 'frappe-ui'
import { storeToRefs } from 'pinia'
import NewLeave from '@/components/NewLeave.vue'
import Calendar from '@/components/Calendar.vue'
import MissingData from '@/components/MissingData.vue'
import SkeletonLoader from '@/components/SkeletonLoader.vue'
import { successToast, errorToast } from '@/utils'

const { getCurrentProgram, getStudentInfo, getStudentGroups } = studentStore()
const programName = ref(getCurrentProgram().value?.program)

let studentInfo = getStudentInfo().value

// storeToRefs converts isAttendancePage to a ref, hence achieving reactivity
const { isAttendancePage } = storeToRefs(leaveStore())

onMounted(() => {
  setStudentGroup()
})

const selectedGroup = ref('Pilih Kelompok Siswa')
const allStudentGroups = ref([])

// Mapping label status EN -> ID + warna kalender
const statusToIndo = {
  Present: 'Hadir',
  Absent: 'Tidak Hadir',
  Leave: 'Izin',
}
const attendanceStatusBg = {
  Present: 'bg-primary-100',
  Absent: 'bg-red-100',
  Leave: 'bg-amber-100',
}

const statusLegend = [
  { label: 'Hadir', dot: 'bg-primary-500' },
  { label: 'Tidak Hadir', dot: 'bg-red-500' },
  { label: 'Izin', dot: 'bg-amber-500' },
]

function setStudentGroup() {
  const groups = getStudentGroups().value || []
  groups.forEach((group) => {
    group.onClick = () => {
      if (group.label === selectedGroup.value) return
      selectedGroup.value = group.label
      attendanceResource.update({
        params: { student_group: selectedGroup.value, student: studentInfo.name },
      })
      attendanceResource.reload()
    }
  })
  allStudentGroups.value = groups
  selectedGroup.value = groups[0]?.label || 'Pilih Kelompok Siswa'
  attendanceResource.update({
    params: { student_group: selectedGroup.value, student: studentInfo.name },
  })
  attendanceResource.reload()
}

const newLeave = reactive({
  student: studentInfo.name,
  student_name: studentInfo.student_name,
  from_date: '',
  to_date: '',
  reason: '',
  total_days: '',
})

const attendanceResource = createResource({
  url: 'education.education.api.get_student_attendance',
  params: {
    student_group: selectedGroup.value,
    student: studentInfo.name,
  },
  transform: (attendance) => {
    // filter attendance untuk hapus duplikat per tanggal
    attendance = attendance.filter(
      (att, index, self) =>
        index === self.findIndex((t) => t.date === att.date)
    )

    let events = []
    attendance.forEach((att) => {
      events.push({
        name: att.name,
        title: statusToIndo[att.status] || att.status,
        background_color: attendanceStatusBg[att.status] || 'bg-gray-100',
        date: att.date,
        status: att.status,
      })
    })
    return events
  },
  onError: (err) => {
    console.log('Error', err)
  },
})

const applyLeave = createResource({
  url: 'education.education.api.apply_leave',
  params: {
    leave_data: newLeave,
    program_name: programName.value,
  },
  onSuccess: () => {
    isAttendancePage.value = false
    attendanceResource.reload()
    successToast('Izin berhasil diajukan')
  },
  onError: (err) => {
    errorToast(err?.messages?.[0] ?? 'Terjadi kesalahan')
  },
})
</script>
