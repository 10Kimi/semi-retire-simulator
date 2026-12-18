// Meta ピクセル（FI_project #206、goal #199）
// 金額・メールアドレス・名前は送らない（D-065）。Lead にパラメーターは付けず、
// 自動の詳細マッチングとボタン・フォームの自動取得は切る。
export const META_PIXEL_ID = '1826204598687789'

// 公開のページだけ。ログイン後のツール（/portfolio・/ma・/rb・/pf）や /apply・/reset-password は含めない
const PUBLIC_EXACT = new Set([
  '/',
  '/free',
  '/free/thanks',
  '/risk',
  '/tools',
  '/program',
  '/preorder',
  '/about',
  '/terms',
])
const PUBLIC_PREFIXES = ['/tools/', '/data/']

export function isPixelPath(pathname: string): boolean {
  const p = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  return PUBLIC_EXACT.has(p) || PUBLIC_PREFIXES.some((x) => p.startsWith(x))
}

type Fbq = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void
  queue: unknown[][]
  loaded: boolean
  version: string
  push: unknown
}

declare global {
  interface Window {
    fbq?: Fbq
    _fbq?: Fbq
  }
}

let initialized = false

function init(): void {
  if (initialized || typeof window === 'undefined') return
  initialized = true
  // Meta 標準のスニペットと同じ中身
  const fbq = function (...args: unknown[]) {
    if (fbq.callMethod) fbq.callMethod(...args)
    else fbq.queue.push(args)
  } as Fbq
  fbq.push = fbq
  fbq.loaded = true
  fbq.version = '2.0'
  fbq.queue = []
  window.fbq = fbq
  window._fbq = fbq
  const s = document.createElement('script')
  s.async = true
  s.src = 'https://connect.facebook.net/en_US/fbevents.js'
  document.head.appendChild(s)
  fbq('set', 'autoConfig', false, META_PIXEL_ID)
  fbq('init', META_PIXEL_ID)
}

export function trackPageView(pathname: string): void {
  if (!isPixelPath(pathname)) return
  init()
  window.fbq?.('track', 'PageView')
}

// 読み込み済み（＝公開のページを見た）ときだけ送る。パラメーターなし
export function trackLead(): void {
  if (!initialized) return
  window.fbq?.('track', 'Lead')
}
