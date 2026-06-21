<template>
  <q-page class="q-pa-md">
    <div class="row q-col-gutter-sm q-mb-md" style="flex-wrap: nowrap; overflow-x: auto;">
      <q-btn
        v-for="cat in categories"
        :key="cat"
        :label="cat"
        :color="cat === currentCategory ? 'primary' : 'grey-4'"
        :text-color="cat === currentCategory ? 'white' : 'dark'"
        dense
        rounded
        class="text-nowrap q-mr-xs"
        size="sm"
        @click="filterCategory(cat)"
      />
    </div>

    <div v-if="currentCategory === 'All'" class="q-mb-lg">
      <div class="section-title">
        <q-icon name="fa-solid fa-star" color="warning" />
        Recommended For You
      </div>
      <div class="row no-wrap" style="overflow-x: auto; gap: 15px; padding-bottom: 15px;">
        <div v-for="item in recommended" :key="item.id" class="rec-card" @click="openOptions(item)">
          <div class="text-center">
            <q-icon :name="item.icon" size="2.5rem" color="primary" />
          </div>
          <div class="text-weight-bold text-body2 q-mt-sm" style="line-height: 1.2;">{{ item.name }}</div>
          <div class="text-primary text-weight-bold text-caption">{{ formatRp(item.basePrice) }}</div>
          <q-btn label="Tambah" dense class="full-width q-mt-sm" color="primary" outline rounded size="sm" />
        </div>
      </div>
    </div>

    <div>
      <div class="section-title">
        <q-icon :name="currentCategory === 'All' ? 'fa-solid fa-utensils' : 'fa-solid fa-tag'" color="primary" />
        {{ currentCategory === 'All' ? 'Semua Menu' : 'Kategori: ' + currentCategory }}
      </div>

      <div v-for="item in filteredMenu" :key="item.id" class="menu-list-item" @click="openOptions(item)">
        <div class="menu-list-icon">
          <q-icon :name="item.icon" size="1.8rem" />
        </div>
        <div style="flex: 1;">
          <div class="text-weight-bold text-body1">{{ item.name }}</div>
          <div class="text-caption text-grey-6">{{ item.category }}</div>
          <div class="text-primary text-weight-bold text-body2">{{ formatRp(item.basePrice) }}</div>
        </div>
        <q-btn flat round color="primary" icon="fa-solid fa-plus" />
      </div>
    </div>

    <q-dialog v-model="showOptions" position="bottom">
      <q-card class="q-pa-md" style="border-radius: 20px 20px 0 0;">
        <div class="row justify-between items-center q-mb-md">
          <div class="text-h6 text-weight-bold">{{ selectedItem?.name }}</div>
          <q-btn flat round dense icon="close" v-close-popup />
        </div>

        <div v-if="selectedItem?.type === 'drink'">
          <div class="text-weight-bold text-grey-8 text-caption q-mb-sm">PILIH SUHU</div>
          <div class="row q-col-gutter-sm q-mb-md">
            <q-btn :color="optTemp === 'Hot' ? 'negative' : 'grey-4'" :text-color="optTemp === 'Hot' ? 'white' : 'dark'" label="Panas" class="col" rounded @click="optTemp = 'Hot'" />
            <q-btn :color="optTemp === 'Cold' ? 'info' : 'grey-4'" :text-color="optTemp === 'Cold' ? 'white' : 'dark'" label="Dingin (+Rp 1K)" class="col" rounded @click="optTemp = 'Cold'" />
          </div>
          <div class="text-weight-bold text-grey-8 text-caption q-mb-sm">EKSTRA SUSU?</div>
          <div class="row q-col-gutter-sm q-mb-md">
            <q-btn :color="optMilk === 'No' ? 'grey-5' : 'primary'" :text-color="optMilk === 'No' ? 'dark' : 'white'" label="Tidak" class="col" rounded @click="optMilk = 'No'" />
            <q-btn :color="optMilk === 'Yes' ? 'primary' : 'grey-5'" :text-color="optMilk === 'Yes' ? 'white' : 'dark'" label="Ya (+Rp 2K)" class="col" rounded @click="optMilk = 'Yes'" />
          </div>
        </div>

        <div v-if="selectedItem?.type === 'food'">
          <div class="text-weight-bold text-grey-8 text-caption q-mb-sm">TAMBAH TELUR?</div>
          <div class="row q-col-gutter-sm">
            <q-btn :color="optEgg === 'No' ? 'grey-5' : 'warning'" :text-color="optEgg === 'No' ? 'dark' : 'dark'" label="Tanpa Telur" class="col" rounded @click="optEgg = 'No'" />
            <q-btn :color="optEgg === 'Yes' ? 'warning' : 'grey-5'" :text-color="optEgg === 'Yes' ? 'dark' : 'dark'" label="Pakai Telur (+Rp 2K)" class="col" rounded @click="optEgg = 'Yes'" />
          </div>
        </div>

        <div v-if="selectedItem?.type === 'drink_fixed'" class="text-center text-grey-6 q-py-md">
          Klik tombol di bawah untuk memasukkan item ini ke keranjang Anda.
        </div>

        <q-btn label="Tambah Pesanan" color="primary" class="full-width q-mt-md" rounded @click="addToCart" />
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useStore } from 'src/store'
import { useRouter } from 'vue-router'
import type { MenuItem } from 'src/types'
import { formatRp } from 'src/utils/format'
import { useQuasar } from 'quasar'

const store = useStore()
const router = useRouter()
const $q = useQuasar()

const currentCategory = ref('All')
const showOptions = ref(false)
const selectedItem = ref<MenuItem | null>(null)
const optTemp = ref('Hot')
const optMilk = ref('No')
const optEgg = ref('No')

const categories = computed(() => store.getters.categories)
const allMenu = computed(() => store.getters.allMenu as MenuItem[])
const recommended = computed(() => store.getters.recommendedItems as MenuItem[])

const filteredMenu = computed(() => {
  if (currentCategory.value === 'All') return allMenu.value
  return allMenu.value.filter((i) => i.category === currentCategory.value)
})

function filterCategory(cat: string) {
  currentCategory.value = cat
}

function openOptions(item: MenuItem) {
  selectedItem.value = item
  optTemp.value = 'Hot'
  optMilk.value = 'No'
  optEgg.value = 'No'
  showOptions.value = true
}

function addToCart() {
  const item = selectedItem.value
  if (!item) return
  let addCost = 0
  const details: string[] = []

  if (item.type === 'drink') {
    if (optTemp.value === 'Cold') {
      addCost += 1000
      details.push('Dingin')
    } else {
      details.push('Panas')
    }
    if (optMilk.value === 'Yes') {
      addCost += 2000
      details.push('+Susu')
    }
  } else if (item.type === 'food') {
    if (optEgg.value === 'Yes') {
      addCost += 2000
      details.push('+Telur')
    }
  }

  store.commit('cart/addItem', {
    item,
    details,
    optionsCost: addCost,
    finalPrice: item.basePrice + addCost,
  })
  showOptions.value = false
  $q.notify({ type: 'positive', message: 'Ditambahkan ke keranjang!', position: 'top', timeout: 1000 })
}
</script>

<style scoped>
.section-title {
  font-size: 1.1rem;
  font-weight: 800;
  margin-bottom: 15px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.rec-card {
  background: white;
  min-width: 140px;
  width: 140px;
  border-radius: 16px;
  padding: 15px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.04);
  border: 1px solid #e0e0e0;
  cursor: pointer;
  flex-shrink: 0;
}
.rec-card:active {
  transform: scale(0.95);
}
.menu-list-item {
  background: white;
  border-radius: 16px;
  padding: 12px;
  display: flex;
  align-items: center;
  gap: 15px;
  margin-bottom: 12px;
  border: 1px solid #e0e0e0;
  cursor: pointer;
}
.menu-list-item:active {
  background: rgba(0,0,0,0.02);
}
.menu-list-icon {
  width: 60px;
  height: 60px;
  background: rgba(25, 118, 210, 0.1);
  color: #1976D2;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}
</style>
