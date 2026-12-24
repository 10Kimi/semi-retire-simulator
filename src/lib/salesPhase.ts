/**
 * 販売を始めたかどうか（FI_project #184、D-112）。
 * 2027-01-01 0:00（日本時間）から、販売ページ（/program）のボタンが「お知らせ登録」から「申し込む → /apply」に変わり、
 * /preorder は /program に転送する。日付で自動に切り替わるので、1/1 に push は要らない。
 * 販売開始を 1/15 にずらすときは SALES_START だけを直す。
 */
export const SALES_START = Date.parse('2027-01-01T00:00:00+09:00')

const PRODUCTION_HOSTS = ['fire.largogk.jp', 'semi-retire-simulator.vercel.app']

/**
 * 試験用の環境（staging・localhost）だけ、URL に `?preview=sale` を付けると販売後の見え方を出す。
 * 本番のアドレスでは効かない（お客さんが先に申し込めないように）。
 */
function previewOnSale(): boolean {
  if (typeof window === 'undefined') return false
  if (PRODUCTION_HOSTS.includes(window.location.hostname)) return false
  return new URLSearchParams(window.location.search).get('preview') === 'sale'
}

/** 販売開始日を「2027年1月1日」の形で返す（日本時間）。文に日付を直接書かず、SALES_START から作る（#245） */
export function salesStartLabel(): string {
  const d = new Date(SALES_START + 9 * 60 * 60 * 1000)
  return `${d.getUTCFullYear()}年${d.getUTCMonth() + 1}月${d.getUTCDate()}日`
}

export function isOnSale(now: number = Date.now()): boolean {
  return now >= SALES_START || previewOnSale()
}
