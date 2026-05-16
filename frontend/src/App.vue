<template>
  <div class="flex h-screen w-screen flex-col bg-white md:flex-row">
    <!-- Sidebar desktop -->
    <aside
      class="hidden h-full border-r border-primary-100 md:flex"
    >
      <Sidebar />
    </aside>

    <!-- Konten utama -->
    <div class="flex h-full flex-1 flex-col overflow-hidden">
      <Navbar />
      <main
        class="flex-1 overflow-y-auto bg-white pb-20 md:pb-0"
      >
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </main>
    </div>

    <!-- Bottom Nav mobile -->
    <BottomNav />

    <!-- Profile modal global (dapat dibuka dari sidebar dropdown atau bottom nav) -->
    <ProfileModal />
  </div>
  <Toasts />
</template>

<script setup>
import { provide, ref } from 'vue'
import Sidebar from '@/components/Sidebar.vue'
import Navbar from '@/components/Navbar.vue'
import BottomNav from '@/components/BottomNav.vue'
import ProfileModal from '@/components/ProfileModal.vue'
import { Toasts } from 'frappe-ui'

// Lift state ke root agar dapat diakses dari Sidebar (UserDropdown) dan BottomNav
const showProfileDialog = ref(false)
provide('showProfileDialog', showProfileDialog)
</script>
