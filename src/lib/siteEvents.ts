/**
 * 道のりの計測（FI_project #242）。自前の DB（site_events）に動きだけを送る。
 * 送るのは 名前・ページ・sid・（診断のN問目の番号）・参照元のホスト名・utm だけ。
 * 診断の答え・点数・段階、PF の金額・割合、メール・名前は、どの項目にも入れない（D-065 の考え方）。
 * 失敗しても画面には何も出さない。Vercel の track() は別に残してある（Pro に上げたら見られる）。
 */
import { getAttribution } from './attribution'
import {
  MAX_STEP,
  ONCE_EVENTS,
  STEP_EVENTS,
  normalizePage,
  type EventName,
} from '../../api/_lib/eventSpec'
import { cleanRiskAnswers } from '../../api/_lib/riskAnswersSpec'

export const EVENT_URL = '/api/event'
export const SID_KEY = 'fi_sid'
export const NOTRACK_KEY = 'fi_notrack'
// 本番のホストだけ送る（Preview・ローカルでは送らない）
export const TRACK_HOST = 'fire.largogk.jp'

type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>

function safe(get: () => Storage | undefined): StorageLike | null {
  try {
    return get() ?? null
  } catch {
    return null
  }
}

function randomSid(): string {
  const bytes = new Uint8Array(12)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')
}

/** タブごとの乱数。sessionStorage に置く（日をまたいで人を追わない）。使えなければ null */
export function getSid(storage: StorageLike | null = safe(() => sessionStorage)): string | null {
  if (!storage) return null
  try {
    let sid = storage.getItem(SID_KEY)
    if (!sid || !/^[A-Za-z0-9_-]{8,40}$/.test(sid)) {
      sid = randomSid()
      storage.setItem(SID_KEY, sid)
    }
    return sid
  } catch {
    return null
  }
}

/** ?notrack=1 でこの端末を外す（localStorage に印）、?notrack=0 で戻す。外してあれば true */
export function applyNotrackParam(
  search: string,
  storage: StorageLike | null = safe(() => localStorage),
): boolean {
  if (!storage) return false
  try {
    const v = new URLSearchParams(search).get('notrack')
    if (v === '1') storage.setItem(NOTRACK_KEY, '1')
    else if (v === '0') storage.removeItem(NOTRACK_KEY)
    return storage.getItem(NOTRACK_KEY) === '1'
  } catch {
    return false
  }
}

export type TrackEnv = {
  host: string
  search: string
  webdriver: boolean
  dev: boolean
}

export function currentEnv(): TrackEnv {
  return {
    host: window.location.hostname,
    search: window.location.search,
    // prerender（puppeteer）は webdriver が true になる。ホストも localhost なので二重に送らない
    webdriver: typeof navigator !== 'undefined' && navigator.webdriver === true,
    dev: import.meta.env.DEV,
  }
}

/** 送ってよい環境か。開発・Preview・prerender・webdriver・?notrack の端末では送らない */
export function shouldSend(env: TrackEnv, notrack: boolean): boolean {
  if (env.dev || env.webdriver || notrack) return false
  return env.host === TRACK_HOST
}

const sent = new Set<string>()

/** テスト用 */
export function resetSent(): void {
  sent.clear()
}

/** 同じページを開き直したら、そのページの「1回だけ」の記録を数え直す */
export function resetPageOnce(page: string): void {
  for (const k of Array.from(sent)) if (k.startsWith(`${page}|`)) sent.delete(k)
}

type Sender = (url: string, body: string) => void

function defaultSender(url: string, body: string): void {
  try {
    const blob = new Blob([body], { type: 'application/json' })
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      if (navigator.sendBeacon(url, blob)) return
    }
    void fetch(url, { method: 'POST', body, keepalive: true, headers: { 'Content-Type': 'application/json' } }).catch(
      () => {},
    )
  } catch {
    // 画面には何も出さない
  }
}

export type TrackDeps = {
  env?: TrackEnv
  notrack?: boolean
  sid?: string | null
  pathname?: string
  sender?: Sender
}

/** 動きを1つ送る。送ったら true。step は診断のN問目（1〜31。2人で答える人は31問）だけ */
export function trackEvent(name: EventName, opts: { step?: number } = {}, deps: TrackDeps = {}): boolean {
  try {
    if (typeof window === 'undefined') return false
    const env = deps.env ?? currentEnv()
    const notrack = deps.notrack ?? applyNotrackParam(env.search)
    if (!shouldSend(env, notrack)) return false
    const page = normalizePage(deps.pathname ?? window.location.pathname)
    if (!page) return false
    const sid = deps.sid === undefined ? getSid() : deps.sid
    if (!sid) return false

    let step: number | undefined
    if (STEP_EVENTS.includes(name)) {
      if (!Number.isInteger(opts.step) || (opts.step as number) < 1 || (opts.step as number) > MAX_STEP) return false
      step = opts.step
    }
    const key = `${page}|${name}|${step ?? ''}`
    if ((ONCE_EVENTS.includes(name) || STEP_EVENTS.includes(name)) && sent.has(key)) return false
    sent.add(key)

    const a = getAttribution()
    const payload = {
      sid,
      name,
      page,
      ...(step !== undefined ? { step } : {}),
      ref_host: a.first_referrer || undefined,
      utm_source: a.utm_source || undefined,
      utm_medium: a.utm_medium || undefined,
      utm_content: a.utm_content || undefined,
    }
    ;(deps.sender ?? defaultSender)(EVENT_URL, JSON.stringify(payload))
    return true
  } catch {
    return false
  }
}

export const RISK_ANSWERS_URL = '/api/risk-answers'

/**
 * 診断の答えを匿名で送る（FI_project #243、D-128）。結果が出たとき1回だけ。
 * 送るのは 答えの選択肢の番号（20個）と結果の段階（1〜7）だけ。sid・参照元・utm・メール・名前は付けない。
 * 本番のホスト以外・?notrack の端末・prerender では送らない（trackEvent と同じ）。失敗しても画面には何も出さない。
 */
export function sendRiskAnswers(
  selectedIndexes: number[],
  level: number,
  deps: Pick<TrackDeps, 'env' | 'notrack' | 'pathname' | 'sender'> = {},
): boolean {
  try {
    if (typeof window === 'undefined') return false
    const env = deps.env ?? currentEnv()
    const notrack = deps.notrack ?? applyNotrackParam(env.search)
    if (!shouldSend(env, notrack)) return false
    const page = normalizePage(deps.pathname ?? window.location.pathname)
    if (page !== '/risk') return false
    if (!cleanRiskAnswers({ answers: selectedIndexes, level })) return false
    const key = `${page}|risk_answers_anon|`
    if (sent.has(key)) return false
    sent.add(key)
    ;(deps.sender ?? defaultSender)(RISK_ANSWERS_URL, JSON.stringify({ answers: selectedIndexes, level }))
    return true
  } catch {
    return false
  }
}

/** 記事を読んだ割合（0〜100）。25・50・75・100 のうち届いたもののイベント名を返す */
export function readMarks(percent: number): EventName[] {
  const out: EventName[] = []
  if (percent >= 25) out.push('read_25')
  if (percent >= 50) out.push('read_50')
  if (percent >= 75) out.push('read_75')
  if (percent >= 99) out.push('read_100')
  return out
}

export function scrollPercent(scrollTop: number, viewport: number, total: number): number {
  if (total <= 0) return 0
  return Math.min(100, Math.max(0, ((scrollTop + viewport) / total) * 100))
}
