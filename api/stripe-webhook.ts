// POST /api/stripe-webhook ← Stripe（FI_project #184）。署名を確かめるため、本文は加工せずに読む
import { handleStripeWebhook } from './_lib/purchase.js'
import { realPurchaseDeps } from './_lib/services.js'

export async function POST(request: Request): Promise<Response> {
  const raw = await request.text()
  let deps
  try {
    deps = realPurchaseDeps()
  } catch (e) {
    console.error('[stripe-webhook]', e instanceof Error ? e.message : e)
    return new Response('server not configured', { status: 500 })
  }
  const result = await handleStripeWebhook(raw, request.headers.get('stripe-signature'), deps)
  return new Response(result.body, { status: result.status })
}
