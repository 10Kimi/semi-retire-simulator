// 買った人の受け取りの処理（FI_project #184）。外とのやりとり（Stripe・Supabase・MailerLite）は
// deps で受け取り、ここは順番と判定だけを持つ（テストで差し替えるため）。
import { createHmac } from 'node:crypto'
import type Stripe from 'stripe'

// この Stripe のアカウントで、このプログラムの支払いだと見分ける印（Checkout を作るときに付ける）
export const PRODUCT_TAG = 'wealth-program'

// 招待コードと同じ文字（scripts/generate-invite-code.ts。見間違えやすい I・L・O・0・1 を除く）
const CODE_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

export type CodePurpose = 'invite' | 'referral'

/**
 * Checkout のセッションごとに、毎回同じコードを作る（鍵つきのハッシュ）。
 * 同じイベントが2回届いても同じコードになるので、invite_codes の UNIQUE で1つに収まる。
 */
export function deriveCode(secret: string, sessionId: string, purpose: CodePurpose): string {
  const digest = createHmac('sha256', secret).update(`${purpose}:${sessionId}`).digest()
  return Array.from(digest.subarray(0, 8))
    .map((b) => CODE_CHARS[b % CODE_CHARS.length])
    .join('')
}

export interface PurchaseDeps {
  /** 署名を確かめてイベントにする。署名が違えば例外 */
  constructEvent(rawBody: string, signature: string): Promise<Stripe.Event>
  /** 招待コードを1つ入れる。同じコードがもうあれば 'exists' */
  insertInviteCode(code: string): Promise<'inserted' | 'exists'>
  /** 紹介コード（Stripe のプロモーションコード）を、無ければ作る */
  ensureReferralCode(code: string, meta: { sessionId: string; email: string }): Promise<void>
  /** MailerLite に登録（あれば更新）し、2つのコードをフィールドに入れる */
  upsertSubscriber(input: { email: string; inviteCode: string; referralCode: string }): Promise<void>
  /** deriveCode に鍵を渡したもの */
  codeFor(sessionId: string, purpose: CodePurpose): string
  log?: (message: string) => void
}

export interface WebhookResult {
  status: number
  body: string
}

const HANDLED_EVENTS = new Set(['checkout.session.completed', 'checkout.session.async_payment_succeeded'])

export async function handleStripeWebhook(
  rawBody: string,
  signature: string | null,
  deps: PurchaseDeps,
): Promise<WebhookResult> {
  const log = deps.log ?? (() => {})
  if (!signature) return { status: 400, body: 'missing signature' }

  let event: Stripe.Event
  try {
    event = await deps.constructEvent(rawBody, signature)
  } catch {
    return { status: 400, body: 'invalid signature' }
  }

  if (!HANDLED_EVENTS.has(event.type)) return { status: 200, body: 'ignored: event type' }

  const session = event.data.object as Stripe.Checkout.Session
  if (session.metadata?.product !== PRODUCT_TAG) return { status: 200, body: 'ignored: other product' }
  // コンビニ払いなどは completed の時点では未払い。async_payment_succeeded で処理する
  if (session.payment_status !== 'paid') return { status: 200, body: 'ignored: not paid yet' }

  const email = session.customer_details?.email ?? session.customer_email ?? null
  if (!email) {
    log(`[stripe-webhook] メールアドレスが無いセッション: ${session.id}`)
    return { status: 200, body: 'ignored: no email' }
  }

  const inviteCode = deps.codeFor(session.id, 'invite')
  const referralCode = deps.codeFor(session.id, 'referral')

  // どれかが失敗したら 500 を返し、Stripe に送り直してもらう。どの段も2回目は同じ結果になる
  try {
    const inserted = await deps.insertInviteCode(inviteCode)
    await deps.ensureReferralCode(referralCode, { sessionId: session.id, email })
    await deps.upsertSubscriber({ email, inviteCode, referralCode })
    return { status: 200, body: inserted === 'inserted' ? 'ok' : 'ok: already had invite code' }
  } catch (e) {
    log(`[stripe-webhook] 処理に失敗 ${session.id}: ${e instanceof Error ? e.message : String(e)}`)
    return { status: 500, body: 'processing failed' }
  }
}
