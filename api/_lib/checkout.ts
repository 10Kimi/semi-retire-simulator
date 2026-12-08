// Checkout のセッションの中身（FI_project #184、D-104・D-089・D-113）
import type Stripe from 'stripe'
import { PRODUCT_TAG } from './purchase.js'

export function buildCheckoutParams(priceId: string, origin: string): Stripe.Checkout.SessionCreateParams {
  return {
    mode: 'payment',
    line_items: [{ price: priceId, quantity: 1 }],
    // 紹介コード（プロモーションコード、5,000円引き）を Checkout で入れられるようにする
    allow_promotion_codes: true,
    // 規約の同意は Stripe に記録してもらう（D-104）。Stripe の設定に利用規約の URL が要る
    consent_collection: { terms_of_service: 'required' },
    locale: 'ja',
    metadata: { product: PRODUCT_TAG },
    payment_intent_data: { metadata: { product: PRODUCT_TAG } },
    success_url: `${origin}/apply/thanks?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${origin}/apply`,
  }
}
