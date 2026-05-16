<template>
  <div class="px-3 py-4 md:px-5">
    <h2 class="mb-4 text-lg font-semibold text-gray-900 md:text-2xl">
      {{ courseId }}
    </h2>

    <!-- Mobile: card stack -->
    <div class="space-y-3 md:hidden">
      <article
        v-for="row in tableData.rows"
        :key="row.id"
        class="rounded-xl border border-primary-100 bg-white p-4 shadow-soft"
      >
        <div class="flex items-start justify-between gap-2">
          <div>
            <p class="text-sm font-semibold text-gray-900">
              {{ row.date }}
            </p>
            <p class="mt-0.5 text-xs text-gray-500">
              {{ row.time }}
            </p>
          </div>
          <Badge
            variant="subtle"
            :theme="row.status.color"
            size="md"
            :label="row.status.label"
          />
        </div>
        <div class="mt-2 flex items-center gap-1.5 text-xs text-gray-600">
          <FeatherIcon name="map-pin" class="h-3.5 w-3.5 text-primary-600" />
          Ruang: {{ row.room_number }}
        </div>
      </article>
    </div>

    <!-- Desktop: ListView -->
    <div class="hidden md:block">
      <ListView
        class="h-[250px]"
        :columns="tableData.columns"
        :rows="tableData.rows"
        :options="{
          selectable: false,
          showTooltip: false,
          onRowClick: () => {},
        }"
        row-key="id"
      >
        <ListHeader>
          <ListHeaderItem
            v-for="column in tableData.columns"
            :key="column.key"
            :item="column"
          />
        </ListHeader>
        <ListRow
          v-for="row in tableData.rows"
          :key="row.id"
          :row="row"
          v-slot="{ column, item }"
        >
          <ListRowItem :item="item" :align="column.align">
            <Badge
              v-if="column.key === 'status'"
              variant="subtle"
              :theme="item.color"
              size="md"
              :label="item.label"
            />
          </ListRowItem>
        </ListRow>
      </ListView>
    </div>
  </div>
</template>

<script setup>
import { useRoute } from 'vue-router'
import {
  ListView,
  ListHeader,
  ListHeaderItem,
  ListRow,
  ListRowItem,
  Badge,
  FeatherIcon,
} from 'frappe-ui'
import { reactive } from 'vue'

const tableData = reactive({
  rows: [
    {
      id: 1,
      date: '12-12-2023',
      time: '10:00 - 11:00',
      room_number: 'A-101',
      status: {
        label: 'Hadir',
        color: 'green',
      },
    },
    {
      id: 2,
      date: '11-12-2023',
      time: '13:00 - 17:00',
      room_number: 'A-102',
      status: {
        label: 'Tidak Hadir',
        color: 'red',
      },
    },
  ],
  columns: [
    { label: 'Tanggal', key: 'date', width: 1 },
    { label: 'Waktu', key: 'time', width: 1 },
    { label: 'Ruang', key: 'room_number', width: 1 },
    { label: 'Status', key: 'status', width: 1 },
  ],
})

// get the course id from the route
const route = useRoute()
const courseId = route.params.course
</script>
