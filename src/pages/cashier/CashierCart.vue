<template>
  <q-page class="q-pa-md">
    <div class="text-h5 text-weight-bold q-mb-md">Keranjang Belanja</div>

    <div v-if="items.length === 0" class="text-center text-grey-6 q-pa-xl">
      <q-icon name="fa-solid fa-box-open" size="3rem" />
      <div class="q-mt-sm">Keranjang kosong</div>
    </div>

    <div v-for="(item, idx) in items" :key="idx" class="cart-item">
      <div style="flex: 1;">
        <div class="text-weight-bold text-body2">{{ item.name }}</div>
        <div v-if="item.details.length" class="text-caption text-grey-6">{{ item.details.join(', ') }}</div>
        <div class="text-primary text-weight-bold text-body2">{{ formatRp(item.finalPrice) }}</div>
      </div>
      <div class="row items-center no-wrap q-gutter-xs">
        <q-btn dense round flat color="negative" icon="fa-solid fa-minus" size="sm" @click="adjustQty(idx, -1)" />
        <span class="text-weight-bold" style="width: 24px; text-align: center;">{{ item.qty }}</span>
        <q-btn dense round flat color="positive" icon="fa-solid fa-plus" size="sm" @click="adjustQty(idx, 1)" />
      </div>
    </div>

    <div v-if="items.length > 0" class="q-mt-lg">
      <q-separator class="q-mb-md" />
      <div class="row justify-between q-mb-sm">
        <span class="text-weight-bold">Subtotal</span>
        <span class="text-weight-bold">{{ formatRp(subtotal) }}</span>
      </div>
      <div class="row justify-between q-mb-md text-primary text-h6">
        <span class="text-weight-bold">Total</span>
        <span class="text-weight-bold">{{ formatRp(subtotal) }}</span>
      </div>

      <div class="text-weight-bold q-mb-sm">Metode Pembayaran:</div>
      <div class="row q-col-gutter-sm q-mb-md">
        <q-btn :color="payMethod === 'CASH' ? 'primary' : 'grey-4'" :text-color="payMethod === 'CASH' ? 'white' : 'dark'" icon="fa-solid fa-money-bill-wave" label="Cash" class="col" rounded @click="payMethod = 'CASH'" />
        <q-btn :color="payMethod === 'QRIS' ? 'primary' : 'grey-4'" :text-color="payMethod === 'QRIS' ? 'white' : 'dark'" icon="fa-solid fa-qrcode" label="QRIS" class="col" rounded @click="payMethod = 'QRIS'" />
      </div>

      <q-input v-model="customerName" label="Nama Pelanggan (Opsional)" outlined dense class="q-mb-sm" />
      <q-input v-model="waNumber" label="No. WA Tujuan (Opsional)" outlined dense class="q-mb-sm" />

      <q-toggle v-model="showReceipt" label="Tampilkan Struk setelah Checkout" class="q-mb-md" />

      <q-btn label="Checkout Pesanan" color="primary" class="full-width" rounded size="lg" @click="processCheckout" />
    </div>

    <q-dialog v-if="showReceipt" v-model="showReceiptDialog" position="bottom" full-width>
      <q-card style="border-radius: 20px 20px 0 0;">
        <q-card-section class="text-center">
          <div id="receiptArea" class="receipt-area">
            <div class="text-h6 text-weight-bold">Galaxy POS</div>
            <div class="text-caption">Point of Sales UMKM</div>
            <div class="text-caption q-mt-xs">{{ lastTrx?.date }}</div>
            <q-separator class="q-my-sm" />
            <div class="text-left text-body2">Cust: {{ lastTrx?.customer }}</div>
            <q-separator class="q-my-sm" />
            <div v-for="i in lastTrx?.items" :key="i.id" class="row justify-between text-body2">
              <span>{{ i.name }} <small>{{ i.details.join(',') }}</small><br /><small>{{ i.qty }} x {{ formatRp(i.finalPrice) }}</small></span>
              <span class="text-weight-bold">{{ formatRp(i.qty * i.finalPrice) }}</span>
            </div>
            <q-separator class="q-my-sm" />
            <div class="row justify-end text-body2">
              <span class="text-weight-bold">TOTAL: {{ formatRp(lastTrx?.total || 0) }}</span>
            </div>
            <div class="text-caption q-mt-sm">Metode: {{ lastTrx?.method }}</div>
            <div class="text-caption q-mt-md">TERIMA KASIH</div>
          </div>
        </q-card-section>
        <q-card-actions vertical class="q-pa-md q-gutter-sm">
          <q-btn label="Simpan Struk (PNG)" color="primary" rounded @click="downloadReceiptPNG" />
          <q-btn label="Kirim ke WhatsApp" color="positive" rounded @click="sendReceiptWA" />
          <q-btn label="Tutup" flat color="negative" rounded @click="showReceiptDialog = false" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="showQRIS" persistent>
      <q-card class="text-center q-pa-lg">
        <div class="text-h5 text-weight-bold q-mb-md">Scan QRIS</div>
        <div class="text-grey-7 q-mb-md">Arahkan pelanggan untuk scan QR code ini</div>
        <div class="bg-grey-2 q-pa-lg rounded-borders inline-block q-mb-md">
          <q-icon name="fa-solid fa-qrcode" size="6rem" color="dark" />
        </div>
        <div class="text-h4 text-primary text-weight-bold q-mb-md">{{ formatRp(subtotal) }}</div>
        <q-btn label="Tap Apabila Customer Sudah Bayar" color="primary" class="full-width" rounded @click="confirmQRIS" />
        <q-btn label="Batalkan" flat color="negative" class="full-width q-mt-sm" @click="showQRIS = false" />
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useStore } from 'src/store'
import { formatRp } from 'src/utils/format'
import type { PayMethod, Transaction } from 'src/types'
import { useQuasar } from 'quasar'

const store = useStore()
const $q = useQuasar()

const items = computed(() => store.state.cart.items)
const subtotal = computed(() => store.getters['cart/subtotal'])

const payMethod = ref<PayMethod>('CASH')
const customerName = ref('')
const waNumber = ref('')
const showReceipt = ref(true)
const showReceiptDialog = ref(false)
const showQRIS = ref(false)
const lastTrx = ref<Transaction | null>(null)

function adjustQty(idx: number, change: number) {
  store.commit('cart/adjustQty', { idx, change })
}

function processCheckout() {
  if (items.value.length === 0) {
    $q.notify({ type: 'warning', message: 'Keranjang kosong!', position: 'top' })
    return
  }

  const trx: Transaction = {
    id: 'TRX' + Date.now(),
    date: new Date().toLocaleString('id-ID'),
    customer: customerName.value || 'Pelanggan Warkop',
    wa: waNumber.value,
    method: payMethod.value,
    items: JSON.parse(JSON.stringify(items.value)),
    total: subtotal.value,
  }

  lastTrx.value = trx

  if (payMethod.value === 'QRIS') {
    showQRIS.value = true
  } else {
    finishTransaction()
  }
}

function confirmQRIS() {
  showQRIS.value = false
  finishTransaction()
}

function finishTransaction() {
  if (!lastTrx.value) return
  store.commit('history/addTransaction', lastTrx.value)
  store.commit('cart/clearCart')
  customerName.value = ''
  waNumber.value = ''

  if (showReceipt.value) {
    showReceiptDialog.value = true
  } else {
    $q.notify({ type: 'positive', message: 'Transaksi Berhasil!', position: 'top', timeout: 1500 })
  }
}

function downloadReceiptPNG() {
  import('html2canvas').then((mod) => {
    const el = document.getElementById('receiptArea')
    if (!el || !lastTrx.value) return
    mod.default(el).then((canvas: HTMLCanvasElement) => {
      const link = document.createElement('a')
      link.download = `Struk_Galaxy_${lastTrx.value!.id}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    })
  })
}

function sendReceiptWA() {
  const trx = lastTrx.value
  if (!trx) return
  if (!trx.wa) {
    $q.notify({ type: 'info', message: 'Nomor WA tidak diisi saat checkout', position: 'top' })
    return
  }

  let text = `*GALAXY POS - STRUK PEMBELIAN!*%0A`
  text += `--------------------------------%0A`
  text += `ID: ${trx.id}%0A`
  text += `Tanggal: ${trx.date}%0A`
  text += `Pelanggan: ${trx.customer}%0A`
  text += `Metode: ${trx.method}%0A`
  text += `--------------------------------%0A`
  trx.items.forEach((i) => {
    const det = i.details.length > 0 ? `(${i.details.join(',')})` : ''
    text += `* ${i.name} ${det}%0A   ${i.qty} x ${formatRp(i.finalPrice)} = Rp ${(i.qty * i.finalPrice).toLocaleString('id-ID')}%0A`
  })
  text += `--------------------------------%0A`
  text += `*TOTAL: Rp ${trx.total.toLocaleString('id-ID')}*%0A%0A`
  text += `Terima Kasih!`

  let phone = trx.wa.replace(/^0/, '62')
  window.open(`https://wa.me/${phone}?text=${text}`, '_blank')
}

const cartTotal = computed(() => store.getters['cart/totalItems'])
</script>

<style scoped>
.cart-item {
  background: white;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 10px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.receipt-area {
  background: #f4f4f4;
  color: #000;
  font-family: 'Courier New', Courier, monospace;
  padding: 20px;
  border: 1px dashed #666;
}
</style>
