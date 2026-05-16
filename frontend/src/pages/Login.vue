<template>
  <div
    class="min-h-screen w-full bg-gradient-to-br from-primary-50 via-white to-primary-100 px-4 py-8 md:py-16"
  >
    <div class="mx-auto flex max-w-md flex-col items-center">
      <!-- Logo / brand -->
      <div
        class="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-soft ring-1 ring-primary-100"
      >
        <img
          v-if="schoolLogo"
          :src="schoolLogo"
          :alt="schoolName"
          class="h-10 w-10 rounded-xl object-contain"
        />
        <School v-else class="h-7 w-7 text-primary-600" />
      </div>
      <h1 class="text-center text-2xl font-bold text-gray-900 md:text-3xl">
        Masuk ke Portal Siswa
      </h1>
      <p class="mt-1 text-center text-sm text-gray-500">
        Silakan masuk untuk melanjutkan
      </p>

      <!-- Card -->
      <div
        class="mt-6 w-full rounded-2xl border border-primary-100 bg-white p-5 shadow-soft md:p-6"
      >
        <form class="flex w-full flex-col gap-4" @submit.prevent="submit">
          <Input
            required
            name="email"
            type="text"
            placeholder="nama@sekolah.com"
            label="ID Pengguna"
            autocomplete="username"
          />
          <Input
            required
            name="password"
            type="password"
            placeholder="••••••"
            label="Kata Sandi"
            autocomplete="current-password"
          />

          <p
            v-if="errorMessage"
            class="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
            role="alert"
          >
            {{ errorMessage }}
          </p>

          <Button
            type="submit"
            :loading="session.login.loading"
            variant="solid"
            class="!h-10 !bg-primary-500 hover:!bg-primary-600"
          >
            Masuk
          </Button>
        </form>
      </div>

      <p class="mt-6 text-center text-xs text-gray-400">
        © {{ year }} {{ schoolName || 'Portal Siswa' }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { sessionStore } from '@/stores/session'
import { createResource } from 'frappe-ui'
import { School } from 'lucide-vue-next'

const session = sessionStore()
const errorMessage = ref('')
const year = new Date().getFullYear()

const educationSettings = createResource({
  url: 'education.education.api.get_school_abbr_logo',
  auto: true,
})
const schoolLogo = computed(() => educationSettings.data?.logo || '')
const schoolName = computed(
  () => educationSettings.data?.name || 'Portal Siswa'
)

function submit(e) {
  errorMessage.value = ''
  let formData = new FormData(e.target)
  session.login
    .submit({
      email: formData.get('email'),
      password: formData.get('password'),
    })
    .catch(() => {
      errorMessage.value = 'ID Pengguna atau Kata Sandi salah. Coba lagi.'
    })
}
</script>
