// POST /api/risk-answers → 診断の答えを匿名で risk_answers_anon に1行書く（FI_project #243）
import { createClient } from '@supabase/supabase-js'
import { handleRiskAnswers, newGate } from './_lib/riskAnswers.js'
import { requireEnv } from './_lib/services.js'

const gate = newGate()

export async function POST(request: Request): Promise<Response> {
  return handleRiskAnswers(request, {
    gate,
    async insert(row) {
      const supabase = createClient(
        process.env.SUPABASE_URL ?? requireEnv('VITE_SUPABASE_URL'),
        requireEnv('SUPABASE_SERVICE_ROLE_KEY'),
        { auth: { persistSession: false, autoRefreshToken: false } },
      )
      const { error } = await supabase.from('risk_answers_anon').insert({ answers: row.answers, level: row.level })
      if (error) throw new Error(`risk_answers_anon: ${error.code ?? 'error'}`)
    },
  })
}
