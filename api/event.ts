// POST /api/event → 道のりの計測を自前の DB（site_events）に1行書く（FI_project #242）
import { createClient } from '@supabase/supabase-js'
import { handleEvent, newCounts } from './_lib/event.js'
import { requireEnv } from './_lib/services.js'

const counts = newCounts()

export async function POST(request: Request): Promise<Response> {
  return handleEvent(request, {
    counts,
    async insert(row) {
      const supabase = createClient(
        process.env.SUPABASE_URL ?? requireEnv('VITE_SUPABASE_URL'),
        requireEnv('SUPABASE_SERVICE_ROLE_KEY'),
        { auth: { persistSession: false, autoRefreshToken: false } },
      )
      const { error } = await supabase.from('site_events').insert(row)
      if (error) throw new Error(`site_events: ${error.code ?? 'error'}`)
    },
  })
}
