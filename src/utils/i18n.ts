import type { LangCode, DictEntry } from 'src/types'

const dict: Record<LangCode, DictEntry> = {
  id: {
    navMenu: 'Menu', navCart: 'Keranjang', navHistory: 'Riwayat', navSettings: 'Pengaturan',
    cartTitle: 'Keranjang Belanja', subtotal: 'Subtotal', total: 'Total', payMethod: 'Metode Pembayaran:',
    withReceipt: 'Tampilkan Struk setelah Checkout', btnCheckout: 'Checkout Pesanan', histTitle: 'Riwayat Transaksi',
    setLang: 'Bahasa / Language',
    modHot: 'Panas (Default)', modCold: 'Dingin (+Rp 1.000)', modNoMilk: 'Tanpa Susu Tambahan',
    modMilk: 'Tambah Susu (+Rp 2.000)', modNoEgg: 'Tanpa Telur', modEgg: 'Pakai Telur (+Rp 2.000)',
    btnAddCart: 'Tambah ke Keranjang', swalEmptyCart: 'Keranjang kosong!', swalSuccess: 'Berhasil!',
    custMenu: 'Menu', custCart: 'Keranjang', custOrder: 'Pesan',
  },
  en: {
    navMenu: 'Menu', navCart: 'Cart', navHistory: 'History', navSettings: 'Settings',
    cartTitle: 'Shopping Cart', subtotal: 'Subtotal', total: 'Total', payMethod: 'Payment Method:',
    withReceipt: 'Show Receipt After Checkout', btnCheckout: 'Checkout Order', histTitle: 'Transaction History',
    setLang: 'Language',
    modHot: 'Hot (Default)', modCold: 'Cold (+Rp 1.000)', modNoMilk: 'No Extra Milk',
    modMilk: 'Add Milk (+Rp 2.000)', modNoEgg: 'No Egg', modEgg: 'Add Egg (+Rp 2.000)',
    btnAddCart: 'Add to Cart', swalEmptyCart: 'Cart is empty!', swalSuccess: 'Success!',
    custMenu: 'Menu', custCart: 'Cart', custOrder: 'Order',
  },
  jp: {
    navMenu: 'メニュー', navCart: 'カート', navHistory: '履歴', navSettings: '設定',
    cartTitle: 'ショッピングカート', subtotal: '小計', total: '合計', payMethod: '支払方法:',
    withReceipt: 'チェックアウト後にレシートを表示', btnCheckout: '注文を完了する', histTitle: '取引履歴',
    setLang: '言語',
    modHot: 'ホット (デフォルト)', modCold: 'コールド (+Rp 1.000)', modNoMilk: '追加ミルクなし',
    modMilk: 'ミルク追加 (+Rp 2.000)', modNoEgg: '卵なし', modEgg: '卵追加 (+Rp 2.000)',
    btnAddCart: 'カートに追加', swalEmptyCart: 'カートは空です！', swalSuccess: '成功！',
    custMenu: 'メニュー', custCart: 'カート', custOrder: '注文',
  },
}

export function t(key: string, lang: LangCode): string {
  return dict[lang]?.[key] || dict['id'][key] || key
}

export function getDict(): Record<LangCode, DictEntry> {
  return dict
}
