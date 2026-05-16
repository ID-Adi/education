<template>
  <aside
    class="flex h-full flex-col justify-between bg-white transition-all duration-300 ease-in-out"
    :class="isSidebarCollapsed ? 'w-14' : 'w-60'"
  >
    <div class="flex flex-col overflow-hidden">
      <UserDropdown
        class="p-2"
        :isCollapsed="isSidebarCollapsed"
        :educationSettings="
          !educationSettings.loading && educationSettings.data
        "
      />
      <div class="mt-2 flex flex-col gap-0.5 overflow-y-auto px-2 pb-2">
        <SidebarLink
          v-for="link in links"
          :key="link.to"
          :label="link.label"
          :to="link.to"
          :isCollapsed="isSidebarCollapsed"
          :icon="link.icon"
        />
      </div>
    </div>
    <div class="border-t border-primary-100 p-2">
      <SidebarLink
        :label="isSidebarCollapsed ? 'Buka' : 'Tutup'"
        :isCollapsed="isSidebarCollapsed"
        @click="isSidebarCollapsed = !isSidebarCollapsed"
      >
        <template #icon>
          <span class="grid h-5 w-6 flex-shrink-0 place-items-center">
            <ArrowLeftToLine
              class="h-[18px] w-[18px] text-gray-600 transition-transform duration-300 ease-in-out"
              :class="{ '[transform:rotateY(180deg)]': isSidebarCollapsed }"
            />
          </span>
        </template>
      </SidebarLink>
    </div>
  </aside>
</template>

<script setup>
import { useStorage } from '@vueuse/core'
import SidebarLink from '@/components/SidebarLink.vue'
import {
  CalendarCheck,
  GraduationCap,
  Banknote,
  UserCheck,
  ArrowLeftToLine,
} from 'lucide-vue-next'

import UserDropdown from './UserDropdown.vue'
import { createResource } from 'frappe-ui'

const links = [
  {
    label: 'Jadwal',
    to: '/schedule',
    icon: CalendarCheck,
  },
  {
    label: 'Nilai',
    to: '/grades',
    icon: GraduationCap,
  },
  {
    label: 'Pembayaran',
    to: '/fees',
    icon: Banknote,
  },
  {
    label: 'Kehadiran',
    to: '/attendance',
    icon: UserCheck,
  },
]

const isSidebarCollapsed = useStorage('sidebar_is_collapsed', false)

const educationSettings = createResource({
  url: 'education.education.api.get_school_abbr_logo',
  auto: true,
})
</script>
