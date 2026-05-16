<template>
  <div class="h-full w-full">
    <!-- Loading -->
    <div v-if="scheduleResource.loading" class="p-3 md:p-5">
      <SkeletonLoader type="calendar" />
    </div>

    <!-- Data tersedia -->
    <Calendar
      v-else-if="events.length > 0"
      :events="events"
    />

    <!-- Empty -->
    <div v-else class="flex h-full items-center justify-center p-4">
      <MissingData
        icon="calendar"
        title="Belum ada jadwal"
        subtitle="Jadwal kelas Anda akan muncul di sini begitu sekolah menambahkannya."
        :show-reload="true"
        @reload="scheduleResource.reload()"
      />
    </div>
  </div>
</template>

<script setup>
import Calendar from '@/components/Calendar.vue'
import SkeletonLoader from '@/components/SkeletonLoader.vue'
import MissingData from '@/components/MissingData.vue'
import { createResource } from 'frappe-ui'
import { ref } from 'vue'
import { studentStore } from '@/stores/student'

const { getCurrentProgram, getStudentGroups } = studentStore()

const programName = ref(getCurrentProgram()?.value?.program)
const studentGroup = ref(getStudentGroups().value)
const events = ref([])

const scheduleResource = createResource({
  url: 'education.education.api.get_course_schedule_for_student',
  params: {
    program_name: programName.value,
    student_groups: studentGroup.value,
  },
  onSuccess: (response) => {
    let schedule = []
    response.forEach((classSchedule) => {
      schedule.push({
        title: classSchedule.title,
        with: classSchedule.instructor,
        name: classSchedule.name,
        room: classSchedule.room,
        date: classSchedule.schedule_date,
        from_time: classSchedule.from_time.split('.')[0],
        to_time: classSchedule.to_time.split('.')[0],
        color: classSchedule.class_schedule_color,
      })
    })
    events.value = schedule
  },
  auto: true,
})
</script>

<style></style>
