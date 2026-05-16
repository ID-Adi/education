<template>
  <button
    class="group relative flex h-9 cursor-pointer items-center rounded-md text-gray-700 transition-colors duration-200 ease-in-out focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
    :class="
      isActive
        ? 'bg-primary-50 text-primary-700 font-medium'
        : 'hover:bg-primary-50/60 hover:text-primary-700'
    "
    @click="handleClick"
  >
    <span
      v-if="isActive"
      aria-hidden="true"
      class="absolute left-0 top-1/2 h-5 w-0.5 -translate-y-1/2 rounded-r bg-primary-500"
    />
    <div
      class="flex items-center transition-all duration-300 ease-in-out"
      :class="isCollapsed ? 'p-1.5' : 'px-2.5 py-1.5'"
    >
      <Tooltip :text="label" placement="right">
        <slot name="icon">
          <span class="grid h-5 w-6 flex-shrink-0 place-items-center">
            <component
              :is="icon"
              class="h-[18px] w-[18px] transition-colors"
              :class="
                isActive
                  ? 'text-primary-600'
                  : 'text-gray-600 group-hover:text-primary-600'
              "
            />
          </span>
        </slot>
      </Tooltip>
      <span
        class="flex-shrink-0 text-sm transition-all duration-300 ease-in-out"
        :class="
          isCollapsed
            ? 'ml-0 w-0 overflow-hidden opacity-0'
            : 'ml-2 w-auto opacity-100'
        "
      >
        {{ label }}
      </span>
    </div>
  </button>
</template>

<script setup>
import { Tooltip } from 'frappe-ui'
import { computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const props = defineProps({
  icon: {
    type: Function,
  },
  label: {
    type: String,
    default: '',
  },
  to: {
    type: String,
    default: '',
  },
  isCollapsed: {
    type: Boolean,
    default: false,
  },
})

function handleClick() {
  if (props.to) router.push(props.to)
}

let isActive = computed(() => {
  return props.to && router.currentRoute.value.path === props.to
})
</script>
