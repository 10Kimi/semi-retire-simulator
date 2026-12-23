// POST /api/risk-answers の中身（FI_project #243）。書き込みは差し替えられる形にして、テストできるようにする。
// 失敗してもエラーは返さない（画面には何も出さない）。IP・User-Agent・ヘッダーは読まない。ログに答えを出さない
import { cleanRiskAnswers, type CleanRiskAnswers } from './riskAnswersSpec.js'

export type RiskAnswersDeps = {
  insert: (row: CleanRiskAnswers) => Promise<void>
  /** 受け口のインスタンスごとの、1分あたりの受け付け数（荒らし対策。人は特定しない） */
  gate: { windowStart: number; count: number }
  now?: () => number
}

const MAX_BODY = 512
const PER_MINUTE = 120

export function newGate(): RiskAnswersDeps['gate'] {
  return { windowStart: 0, count: 0 }
}

export async function handleRiskAnswers(request: Request, deps: RiskAnswersDeps): Promise<Response> {
  const ok = () => new Response(null, { status: 204 })
  try {
    const text = await request.text()
    if (text.length > MAX_BODY) return ok()
    const row = cleanRiskAnswers(JSON.parse(text))
    if (!row) return ok()

    const now = (deps.now ?? Date.now)()
    if (now - deps.gate.windowStart >= 60_000) {
      deps.gate.windowStart = now
      deps.gate.count = 0
    }
    if (deps.gate.count >= PER_MINUTE) return ok()
    deps.gate.count += 1

    // 決めた2項目だけを書く（受け取った本文の残りは使わない）
    await deps.insert({ answers: row.answers, level: row.level })
  } catch (e) {
    // 答えは出さない。エラーの種類だけ
    console.error('[risk-answers]', e instanceof Error ? e.name : 'error')
  }
  return ok()
}
