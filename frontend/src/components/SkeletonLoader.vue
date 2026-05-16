<template>
  <div class="w-full" :class="containerClass" role="status" aria-live="polite">
    <span class="sr-only">Memuat data...</span>

    <!-- LIST: baris-baris seperti tabel/list -->
    <template v-if="type === 'list'">
      <div
        v-for="i in count"
        :key="`list-${i}`"
        class="mb-3 flex items-center gap-3 rounded-lg border border-primary-100 bg-white p-3"
      >
        <div class="h-10 w-10 flex-shrink-0 animate-pulse rounded-full bg-primary-100" />
        <div class="flex flex-1 flex-col gap-2">
          <div class="h-3 w-1/3 animate-pulse rounded bg-primary-100" />
          <div class="h-3 w-2/3 animate-pulse rounded bg-primary-50" />
        </div>
        <div class="h-6 w-16 animate-pulse rounded-full bg-primary-100" />
      </div>
    </template>

    <!-- CARD: card grid -->
    <template v-else-if="type === 'card'">
      <div class="grid gap-3" :class="gridClass">
        <div
          v-for="i in count"
          :key="`card-${i}`"
          class="flex flex-col gap-3 rounded-xl border border-primary-100 bg-white p-4"
        >
          <div class="h-4 w-1/2 animate-pulse rounded bg-primary-100" />
          <div class="h-3 w-3/4 animate-pulse rounded bg-primary-50" />
          <div class="h-3 w-2/3 animate-pulse rounded bg-primary-50" />
          <div class="mt-2 h-9 w-full animate-pulse rounded-md bg-primary-100" />
        </div>
      </div>
    </template>

    <!-- CALENDAR: grid 7x6 + header -->
    <template v-else-if="type === 'calendar'">
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <div class="h-5 w-40 animate-pulse rounded bg-primary-100" />
          <div class="flex gap-2">
            <div class="h-7 w-7 animate-pulse rounded bg-primary-100" />
            <div class="h-7 w-7 animate-pulse rounded bg-primary-100" />
          </div>
        </div>
        <div class="grid grid-cols-7 gap-2">
          <div
            v-for="i in 42"
            :key="`cal-${i}`"
            class="h-12 animate-pulse rounded-md bg-primary-50 md:h-16"
          />
        </div>
      </div>
    </template>

    <!-- TEXT: paragraph lines -->
    <template v-else>
      <div class="space-y-2">
        <div
          v-for="i in count"
          :key="`text-${i}`"
          class="h-3 animate-pulse rounded bg-primary-100"
          :style="{ width: `${100 - i * 10}%` }"
        />
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  type: {
    type: String,
    default: 'list', // 'list' | 'card' | 'calendar' | 'text'
  },
  count: {
    type: Number,
    default: 4,
  },
  containerClass: {
    type: String,
    default: '',
  },
  gridCols: {
    type: Number,
    default: 1,
  },
})

const gridClass = computed(() => {
  const map = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  }
  return map[props.gridCols] || map[1]
})
</script>
