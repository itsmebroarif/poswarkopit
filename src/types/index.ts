export interface MenuItem {
  id: string
  name: string
  category: string
  icon: string
  basePrice: number
  type: 'drink' | 'food' | 'drink_fixed'
  isRecommended?: boolean
}

export interface CartItem extends MenuItem {
  qty: number
  notes: string
  optionsCost: number
  finalPrice: number
  details: string[]
}

export interface Transaction {
  id: string
  date: string
  customer: string
  wa: string
  method: 'CASH' | 'QRIS'
  items: CartItem[]
  total: number
}

export type PayMethod = 'CASH' | 'QRIS'

export type LangCode = 'id' | 'en' | 'jp'

export interface DictEntry {
  navMenu: string
  navCart: string
  navHistory: string
  navSettings: string
  cartTitle: string
  subtotal: string
  total: string
  payMethod: string
  withReceipt: string
  btnCheckout: string
  histTitle: string
  setLang: string
  modHot: string
  modCold: string
  modNoMilk: string
  modMilk: string
  modNoEgg: string
  modEgg: string
  btnAddCart: string
  swalEmptyCart: string
  swalSuccess: string
  [key: string]: string
}

export interface WaOrderData {
  name: string
  tableNum: string
  notes: string
}
