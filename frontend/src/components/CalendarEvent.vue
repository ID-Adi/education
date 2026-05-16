<template>
  <Popover placement="right" v-if="!event.status">
    <template #target="{ togglePopover }">
      <div
        class="w-full rounded-md p-1.5 transition-colors duration-200 md:p-2"
        :class="colorMap[event?.color]?.background_color || 'bg-primary-100'"
        @click="togglePopover"
      >
        <div
          class="relative flex items-start gap-2 px-1.5"
          :class="
            event.from_time && [
              'border-l-2',
              colorMap[event?.color]?.border_color || 'border-primary-500',
            ]
          "
        >
          <div class="flex w-full min-w-0 flex-col">
            <p class="truncate text-xs font-semibold text-gray-800 md:text-sm">
              {{ event.title }}
            </p>
            <p
              v-if="event.from_time"
              class="truncate text-[11px] font-normal text-gray-700 md:text-xs"
            >
              {{ event.from_time }} – {{ event.to_time }}
            </p>
          </div>
        </div>
      </div>
    </template>
    <template #body-main>
      <!-- Detail event -->
      <div class="flex flex-col gap-4 px-5 pb-5 pt-4">
        <div class="text-base font-semibold text-gray-900 md:text-lg">
          {{ event.title }}
        </div>
        <div class="flex flex-col gap-3">
          <div class="flex items-center gap-2 text-sm text-gray-700">
            <FeatherIcon name="calendar" class="h-4 w-4 text-primary-600" />
            <span>{{ parseDate() }}</span>
          </div>
          <div
            v-if="event.with"
            class="flex items-center gap-2 text-sm text-gray-700"
          >
            <FeatherIcon name="user" class="h-4 w-4 text-primary-600" />
            <span>{{ event.with }}</span>
          </div>
          <div
            v-if="event.from_time && event.to_time"
            class="flex items-center gap-2 text-sm text-gray-700"
          >
            <FeatherIcon name="clock" class="h-4 w-4 text-primary-600" />
            <span>{{ event.from_time }} – {{ event.to_time }}</span>
          </div>
          <div
            v-if="event.room"
            class="flex items-center gap-2 text-sm text-gray-700"
          >
            <FeatherIcon name="map-pin" class="h-4 w-4 text-primary-600" />
            <span>Ruang: {{ event.room }}</span>
          </div>
        </div>
      </div>
    </template>
  </Popover>
  <div
    v-else
    class="w-full rounded-md p-1.5 md:p-2"
    :class="event.background_color || 'bg-primary-100'"
  >
    <div class="flex items-start gap-2 px-1.5">
      <div class="flex w-full min-w-0 flex-col">
        <p class="truncate text-xs font-semibold text-gray-800 md:text-sm">
          {{ event.title }}
        </p>
        <p
          v-if="event.from_time"
          class="truncate text-[11px] font-normal text-gray-700 md:text-xs"
        >
          {{ event.from_time }} – {{ event.to_time }}
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { FeatherIcon, Popover } from 'frappe-ui'

const props = defineProps({
  event: {
    type: Object,
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
})

const colorMap = {
  blue: { background_color: 'bg-blue-100', border_color: 'border-blue-500' },
  green: { background_color: 'bg-green-100', border_color: 'border-green-500' },
  red: { background_color: 'bg-red-100', border_color: 'border-red-500' },
  orange: { background_color: 'bg-orange-100', border_color: 'border-orange-500' },
  yellow: { background_color: 'bg-yellow-100', border_color: 'border-yellow-500' },
  teal: { background_color: 'bg-teal-100', border_color: 'border-teal-500' },
  violet: { background_color: 'bg-violet-100', border_color: 'border-violet-500' },
  cyan: { background_color: 'bg-cyan-100', border_color: 'border-cyan-500' },
  purple: { background_color: 'bg-purple-100', border_color: 'border-purple-500' },
  pink: { background_color: 'bg-pink-100', border_color: 'border-pink-500' },
  amber: { background_color: 'bg-amber-100', border_color: 'border-amber-500' },
  primary: {
    background_color: 'bg-primary-100',
    border_color: 'border-primary-500',
  },
}

const dayList = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']
const monthList = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
]

function parseDate() {
  const d = props.date
  return `${dayList[d.getDay()]}, ${d.getDate()} ${monthList[d.getMonth()]} ${d.getFullYear()}`
}
</script>

<style></style>
