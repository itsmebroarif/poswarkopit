import type { Transaction } from 'src/types'
import { loadFromStorage, saveToStorage, removeFromStorage } from 'src/utils/storage'

export interface HistoryState {
  transactions: Transaction[]
}

function state(): HistoryState {
  return {
    transactions: loadFromStorage<Transaction[]>('history', [])
  }
}

const mutations = {
  addTransaction(state: HistoryState, trx: Transaction) {
    state.transactions.unshift(trx)
    saveToStorage('history', state.transactions)
  },
  loadHistory(state: HistoryState) {
    state.transactions = loadFromStorage<Transaction[]>('history', [])
  },
  flushAll(state: HistoryState) {
    state.transactions = []
    removeFromStorage('history')
  },
}

export const historyModule = {
  namespaced: true,
  state,
  mutations,
}
