<template>
  <q-page class="q-pa-md">
    <div class="row justify-between items-center q-mb-md">
      <div class="text-h5 text-weight-bold">Riwayat</div>
      <q-btn icon="fa-solid fa-file-csv" label="Export" color="positive" dense outline @click="exportCSV" />
    </div>

    <div v-if="transactions.length === 0" class="text-center text-grey-6 q-pa-xl">
      <q-icon name="fa-solid fa-folder-open" size="3rem" />
      <div class="q-mt-sm">Belum ada transaksi</div>
    </div>

    <div v-for="(trx, index) in transactions" :key="trx.id" class="q-mb-md">
      <q-expansion-item
        :label="trx.customer"
        :caption="trx.date"
        :header-style="{ borderRadius: '12px', background: 'white' }"
        expand-icon-class="text-primary"
      >
        <template v-slot:header>
          <q-item-section>
            <div class="row justify-between items-center">
              <div>
                <div class="text-caption text-grey-6">{{ trx.date }}</div>
                <div class="text-weight-bold">{{ trx.customer }}</div>
                <div class="text-primary text-weight-bold">{{ formatRp(trx.total) }}</div>
              </div>
              <q-badge :color="trx.method === 'QRIS' ? 'primary' : 'positive'">{{ trx.method }}</q-badge>
            </div>
          </q-item-section>
        </template>

        <q-card flat class="q-mt-sm">
          <q-card-section class="bg-grey-1">
            <div :id="'receiptHistoryArea-' + trx.id" class="receipt-area q-mb-md">
              <div class="text-center">
                <div class="text-weight-bold">Galaxy POS</div>
                <div class="text-caption">{{ trx.date }} | {{ trx.id }}</div>
              </div>
              <q-separator class="q-my-sm" />
              <div class="text-body2">Cust: {{ trx.customer }}<br />Metode: {{ trx.method }}</div>
              <q-separator class="q-my-sm" />
              <div v-for="i in trx.items" :key="i.id" class="row justify-between text-body2">
                <span>{{ i.name }} <small>{{ i.details.join(',') }}</small><br /><small>{{ i.qty }} x {{ formatRp(i.finalPrice) }}</small></span>
                <span class="text-weight-bold">{{ formatRp(i.qty * i.finalPrice) }}</span>
              </div>
              <q-separator class="q-my-sm" />
              <div class="text-right text-weight-bold">TOTAL: {{ formatRp(trx.total) }}</div>
            </div>
            <div class="row q-col-gutter-sm">
              <q-btn icon="fa-solid fa-image" label="Simpan PNG" color="primary" class="col" dense @click="downloadHistoryPNG(trx.id)" />
              <q-btn icon="fa-brands fa-whatsapp" label="Kirim WA" color="positive" class="col" dense @click="sendHistoryWA(trx)" />
            </div>
          </q-card-section>
        </q-card>
      </q-expansion-item>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useStore } from 'src/store'
import { formatRp } from 'src/utils/format'
import type { Transaction } from 'src/types'
import { useQuasar } from 'quasar'

const store = useStore()
const $q = useQuasar()

const transactions = computed(() => store.state.history.transactions)

function exportCSV() {
  const data = transactions.value
  if (data.length === 0) {
    $q.notify({ type: 'info', message: 'Tidak ada data untuk diexport', position: 'top' })
    return
  }

  let csvContent = "data:text/csv;charset=utf-8,"
  csvContent += "ID Transaksi,Tanggal,Nama Pelanggan,Metode Bayar,Nama Item,Detail Opsi,Qty,Harga Satuan,Subtotal,Total Transaksi\n"

  data.forEach((trx: Transaction) => {
    trx.items.forEach((item: Transaction['items'][0], idx: number) => {
      const itemName = `"${item.name}"`
      const detail = `"${item.details.join(', ')}"`
      const trxTotal = idx === 0 ? trx.total : ''
      let row = `${trx.id},"${trx.date}","${trx.customer}",${trx.method},${itemName},${detail},${item.qty},${item.finalPrice},${item.qty * item.finalPrice},${trxTotal}`
      csvContent += row + "\n"
    })
  })

  const encodedUri = encodeURI(csvContent)
  const link = document.createElement('a')
  link.setAttribute('href', encodedUri)
  link.setAttribute('download', `Galaxy_POS_Report_${Date.now()}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

function downloadHistoryPNG(trxId: string) {
  import('html2canvas').then((mod) => {
    const el = document.getElementById('receiptHistoryArea-' + trxId)
    if (!el) return
    mod.default(el).then((canvas: HTMLCanvasElement) => {
      const link = document.createElement('a')
      link.download = `Struk_Galaxy_${trxId}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    })
  })
}

function sendHistoryWA(trx: Transaction) {
  $q.dialog({
    title: 'Kirim via WhatsApp',
    message: 'Masukkan Nomor Tujuan',
    prompt: {
      model: trx.wa || '',
      type: 'text'
    },
    cancel: 'Batal',
    ok: 'Kirim',
  }).onOk((value: string) => {
    if (!value) {
      $q.notify({ type: 'negative', message: 'Nomor WA tidak boleh kosong', position: 'top' })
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

    let phone = value.replace(/^0/, '62')
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank')
  })
}
</script>

<style scoped>
.receipt-area {
  background: #f4f4f4;
  color: #000;
  font-family: 'Courier New', Courier, monospace;
  padding: 20px;
  border: 1px dashed #666;
}
</style>
