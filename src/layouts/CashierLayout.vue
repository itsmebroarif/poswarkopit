<template>
  <q-layout view="hHh Lpr lFf">
    <q-header bordered class="bg-white text-dark">
      <q-toolbar>
        <q-toolbar-title class="text-weight-bold">
          <q-icon name="fa-solid fa-coffee" color="primary" />
          Warkop Galaxy - Kasir
        </q-toolbar-title>
        <q-btn
          flat
          round
          dense
          :icon="$q.dark.isActive ? 'fa-solid fa-sun' : 'fa-solid fa-moon'"
          @click="toggleTheme"
        />
      </q-toolbar>
    </q-header>

    <q-page-container>
      <router-view />
    </q-page-container>

    <q-footer bordered class="bg-white text-dark q-pa-xs">
      <q-tabs
        v-model="tab"
        dense
        class="text-primary"
        indicator-color="transparent"
      >
        <q-tab name="menu" icon="fa-solid fa-th-large" label="Menu" />
        <q-tab name="cart" icon="fa-solid fa-shopping-cart" label="Cart">
          <q-badge v-if="cartTotal > 0" floating color="negative">{{
            cartTotal
          }}</q-badge>
        </q-tab>
        <q-tab name="history" icon="fa-solid fa-receipt" label="Riwayat" />
        <q-tab name="settings" icon="fa-solid fa-cog" label="Setting" />
      </q-tabs>
    </q-footer>
  </q-layout>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useRouter, useRoute } from "vue-router";
import { useStore } from "src/store";
import { useQuasar } from "quasar";

const router = useRouter();
const route = useRoute();
const store = useStore();
const $q = useQuasar();

const tab = computed({
  get: () => {
    const pathParts = route.path.split("/");
    const last = pathParts[pathParts.length - 1];
    return ["menu", "cart", "history", "settings"].includes(last)
      ? last
      : "menu";
  },
  set: (val) => {
    router.push(`/cashier/${val}`);
  },
});

const cartTotal = computed(() => store.getters["cart/totalItems"]);

function toggleTheme() {
  const newVal = !$q.dark.isActive;
  $q.dark.set(newVal);
  localStorage.setItem("dark-mode", newVal ? "true" : "false");
  document.documentElement.classList.toggle("dark", newVal);
  document.body.classList.toggle("dark", newVal);
}
</script>
