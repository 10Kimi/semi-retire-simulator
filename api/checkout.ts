// POST /api/checkout → Stripe Checkout の URL を返す（FI_project #184）
import { buildCheckoutParams } from './_lib/checkout.js'
import { requireEnv, stripeClient } from './_lib/services.js'

export async function POST(request: Request): Promise<Response> {
  try {
    const origin = new URL(request.url).origin
    const session = await stripeClient().checkout.sessions.create(
      buildCheckoutParams(requireEnv('STRIPE_PRICE_ID'), origin),
    )
    if (!session.url) throw new Error('Checkout の URL がありません')
    return Response.json({ url: session.url })
  } catch (e) {
    console.error('[checkout]', e instanceof Error ? e.message : e)
    return Response.json({ error: 'checkout_failed' }, { status: 500 })
  }
}
