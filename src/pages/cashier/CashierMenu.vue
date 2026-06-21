<template>
  <q-page class="q-pa-md">
    <div class="row q-col-gutter-sm q-mb-md" style="flex-wrap: nowrap; overflow-x: auto;">
      <q-btn
        v-for="cat in categories"
        :key="cat"
        :label="cat"
        :color="cat === currentCategory ? 'primary' : 'grey-5'"
        :text-color="cat === currentCategory ? 'white' : 'dark'"
        dense
        rounded
        class="text-nowrap q-mr-xs"
        size="sm"
        @click="currentCategory = cat"
      />
    </div>

    <div class="row q-col-gutter-sm">
      <div
        v-for="item in filteredMenu"
        :key="item.id"
        class="col-6 col-md-4 col-lg-3"
      >
        <q-card class="menu-card cursor-pointer" @click="openOptions(item)">
          <q-card-section class="text-center q-pa-md">
            <q-icon :name="item.icon" size="2.5rem" color="primary" />
            <div class="text-weight-bold text-body2 q-mt-sm">{{ item.name }}</div>
            <div class="text-primary text-weight-bold text-caption">{{ formatRp(item.basePrice) }}</div>
          </q-card-section>
        </q-card>
      </div>
    </div>

    <q-dialog v-model="showOptions" position="bottom">
      <q-card class="q-pa-md" style="border-radius: 20px 20px 0 0;">
        <q-card-section>
          <div class="text-h6 text-weight-bold">{{ selectedItem?.name }}</div>
        </q-card-section>
        <q-card-section v-if="selectedItem?.type === 'drink'">
          <div class="text-weight-bold text-grey-8 q-mb-sm">Suhu</div>
          <div class="row q-col-gutter-sm q-mb-md">
            <q-btn :color="optTemp === 'Hot' ? 'negative' : 'grey-4'" :text-color="optTemp === 'Hot' ? 'white' : 'dark'" label="Panas (Default)" class="col" rounded @click="optTemp = 'Hot'" />
            <q-btn :color="optTemp === 'Cold' ? 'info' : 'grey-4'" :text-color="optTemp === 'Cold' ? 'white' : 'dark'" label="Dingin (+Rp 1.000)" class="col" rounded @click="optTemp = 'Cold'" />
          </div>
          <div class="text-weight-bold text-grey-8 q-mb-sm">Tambahan</div>
          <div class="row q-col-gutter-sm q-mb-md">
            <q-btn :color="optMilk === 'No' ? 'grey-5' : 'primary'" :text-color="optMilk === 'No' ? 'dark' : 'white'" label="Tanpa Susu" class="col" rounded @click="optMilk = 'No'" />
            <q-btn :color="optMilk === 'Yes' ? 'primary' : 'grey-5'" :text-color="optMilk === 'Yes' ? 'white' : 'dark'" label="Tambah Susu (+Rp 2.000)" class="col" rounded @click="optMilk = 'Yes'" />
          </div>
        </q-card-section>
        <q-card-section v-if="selectedItem?.type === 'food'">
          <div class="text-weight-bold text-grey-8 q-mb-sm">Topping Telur</div>
          <div class="row q-col-gutter-sm">
            <q-btn :color="optEgg === 'No' ? 'grey-5' : 'warning'" :text-color="optEgg === 'No' ? 'dark' : 'dark'" label="Tanpa Telur" class="col" rounded @click="optEgg = 'No'" />
            <q-btn :color="optEgg === 'Yes' ? 'warning' : 'grey-5'" :text-color="optEgg === 'Yes' ? 'dark' : 'dark'" label="Pakai Telur (+Rp 2.000)" class="col" rounded @click="optEgg = 'Yes'" />
          </div>
        </q-card-section>
        <q-card-actions align="center" class="q-pa-md">
          <q-btn label="Tambah ke Keranjang" color="primary" class="full-width" rounded @click="addToCart" />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useStore } from 'src/store'
import type { MenuItem } from 'src/types'
import { formatRp } from 'src/utils/format'
import { useQuasar } from 'quasar'

const store = useStore()
const $q = useQuasar()

const currentCategory = ref('All')
const showOptions = ref(false)
const selectedItem = ref<MenuItem | null>(null)
const optTemp = ref('Hot')
const optMilk = ref('No')
const optEgg = ref('No')

const categories = computed(() => store.getters.categories)
const allMenu = computed(() => store.getters.allMenu as MenuItem[])

const filteredMenu = computed(() => {
  if (currentCategory.value === 'All') return allMenu.value
  return allMenu.value.filter((i) => i.category === currentCategory.value)
})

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
.menu-card {
  border-radius: 16px;
  transition: transform 0.1s;
}
.menu-card:active {
  transform: scale(0.96);
}
</style>
