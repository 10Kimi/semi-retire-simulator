/**
 * 出どころ（utm と最初の参照元）を最初に来たときだけ sessionStorage に残す（FI_project #201、D-120）。
 * 金額・個人情報は入れない（D-065）。
 */
export const ATTRIBUTION_KEY = 'fi_attribution'
export const ATTRIBUTION_FIELDS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'first_referrer',
] as const
export type AttributionField = (typeof ATTRIBUTION_FIELDS)[number]
export type Attribution = Record<AttributionField, string>

type StorageLike = Pick<Storage, 'getItem' | 'setItem'>

const MAX_LEN = 200

function clean(v: string | null | undefined): string {
  return (v ?? '').trim().slice(0, MAX_LEN)
}

function emptyAttribution(): Attribution {
  return { utm_source: '', utm_medium: '', utm_campaign: '', utm_content: '', first_referrer: '' }
}

function safeStorage(): StorageLike | null {
  try {
    return typeof sessionStorage === 'undefined' ? null : sessionStorage
  } catch {
    return null
  }
}

/** document.referrer のホスト名。自分のサイト・不正な値は空 */
export function referrerHost(referrer: string, ownHost: string): string {
  if (!referrer) return ''
  try {
    const h = new URL(referrer).hostname
    return h === ownHost ? '' : h
  } catch {
    return ''
  }
}

/** 保存済みなら何もしない（ファーストタッチ）。保存したら true */
export function captureAttribution(
  search: string,
  referrer: string,
  ownHost: string,
  storage: StorageLike | null = safeStorage(),
): boolean {
  if (!storage) return false
  try {
    if (storage.getItem(ATTRIBUTION_KEY) !== null) return false
    const p = new URLSearchParams(search)
    const value: Attribution = {
      utm_source: clean(p.get('utm_source')),
      utm_medium: clean(p.get('utm_medium')),
      utm_campaign: clean(p.get('utm_campaign')),
      utm_content: clean(p.get('utm_content')),
      first_referrer: referrerHost(referrer, ownHost),
    }
    storage.setItem(ATTRIBUTION_KEY, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function getAttribution(storage: StorageLike | null = safeStorage()): Attribution {
  const out = emptyAttribution()
  if (!storage) return out
  try {
    const raw = storage.getItem(ATTRIBUTION_KEY)
    if (!raw) return out
    const o = JSON.parse(raw) as Partial<Attribution>
    for (const k of ATTRIBUTION_FIELDS) out[k] = typeof o[k] === 'string' ? o[k]! : ''
    return out
  } catch {
    return out
  }
}
