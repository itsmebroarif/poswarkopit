<template>
  <q-page class="q-pa-md">
    <div class="text-h5 text-weight-bold q-mb-md">Pengaturan</div>

    <q-card flat bordered class="q-mb-md">
      <q-card-section>
        <div class="text-weight-bold q-mb-sm">Tema</div>
        <q-toggle
          v-model="isDark"
          label="Mode Gelap"
        />
      </q-card-section>
    </q-card>

    <q-card flat bordered class="q-mb-md" style="border-color: #c10015">
      <q-card-section>
        <div class="text-h6 text-negative text-weight-bold">Zona Bahaya</div>
        <p class="text-caption text-grey-7">
          Menghapus semua riwayat transaksi dari perangkat ini. Tindakan ini
          tidak dapat dibatalkan.
        </p>
        <q-btn
          label="Hapus Semua Data"
          color="negative"
          icon="fa-solid fa-trash-alt"
          @click="confirmFlush"
        />
      </q-card-section>
    </q-card>
  </q-page>
</template>

<script setup lang="ts">
import { computed } from "vue";
import { useStore } from "src/store";
import { useQuasar } from "quasar";

const store = useStore();
const $q = useQuasar();

const isDark = computed({
  get: () => $q.dark.isActive,
  set: (val) => {
    $q.dark.set(val);
    localStorage.setItem("dark-mode", val ? "true" : "false");
    document.documentElement.classList.toggle("dark", val);
    document.body.classList.toggle("dark", val);
  }
});

function confirmFlush() {
  $q.dialog({
    title: "Yakin mau hapus data?",
    message: "Semua riwayat transaksi akan hilang secara permanen!",
    cancel: "Batal",
    ok: "Ya, Hapus Semua!",
    persistent: true,
  }).onOk(() => {
    store.commit("history/flushAll");
    $q.notify({
      type: "positive",
      message: "Semua data berhasil dihapus",
      position: "top",
    });
  });
}
</script>
