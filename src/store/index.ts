import { createStore, useStore as baseUseStore } from 'vuex'
import type { CartState } from './cart'
import type { HistoryState } from './history'
import { cartModule } from './cart'
import { historyModule } from './history'
import { menuData } from './menu'

export interface RootState {
  cart: CartState
  history: HistoryState
}

export const store = createStore<RootState>({
  modules: {
    cart: cartModule,
    history: historyModule,
  },
  state: {
    cart: { items: [] },
    history: { transactions: [] },
  },
  getters: {
    allMenu: () => menuData,
    categories: () => ['All', ...new Set(menuData.map((i) => i.category))],
    recommendedItems: () => menuData.filter((i) => i.isRecommended),
  },
})

export function useStore() {
  return baseUseStore<RootState>()
}
