// 本物の Stripe・Supabase・MailerLite につなぐ部分（FI_project #184）。鍵は環境変数だけ
import Stripe from 'stripe'
import { createClient } from '@supabase/supabase-js'
import { deriveCode, type PurchaseDeps } from './purchase.js'

export function requireEnv(name: string): string {
  const v = process.env[name]
  if (!v) throw new Error(`環境変数 ${name} がありません`)
  return v
}

export function stripeClient(): Stripe {
  return new Stripe(requireEnv('STRIPE_SECRET_KEY'))
}

const MAILERLITE_URL = 'https://connect.mailerlite.com/api/subscribers'

export function realPurchaseDeps(): PurchaseDeps {
  const stripe = stripeClient()
  const webhookSecret = requireEnv('STRIPE_WEBHOOK_SECRET')
  const couponId = requireEnv('STRIPE_REFERRAL_COUPON_ID')
  const supabase = createClient(
    process.env.SUPABASE_URL ?? requireEnv('VITE_SUPABASE_URL'),
    requireEnv('SUPABASE_SERVICE_ROLE_KEY'),
    { auth: { persistSession: false, autoRefreshToken: false } },
  )
  const mailerliteKey = requireEnv('MAILERLITE_API_KEY')
  const groups = requireEnv('MAILERLITE_GROUP_IDS')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)

  return {
    constructEvent: (raw, sig) => stripe.webhooks.constructEventAsync(raw, sig, webhookSecret),

    codeFor: (sessionId, purpose) => deriveCode(webhookSecret, sessionId, purpose),

    async insertInviteCode(code) {
      const { error } = await supabase.from('invite_codes').insert({ code, is_used: false })
      if (!error) return 'inserted'
      if (error.code === '23505') return 'exists' // UNIQUE（同じセッションの2回目）
      throw new Error(`invite_codes: ${error.message}`)
    },

    async ensureReferralCode(code, meta) {
      const found = await stripe.promotionCodes.list({ code, limit: 1 })
      if (found.data.length > 0) return
      await stripe.promotionCodes.create(
        {
          promotion: { type: 'coupon', coupon: couponId },
          code,
          metadata: { referrer_email: meta.email, referrer_checkout_session: meta.sessionId },
        },
        { idempotencyKey: `referral-${meta.sessionId}` },
      )
    },

    async upsertSubscriber({ email, inviteCode, referralCode }) {
      // POST /api/subscribers は、同じメールがあれば更新になる（MailerLite の仕様）
      const res = await fetch(MAILERLITE_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${mailerliteKey}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          email,
          fields: { invite_code: inviteCode, referral_code: referralCode },
          groups,
        }),
      })
      if (!res.ok) throw new Error(`MailerLite ${res.status}: ${(await res.text()).slice(0, 200)}`)
    },

    log: (m) => console.error(m),
  }
}
