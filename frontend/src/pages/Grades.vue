<template lang="">
  <div class="px-3 py-4 md:px-5">
    <!-- Loading -->
    <div v-if="grades.loading || student_programs.loading">
      <SkeletonLoader type="card" :count="3" :grid-cols="1" container-class="md:hidden" />
      <SkeletonLoader type="list" :count="4" container-class="hidden md:block" />
    </div>

    <!-- Data -->
    <template v-else-if="tableData.rows.length > 0">
      <!-- Filter program -->
      <div class="mb-4 flex items-center gap-2">
        <span class="text-xs font-medium text-gray-500 md:text-sm">Program:</span>
        <Dropdown :options="allPrograms">
          <template #default="{ open }">
            <Button :label="selectedProgram">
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

      <!-- Mobile: card per mata pelajaran -->
      <div class="space-y-3 md:hidden">
        <article
          v-for="(row, idx) in tableData.rows"
          :key="`m-${idx}`"
          class="rounded-xl border border-primary-100 bg-white p-4 shadow-soft"
        >
          <div class="mb-2 flex items-center justify-between">
            <p class="truncate text-sm font-semibold text-gray-900">
              {{ row.course }}
            </p>
            <Badge
              variant="subtle"
              theme="blue"
              size="sm"
              :label="row.batch || '-'"
            />
          </div>
          <div class="grid grid-cols-2 gap-2">
            <div
              v-for="exam in examKeys"
              :key="exam"
              class="rounded-lg bg-primary-50/60 px-3 py-2"
            >
              <p class="truncate text-[11px] uppercase tracking-wide text-gray-500">
                {{ exam }}
              </p>
              <p class="text-sm font-semibold text-primary-700">
                {{ row[exam] || '–' }}
              </p>
            </div>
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
        />
      </div>
    </template>

    <!-- Empty -->
    <MissingData
      v-else
      icon="book"
      title="Belum ada nilai"
      subtitle="Hasil penilaian akan muncul di sini setelah dipublikasi oleh sekolah."
      :show-reload="true"
      @reload="grades.reload()"
    />
  </div>
</template>
<script setup>
import {
  Dropdown,
  FeatherIcon,
  ListView,
  Badge,
  createResource,
  createListResource,
} from 'frappe-ui'
import { computed, ref } from 'vue'
import { studentStore } from '@/stores/student'
import { groupBy } from '@/utils'

import MissingData from '@/components/MissingData.vue'
import SkeletonLoader from '@/components/SkeletonLoader.vue'

const { getCurrentProgram, getStudentInfo } = studentStore()

let studentInfo = getStudentInfo().value
let currentProgram = getCurrentProgram().value

const allPrograms = ref([])
const selectedProgram = ref('')

const tableData = ref({
  columns: [
    { label: 'Mata Pelajaran', key: 'course' },
    { label: 'Kelas', key: 'batch' },
  ],
  rows: [],
})

// Daftar exam dinamis (key kolom selain course/batch)
const examKeys = computed(() =>
  tableData.value.columns
    .filter((c) => c.key !== 'course' && c.key !== 'batch')
    .map((c) => c.key)
)

const student_programs = createResource({
  url: 'education.education.api.get_student_programs',
  makeParams() {
    return { student: studentInfo.name }
  },
  onSuccess: (response) => {
    let programs = []
    response.forEach((program) => {
      programs.push({
        label: program.program,
        onClick: () => (selectedProgram.value = program.program),
      })
    })
    if (programs.length) {
      selectedProgram.value = programs[programs.length - 1].label
    }
    allPrograms.value = programs
  },
  auto: true,
})

const grades = createListResource({
  doctype: 'Assessment Result',
  fields: [
    'name',
    'student_group',
    'course',
    'assessment_group',
    'total_score',
    'maximum_score',
    'grade',
  ],
  filters: {
    student: studentInfo.name,
    program: currentProgram?.program,
  },
  transform: () => {},
  onSuccess: (response) => {
    let conductedExams = groupBy(response, (row) => row.assessment_group)
    let exams = Object.keys(conductedExams)
    updateColumns(exams)
    let courses = groupBy(response, (row) => row.course)
    const newRows = []
    Object.keys(courses).forEach((course) => {
      let row = {}
      row.course = course
      row.batch = courses[course][0].student_group
      exams.forEach((exam) => {
        let examData = conductedExams[exam].find((r) => r.course === course)
        row[exam] = examData
          ? `${examData.total_score}/${examData.maximum_score}`
          : '-'
      })
      newRows.push(row)
    })
    tableData.value.rows = newRows
  },
  auto: true,
})

const updateColumns = (exams) => {
  // Reset agar kolom tidak menumpuk saat reload
  tableData.value.columns = [
    { label: 'Mata Pelajaran', key: 'course' },
    { label: 'Kelas', key: 'batch' },
  ]
  exams.forEach((exam) => {
    tableData.value.columns.push({ label: exam, key: exam })
  })
}
</script>
