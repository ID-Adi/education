<template>
  <Dropdown :options="userDropdownOptions" class="p-2">
    <template v-slot="{ open }">
      <button
        class="flex h-12 items-center rounded-md py-2 transition-all duration-300 ease-in-out"
        :class="
          isCollapsed
            ? 'w-auto px-0'
            : open
            ? 'w-full bg-primary-50 px-2 shadow-soft'
            : 'w-full px-2 hover:bg-primary-50/60'
        "
      >
        <div
          class="flex h-9 w-9 items-center justify-center rounded-full bg-primary-50 ring-1 ring-primary-100"
        >
          <Avatar
            v-if="educationSettings?.logo"
            :image="educationSettings?.logo"
            shape="circle"
            size="lg"
          />
          <School v-else class="h-5 w-5 text-primary-600" />
        </div>
        <div
          class="flex flex-1 flex-col text-left transition-all duration-300 ease-in-out"
          :class="
            isCollapsed
              ? 'ml-0 w-0 overflow-hidden opacity-0'
              : 'ml-2 w-auto opacity-100'
          "
        >
          <div class="truncate text-sm font-semibold leading-tight text-gray-900">
            {{ educationSettings?.name || 'Portal Siswa' }}
          </div>
          <div class="mt-0.5 truncate text-xs leading-tight text-gray-500">
            {{ user.data.full_name }}
          </div>
        </div>

        <div
          class="transition-all duration-300 ease-in-out"
          :class="
            isCollapsed
              ? 'ml-0 w-0 overflow-hidden opacity-0'
              : 'ml-2 w-auto opacity-100'
          "
        >
          <FeatherIcon
            name="chevron-down"
            class="h-4 w-4 text-gray-500"
            aria-hidden="true"
          />
        </div>
      </button>
    </template>
  </Dropdown>
</template>

<script setup>
import { Dropdown, FeatherIcon, Avatar } from 'frappe-ui'
import { sessionStore } from '@/stores/session'
import { usersStore } from '@/stores/user'
import { inject } from 'vue'
import { School } from 'lucide-vue-next'

const { user } = usersStore()
const { logout } = sessionStore()

defineOptions({
  inheritAttrs: false,
})
defineProps({
  isCollapsed: {
    type: Boolean,
    default: false,
  },
  educationSettings: {},
})

// Inject dari App.vue (root provider)
const showProfileDialog = inject('showProfileDialog')

const userDropdownOptions = [
  {
    icon: 'user',
    label: 'Profil',
    onClick: () => {
      if (showProfileDialog) showProfileDialog.value = true
    },
  },
  {
    icon: 'log-out',
    label: 'Keluar',
    onClick: () => logout.submit(),
  },
]
</script>
