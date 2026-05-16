<template>
  <nav
    class="safe-pb fixed inset-x-0 bottom-0 z-30 flex h-16 items-stretch justify-around border-t border-primary-100 bg-white shadow-[0_-2px_8px_rgba(2,132,199,0.06)] md:hidden"
    aria-label="Navigasi utama mobile"
  >
    <button
      v-for="item in items"
      :key="item.to || item.action"
      class="group relative flex flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-medium transition-colors duration-200"
      :class="
        isActive(item)
          ? 'text-primary-600'
          : 'text-gray-500 hover:text-primary-600'
      "
      :aria-label="item.label"
      :aria-current="isActive(item) ? 'page' : undefined"
      @click="handleClick(item)"
    >
      <span
        v-if="isActive(item)"
        aria-hidden="true"
        class="absolute inset-x-4 top-0 h-0.5 rounded-b bg-primary-500"
      />
      <component
        :is="item.icon"
        class="h-5 w-5 transition-transform duration-200"
        :class="isActive(item) ? 'scale-110' : ''"
      />
      <span class="leading-tight">{{ item.label }}</span>
    </button>
  </nav>
</template>

<script setup>
import { computed, inject } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  CalendarCheck,
  GraduationCap,
  Banknote,
  UserCheck,
  User,
} from 'lucide-vue-next'

const router = useRouter()
const route = useRoute()

const showProfileDialog = inject('showProfileDialog', null)

const items = [
  { label: 'Jadwal', to: '/schedule', icon: CalendarCheck },
  { label: 'Nilai', to: '/grades', icon: GraduationCap },
  { label: 'Bayar', to: '/fees', icon: Banknote },
  { label: 'Hadir', to: '/attendance', icon: UserCheck },
  { label: 'Profil', action: 'profile', icon: User },
]

function isActive(item) {
  if (!item.to) return false
  return route.path === item.to
}

function handleClick(item) {
  if (item.to) {
    if (route.path !== item.to) router.push(item.to)
  } else if (item.action === 'profile') {
    if (showProfileDialog) showProfileDialog.value = true
  }
}
</script>
