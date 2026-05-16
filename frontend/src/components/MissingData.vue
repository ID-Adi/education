<template>
  <div
    class="flex flex-col items-center justify-center gap-3 px-6 py-12 text-center"
  >
    <div
      class="flex h-16 w-16 items-center justify-center rounded-full bg-primary-50 ring-1 ring-primary-100"
    >
      <component :is="resolvedIcon" class="h-8 w-8 text-primary-400" />
    </div>
    <div class="flex flex-col items-center gap-1">
      <p class="text-base font-semibold text-gray-800">
        {{ resolvedTitle }}
      </p>
      <p v-if="subtitle" class="max-w-xs text-sm text-gray-500">
        {{ subtitle }}
      </p>
    </div>
    <button
      v-if="showReload"
      type="button"
      class="mt-1 inline-flex items-center gap-1.5 rounded-md border border-primary-200 bg-white px-3 py-1.5 text-sm font-medium text-primary-700 transition-colors duration-200 hover:bg-primary-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
      @click="$emit('reload')"
    >
      <RefreshCw class="h-4 w-4" />
      Muat Ulang
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { Inbox, FileX, RefreshCw, CalendarX, BookX } from 'lucide-vue-next'

const props = defineProps({
  // Title utama (lokalisasi ID). Jika tidak diisi, fallback ke `message` (backwards-compat).
  title: {
    type: String,
    default: '',
  },
  // Pesan lama yang dikirim komponen sebelumnya — diperlakukan sebagai title fallback.
  message: {
    type: String,
    default: '',
  },
  // Sub-title opsional di bawah title.
  subtitle: {
    type: String,
    default: '',
  },
  icon: {
    type: [Function, Object, String],
    default: null,
  },
  showReload: {
    type: Boolean,
    default: false,
  },
})

defineEmits(['reload'])

const iconMap = {
  inbox: Inbox,
  file: FileX,
  calendar: CalendarX,
  book: BookX,
}

const resolvedIcon = computed(() => {
  if (typeof props.icon === 'string' && iconMap[props.icon]) {
    return iconMap[props.icon]
  }
  if (typeof props.icon === 'function' || typeof props.icon === 'object') {
    return props.icon
  }
  return Inbox
})

const resolvedTitle = computed(() => {
  return props.title || props.message || 'Tidak ada data'
})
</script>
