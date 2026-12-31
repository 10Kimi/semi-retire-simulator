// 自前の道のり計測の「記録してよいもの」の一覧（FI_project #242、D-065 の考え方）
// 画面側（src/lib/siteEvents.ts）と受け口（api/event.ts）が同じ一覧を使う。
// 数えるのは人数と動きだけ。答えの中身・診断の段階・金額・メール・名前・IP は持たない。

export const EVENT_NAMES = [
  'page_view',
  'read_25',
  'read_50',
  'read_75',
  'read_100',
  'article_to_risk', // 記事の診断ボタン
  'article_next_read', // 「次に読む」
  'risk_answer', // step=1〜31（N問目に答えた。答えの中身は送らない）
  'risk_result', // 結果が出た（段階は送らない）
  'risk_result_bottom', // 結果を下まで見た（#243）
  'pf_start', // 入力を始めた
  'pf_result', // 結果が出た（金額・割合は送らない）
  'signup_popup_shown', // 登録の案内（ポップアップ）が出た
  'signup_cta_click', // 結果の下の「無料で受け取る」を押した（登録に進んだ、#243）
  'signup_form_open',
  'signup_dismissed', // 案内・フォームを閉じた（#243）
  'signup_name_typed', // 呼び名の欄に入力した（入力したことだけ。中身は送らない、#243）
  'signup_email_typed', // メールの欄に入力した（同）
  'signup_submitted',
  'program_apply_click',
  'apply_checkout_click',
] as const
export type EventName = (typeof EVENT_NAMES)[number]

// ページは、この一覧に合うものだけを受ける。記事は /data/ の下の英数字とハイフンだけ
// /free/thanks は、登録フォームを送ったあとに開くページ（#243）
export const FIXED_PAGES = ['/data', '/free', '/free/thanks', '/program', '/risk', '/pf', '/apply'] as const
const DATA_ARTICLE = /^\/data\/[a-z0-9-]{1,60}$/

// 2人で答える人（FI_project #249 の C）は31問。1人で答える人は20問まで
export const MAX_STEP = 31
export const MAX_LEN = { sid: 40, host: 100, utm: 100 } as const
// 同じ sid から受ける上限（受け口のインスタンスごと）
export const SID_LIMIT = 200

// ステップを持てるのは risk_answer だけ（ほかは null）
export const STEP_EVENTS: readonly EventName[] = ['risk_answer']
// 1回の表示で1回だけ送る動き（画面側）。step 付きの risk_answer は step ごとに1回
export const ONCE_EVENTS: readonly EventName[] = [
  'article_to_risk',
  'article_next_read',
  'program_apply_click',
  'apply_checkout_click',
  'read_25',
  'read_50',
  'read_75',
  'read_100',
  'risk_result',
  'risk_result_bottom',
  'pf_start',
  'pf_result',
  'signup_popup_shown',
  'signup_cta_click',
  'signup_form_open',
  'signup_dismissed',
  'signup_name_typed',
  'signup_email_typed',
]

export function isEventName(v: unknown): v is EventName {
  return typeof v === 'string' && (EVENT_NAMES as readonly string[]).includes(v)
}

export function normalizePage(v: unknown): string | null {
  if (typeof v !== 'string') return null
  const p = v.length > 1 ? v.replace(/\/+$/, '') : v
  if ((FIXED_PAGES as readonly string[]).includes(p)) return p
  return DATA_ARTICLE.test(p) ? p : null
}

export type CleanEvent = {
  sid: string
  name: EventName
  page: string
  step: number | null
  ref_host: string | null
  utm_source: string | null
  utm_medium: string | null
  utm_content: string | null
}

const SID_RE = /^[A-Za-z0-9_-]{8,40}$/
const HOST_RE = /^[a-z0-9.-]{1,100}$/i
const UTM_RE = /^[A-Za-z0-9._~ -]{1,100}$/

function optText(v: unknown, re: RegExp): string | null {
  return typeof v === 'string' && re.test(v) ? v : null
}

// 決めた項目だけを取り出す。名前・ページ・sid が合わなければ null（捨てる）。ほかの項目は無視する
export function cleanEvent(body: unknown): CleanEvent | null {
  if (typeof body !== 'object' || body === null) return null
  const b = body as Record<string, unknown>
  if (typeof b.sid !== 'string' || !SID_RE.test(b.sid)) return null
  if (!isEventName(b.name)) return null
  const page = normalizePage(b.page)
  if (!page) return null
  let step: number | null = null
  if (STEP_EVENTS.includes(b.name)) {
    if (typeof b.step !== 'number' || !Number.isInteger(b.step) || b.step < 1 || b.step > MAX_STEP) return null
    step = b.step
  }
  return {
    sid: b.sid,
    name: b.name,
    page,
    step,
    ref_host: optText(b.ref_host, HOST_RE),
    utm_source: optText(b.utm_source, UTM_RE),
    utm_medium: optText(b.utm_medium, UTM_RE),
    utm_content: optText(b.utm_content, UTM_RE),
  }
}
