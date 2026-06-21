import type { CartItem, MenuItem } from 'src/types'
import { loadFromStorage, saveToStorage } from 'src/utils/storage'

export interface CartState {
  items: CartItem[]
}

function state(): CartState {
  return {
    items: loadFromStorage<CartItem[]>('cart', [])
  }
}

const mutations = {
  saveCart(state: CartState) {
    saveToStorage('cart', state.items)
  },
  addItem(state: CartState, payload: { item: MenuItem; details: string[]; optionsCost: number; finalPrice: number }) {
    const existing = state.items.find(
      (c) => c.id === payload.item.id && JSON.stringify(c.details) === JSON.stringify(payload.details)
    )
    if (existing) {
      existing.qty += 1
    } else {
      state.items.push({
        ...payload.item,
        qty: 1,
        notes: '',
        optionsCost: payload.optionsCost,
        finalPrice: payload.finalPrice,
        details: payload.details,
      })
    }
    mutations.saveCart(state)
  },
  adjustQty(state: CartState, payload: { idx: number; change: number }) {
    state.items[payload.idx].qty += payload.change
    if (state.items[payload.idx].qty <= 0) {
      state.items.splice(payload.idx, 1)
    }
    mutations.saveCart(state)
  },
  clearCart(state: CartState) {
    state.items = []
    mutations.saveCart(state)
  },
  loadCart(state: CartState) {
    state.items = loadFromStorage<CartItem[]>('cart', [])
  }
}

const getters = {
  totalItems: (state: CartState) => state.items.reduce((sum, i) => sum + i.qty, 0),
  subtotal: (state: CartState) => state.items.reduce((sum, i) => sum + i.finalPrice * i.qty, 0),
}

export const cartModule = {
  namespaced: true,
  state,
  mutations,
  getters,
}
