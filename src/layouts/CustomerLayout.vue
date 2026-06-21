<template>
  <q-layout view="hHh Lpr lFf">
    <q-header bordered class="bg-white text-dark">
      <q-toolbar>
        <q-btn flat round dense icon="fa-solid fa-store" @click="goToMenu" />
        <q-toolbar-title class="text-weight-bold">
          Warkop Galaxy
        </q-toolbar-title>
        <q-btn flat round dense :icon="$q.dark.isActive ? 'fa-solid fa-sun' : 'fa-solid fa-moon'" @click="toggleTheme" />
      </q-toolbar>
    </q-header>

    <q-page-container>
      <router-view />
    </q-page-container>

    <q-footer bordered class="bg-white text-dark q-pa-xs">
      <q-tabs v-model="tab" dense class="text-primary" indicator-color="transparent">
        <q-tab name="menu" icon="fa-solid fa-utensils" label="Menu" />
        <q-tab name="cart" icon="fa-solid fa-shopping-bag" label="Cart">
          <q-badge v-if="cartTotal > 0" floating color="negative">{{ cartTotal }}</q-badge>
        </q-tab>
      </q-tabs>
    </q-footer>
  </q-layout>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useStore } from 'src/store'
import { useQuasar } from 'quasar'

const router = useRouter()
const route = useRoute()
const store = useStore()
const $q = useQuasar()

const tab = computed({
  get: () => {
    const pathParts = route.path.split('/')
    const last = pathParts[pathParts.length - 1]
    return ['menu', 'cart'].includes(last) ? last : 'menu'
  },
  set: (val) => {
    router.push(`/customer/${val}`)
  }
})

const cartTotal = computed(() => store.getters['cart/totalItems'])

function goToMenu() {
  router.push('/customer/menu')
}

function toggleTheme() {
  const newVal = !$q.dark.isActive
  $q.dark.set(newVal)
  localStorage.setItem('dark-mode', newVal ? 'true' : 'false')
  document.documentElement.classList.toggle('dark', newVal)
  document.body.classList.toggle('dark', newVal)
}
</script>
