<template>
  <q-page class="q-pa-md">
    <div class="text-h5 text-weight-bold q-mb-md">Keranjang Anda</div>

    <div v-if="items.length === 0" class="text-center text-grey-6 q-pa-xl">
      <q-icon name="fa-solid fa-shopping-basket" size="3rem" />
      <div class="q-mt-sm">Keranjang masih kosong nih!</div>
    </div>

    <div v-for="(item, idx) in items" :key="idx" class="cart-modal-item">
      <div style="flex: 1;">
        <div class="text-weight-bold text-body2">{{ item.name }}</div>
        <div v-if="item.details.length" class="text-caption text-grey-6">
          <q-icon name="fa-solid fa-caret-right" size="xs" /> {{ item.details.join(', ') }}
        </div>
        <div class="text-primary text-weight-bold text-body2">{{ formatRp(item.finalPrice) }}</div>
      </div>
      <div class="row items-center no-wrap q-gutter-xs" style="background: #f5f5f5; border-radius: 20px; padding: 4px 8px;">
        <q-btn dense round flat color="negative" icon="fa-solid fa-minus" size="xs" @click="adjustQty(idx, -1)" />
        <span class="text-weight-bold" style="width: 20px; text-align: center;">{{ item.qty }}</span>
        <q-btn dense round flat color="positive" icon="fa-solid fa-plus" size="xs" @click="adjustQty(idx, 1)" />
      </div>
    </div>

    <div v-if="items.length > 0" class="q-mt-lg">
      <div class="q-pa-md rounded-borders q-mb-lg" style="background: rgba(25, 118, 210, 0.05); border: 1px dashed rgba(25, 118, 210, 0.3);">
        <div class="row justify-between items-center">
          <span class="text-weight-bold">Subtotal</span>
          <span class="text-h6 text-primary text-weight-bold">{{ formatRp(subtotal) }}</span>
        </div>
      </div>

      <div class="text-weight-bold text-grey-7 text-caption q-mb-sm">LENGKAPI DATA MEJA</div>
      <q-input v-model="orderName" label="Nama Pemesan (contoh: Arif)" outlined dense class="q-mb-sm" />
      <q-input v-model="orderTable" label="Nomor Meja (contoh: 4)" outlined dense class="q-mb-sm" type="number" />
      <q-input v-model="orderNotes" label="Catatan opsional..." outlined dense class="q-mb-md" type="textarea" rows="2" />

      <q-btn
        label="Kirim Pesanan via WA"
        color="positive"
        icon="fa-brands fa-whatsapp"
        class="full-width"
        rounded
        size="lg"
        @click="sendOrderWA"
      />
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useStore } from 'src/store'
import { formatRp } from 'src/utils/format'
import { useQuasar } from 'quasar'

const WA_NUMBER = '6285884228117'

const store = useStore()
const $q = useQuasar()

const items = computed(() => store.state.cart.items)
const subtotal = computed(() => store.getters['cart/subtotal'])
const orderName = ref('')
const orderTable = ref('')
const orderNotes = ref('')

function adjustQty(idx: number, change: number) {
  store.commit('cart/adjustQty', { idx, change })
}

function sendOrderWA() {
  if (!orderName.value.trim() || !orderTable.value.trim()) {
    $q.notify({
      type: 'warning',
      message: 'Isi Nama dan Nomor Meja dulu ya biar kopi kamu ga salah meja!',
      position: 'top',
    })
    return
  }

  let text = `*HALO WARKOP GALAXY!* 🚀%0ASaya mau pesan pesanan online dari meja nih:%0A%0A`

  items.value.forEach((i: (typeof items.value)[0]) => {
    const det = i.details.length > 0 ? `(${i.details.join(', ')})` : ''
    text += `▪️ *${i.name}* ${det}%0A     ${i.qty} x ${formatRp(i.finalPrice)} = *${formatRp(i.qty * i.finalPrice)}*%0A`
  })

  text += `%0A--------------------------------%0A`
  text += `*TOTAL PEMBAYARAN: ${formatRp(subtotal.value)}*%0A`
  text += `--------------------------------%0A%0A`
  text += `*Info Pemesan:*%0A`
  text += `Nama: ${orderName.value}%0A`
  text += `Meja Nomor: ${orderTable.value}%0A`
  if (orderNotes.value) text += `Catatan: ${orderNotes.value}%0A`

  const waLink = `https://wa.me/${WA_NUMBER}?text=${text}`
  window.open(waLink, '_blank')

  // Clear cart and form fields after sending order
  store.commit('cart/clearCart')
  orderName.value = ''
  orderTable.value = ''
  orderNotes.value = ''
}
</script>

<style scoped>
.cart-modal-item {
  border-bottom: 1px dashed #e0e0e0;
  padding: 12px 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.cart-modal-item:last-child {
  border-bottom: none;
}
</style>
