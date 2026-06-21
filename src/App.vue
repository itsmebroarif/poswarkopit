<template>
  <router-view />
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useQuasar } from 'quasar'

const $q = useQuasar()

onMounted(() => {
  const savedDark = localStorage.getItem('dark-mode') === 'true'
  $q.dark.set(savedDark)
  document.documentElement.classList.toggle('dark', savedDark)
  document.body.classList.toggle('dark', savedDark)
})
</script>

<style>
body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
}
</style>
