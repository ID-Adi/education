<template>
  <Dialog
    v-model="showProfileDialog"
    :options="{
      title: 'Profil',
      size: 'xl',
    }"
  >
    <template #body-content>
      <div class="text-base">
        <div class="flex flex-col gap-4">
          <!-- Header -->
          <div
            class="flex items-center gap-3 border-b border-primary-100 pb-4"
          >
            <Avatar
              size="3xl"
              class="h-14 w-14 ring-2 ring-primary-100"
              :label="studentInfo.student_name"
              :image="studentInfo.image || null"
            />
            <div class="flex flex-col gap-0.5">
              <p class="text-base font-semibold text-gray-900 md:text-lg">
                {{ studentInfo.student_name }}
              </p>
              <p class="text-sm text-gray-500">
                {{ studentInfo.student_email_id }}
              </p>
            </div>
          </div>

          <!-- Info -->
          <div class="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div
              v-for="section in infoFormat"
              :key="section.section"
              class="flex flex-col gap-3"
            >
              <div
                v-for="field in section.fields.filter(
                  (f) => f.label !== 'Alamat'
                )"
                :key="field.label"
                class="flex flex-col gap-0.5"
              >
                <p class="text-xs font-medium uppercase tracking-wide text-gray-500">
                  {{ field.label }}
                </p>
                <p class="text-sm text-gray-800">
                  {{ field.value || '–' }}
                </p>
              </div>
            </div>
          </div>

          <!-- Address full width -->
          <div class="flex flex-col gap-0.5 border-t border-primary-100 pt-3">
            <p class="text-xs font-medium uppercase tracking-wide text-gray-500">
              {{ infoFormat[0].fields[3].label }}
            </p>
            <p class="text-sm text-gray-800">
              {{ infoFormat[0].fields[3].value || '–' }}
            </p>
          </div>

          <!-- Disclaimer -->
          <div
            class="flex items-center gap-2 rounded-md bg-primary-50 px-3 py-2 text-sm text-primary-700"
          >
            <FeatherIcon name="info" class="h-4 w-4 flex-shrink-0" />
            <span>
              Jika ada data yang tidak sesuai, silakan hubungi admin sekolah.
            </span>
          </div>
        </div>
      </div>
    </template>
  </Dialog>
</template>

<script setup>
import { Dialog, Avatar, FeatherIcon } from 'frappe-ui'
import { inject } from 'vue'
import { studentStore } from '@/stores/student'
const { getStudentInfo } = studentStore()

const showProfileDialog = inject('showProfileDialog')

const studentInfo = getStudentInfo().value

const infoFormat = [
  {
    section: 'section 1',
    fields: [
      {
        label: 'Nomor HP',
        value: studentInfo.student_mobile_number,
      },
      {
        label: 'Tanggal Bergabung',
        value: studentInfo.joining_date,
      },
      {
        label: 'Tanggal Lahir',
        value: studentInfo.date_of_birth,
      },
      {
        label: 'Alamat',
        value: [
          studentInfo?.address_line_1,
          studentInfo?.address_line_2,
          studentInfo?.city,
          studentInfo?.pincode,
          studentInfo?.state,
          studentInfo?.country,
        ]
          .map((item) => item?.trim())
          .filter(Boolean)
          .join(', '),
      },
    ],
  },
  {
    section: 'section 2',
    fields: [
      {
        label: 'Golongan Darah',
        value: studentInfo.blood_group,
      },
      {
        label: 'Jenis Kelamin',
        value: studentInfo.gender,
      },
      {
        label: 'Kewarganegaraan',
        value: studentInfo.nationality,
      },
    ],
  },
]
</script>
