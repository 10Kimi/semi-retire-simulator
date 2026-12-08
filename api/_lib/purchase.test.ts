import { describe, expect, it } from 'vitest'
import Stripe from 'stripe'
import { deriveCode, handleStripeWebhook, PRODUCT_TAG, type PurchaseDeps } from './purchase'
import { buildCheckoutParams } from './checkout'

const SECRET = 'whsec_test_dummy'
const stripe = new Stripe('sk_test_dummy')

function sessionEvent(overrides: Record<string, unknown> = {}, type = 'checkout.session.completed') {
  return JSON.stringify({
    id: 'evt_1',
    object: 'event',
    type,
    data: {
      object: {
        id: 'cs_test_1',
        object: 'checkout.session',
        payment_status: 'paid',
        metadata: { product: PRODUCT_TAG },
        customer_details: { email: 'buyer@example.com' },
        ...overrides,
      },
    },
  })
}

function sign(payload: string, secret = SECRET) {
  return stripe.webhooks.generateTestHeaderString({ payload, secret })
}

// Supabase・Stripe のプロモーションコード・MailerLite を差し替えたもの
function fakeDeps() {
  const inviteCodes = new Set<string>()
  const referralCodes = new Map<string, { sessionId: string; email: string }>()
  const subscribers: { email: string; inviteCode: string; referralCode: string }[] = []
  const deps: PurchaseDeps = {
    constructEvent: (raw, sig) => stripe.webhooks.constructEventAsync(raw, sig, SECRET),
    codeFor: (sessionId, purpose) => deriveCode(SECRET, sessionId, purpose),
    async insertInviteCode(code) {
      if (inviteCodes.has(code)) return 'exists'
      inviteCodes.add(code)
      return 'inserted'
    },
    async ensureReferralCode(code, meta) {
      if (!referralCodes.has(code)) referralCodes.set(code, meta)
    },
    async upsertSubscriber(input) {
      subscribers.push(input)
    },
  }
  return { deps, inviteCodes, referralCodes, subscribers }
}

describe('handleStripeWebhook', () => {
  it('署名が違えば 400 で、何も作らない', async () => {
    const f = fakeDeps()
    const payload = sessionEvent()
    const res = await handleStripeWebhook(payload, sign(payload, 'whsec_other'), f.deps)
    expect(res.status).toBe(400)
    expect(f.inviteCodes.size).toBe(0)
    expect(f.subscribers).toHaveLength(0)
  })

  it('署名が無ければ 400', async () => {
    const f = fakeDeps()
    const res = await handleStripeWebhook(sessionEvent(), null, f.deps)
    expect(res.status).toBe(400)
  })

  it('支払いが済めば、招待コードと紹介コードが1つずつでき、MailerLite に1回登録する', async () => {
    const f = fakeDeps()
    const payload = sessionEvent()
    const res = await handleStripeWebhook(payload, sign(payload), f.deps)
    expect(res.status).toBe(200)
    expect(f.inviteCodes.size).toBe(1)
    expect(f.referralCodes.size).toBe(1)
    expect(f.subscribers).toHaveLength(1)
    const [invite] = [...f.inviteCodes]
    const [referral] = [...f.referralCodes.keys()]
    expect(f.subscribers[0]).toEqual({ email: 'buyer@example.com', inviteCode: invite, referralCode: referral })
    expect(f.referralCodes.get(referral)).toEqual({ sessionId: 'cs_test_1', email: 'buyer@example.com' })
    expect(invite).not.toBe(referral)
    expect(invite).toMatch(/^[A-HJKMNP-Z2-9]{8}$/)
  })

  it('同じイベントが2回届いても、招待コードは1つ', async () => {
    const f = fakeDeps()
    const payload = sessionEvent()
    await handleStripeWebhook(payload, sign(payload), f.deps)
    const res = await handleStripeWebhook(payload, sign(payload), f.deps)
    expect(res.status).toBe(200)
    expect(f.inviteCodes.size).toBe(1)
    expect(f.referralCodes.size).toBe(1)
    // 2回目の登録は同じコードで上書きになるだけ（MailerLite は同じメールなら更新）
    expect(new Set(f.subscribers.map((s) => s.inviteCode)).size).toBe(1)
  })

  it('別の商品・未払い・ほかのイベントは何もせず 200', async () => {
    for (const payload of [
      sessionEvent({ metadata: { product: 'something-else' } }),
      sessionEvent({ payment_status: 'unpaid' }),
      sessionEvent({}, 'payment_intent.succeeded'),
    ]) {
      const f = fakeDeps()
      const res = await handleStripeWebhook(payload, sign(payload), f.deps)
      expect(res.status).toBe(200)
      expect(f.inviteCodes.size).toBe(0)
      expect(f.subscribers).toHaveLength(0)
    }
  })

  it('コンビニ払いなどは async_payment_succeeded で処理する', async () => {
    const f = fakeDeps()
    const payload = sessionEvent({}, 'checkout.session.async_payment_succeeded')
    const res = await handleStripeWebhook(payload, sign(payload), f.deps)
    expect(res.status).toBe(200)
    expect(f.inviteCodes.size).toBe(1)
  })

  it('途中で失敗したら 500（Stripe が送り直す）。送り直しで最後まで進み、コードは増えない', async () => {
    const f = fakeDeps()
    let fail = true
    const deps: PurchaseDeps = {
      ...f.deps,
      async upsertSubscriber(input) {
        if (fail) throw new Error('MailerLite down')
        f.subscribers.push(input)
      },
    }
    const payload = sessionEvent()
    expect((await handleStripeWebhook(payload, sign(payload), deps)).status).toBe(500)
    fail = false
    expect((await handleStripeWebhook(payload, sign(payload), deps)).status).toBe(200)
    expect(f.inviteCodes.size).toBe(1)
    expect(f.subscribers).toHaveLength(1)
  })
})

describe('deriveCode', () => {
  it('同じセッションなら同じコード、セッションか用途が違えば別のコード', () => {
    expect(deriveCode(SECRET, 'cs_a', 'invite')).toBe(deriveCode(SECRET, 'cs_a', 'invite'))
    expect(deriveCode(SECRET, 'cs_a', 'invite')).not.toBe(deriveCode(SECRET, 'cs_b', 'invite'))
    expect(deriveCode(SECRET, 'cs_a', 'invite')).not.toBe(deriveCode(SECRET, 'cs_a', 'referral'))
  })
})

describe('buildCheckoutParams', () => {
  it('プロモーションコードの入力・規約の同意・商品の印・戻り先を付ける', () => {
    const p = buildCheckoutParams('price_123', 'https://fire.largogk.jp')
    expect(p.mode).toBe('payment')
    expect(p.line_items).toEqual([{ price: 'price_123', quantity: 1 }])
    expect(p.allow_promotion_codes).toBe(true)
    expect(p.consent_collection).toEqual({ terms_of_service: 'required' })
    expect(p.metadata).toEqual({ product: PRODUCT_TAG })
    expect(p.success_url).toBe('https://fire.largogk.jp/apply/thanks?session_id={CHECKOUT_SESSION_ID}')
    expect(p.cancel_url).toBe('https://fire.largogk.jp/apply')
  })
})
