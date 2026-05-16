<template>
  <div>
    <div class="flex flex-col gap-5">
      <div v-for="section in allFields" :key="section.section">
        <h4
          v-if="section.title"
          class="mb-2 text-xs font-semibold uppercase tracking-wide text-primary-700"
        >
          {{ section.title }}
        </h4>
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div
            v-for="field in section.fields"
            :key="field.name"
            :class="field.hidden && 'hidden'"
          >
            <div class="mb-1.5 text-sm font-medium text-gray-700">
              {{ field.label }}
            </div>
            <FormControl
              :type="field.type"
              v-model="updatedStudentProfile[field.name]"
              :placeholder="field.label"
              :disabled="field.readonly"
            />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { FormControl } from 'frappe-ui'
import { computed } from 'vue'

const props = defineProps({
  updatedStudentProfile: {
    type: Object,
    required: true,
  },
  editMode: {
    type: Boolean,
  },
})

const allFields = computed(() => [
  {
    section: 'akademik',
    title: 'Informasi Akademik',
    fields: [
      {
        label: 'ID Siswa',
        name: 'name',
        type: 'data',
        readonly: true,
      },
      {
        label: 'Tanggal Bergabung',
        name: 'joining_date',
        type: 'data',
        readonly: true,
      },
      {
        label: 'Email',
        name: 'email_id',
        type: 'data',
        readonly: true,
      },
    ],
  },
  {
    section: 'nama',
    title: 'Nama Lengkap',
    fields: [
      {
        label: 'Nama Depan',
        name: 'first_name',
        type: 'data',
        readonly: props.editMode,
      },
      {
        label: 'Nama Tengah',
        name: 'middle_name',
        type: 'data',
        readonly: props.editMode,
      },
      {
        label: 'Nama Belakang',
        name: 'last_name',
        type: 'data',
        readonly: props.editMode,
      },
    ],
  },
  {
    section: 'pribadi',
    title: 'Data Pribadi',
    fields: [
      {
        label: 'Nomor HP',
        name: 'student_mobile_number',
        type: 'data',
        readonly: props.editMode,
      },
      {
        label: 'Tanggal Lahir',
        name: 'date_of_birth',
        type: 'data',
        readonly: props.editMode,
      },
      {
        label: 'Jenis Kelamin',
        name: 'gender',
        type: 'data',
        readonly: props.editMode,
      },
    ],
  },
  {
    section: 'tambahan',
    title: 'Informasi Tambahan',
    fields: [
      {
        label: 'Golongan Darah',
        name: 'blood_group',
        type: 'data',
        readonly: props.editMode,
      },
      {
        label: 'Kewarganegaraan',
        name: 'nationality',
        type: 'data',
        readonly: props.editMode,
      },
    ],
  },
])
</script>
