// 診断の答えを匿名で集める「通してよいもの」の一覧（FI_project #243、D-128）
// 入れるのは 20問の答え（選択肢の番号。0から数える）と結果の段階（1〜7）だけ。
// sid・ユーザー ID・メール・呼び名・参照元・utm・IP・User-Agent・時刻は、受け取らない・持たない。
// 日付は DB が日だけを付ける（受け口は決めない）。

// 質問ごとの選択肢の数（src/logic/riskDetailQuestions.ts の並びと同じ。テストで突き合わせる）
export const OPTION_COUNTS = [7, 7, 5, 4, 4, 6, 7, 6, 4, 4, 4, 4, 4, 2, 2, 4, 3, 4, 4, 4] as const
export const QUESTION_COUNT = OPTION_COUNTS.length
export const MIN_LEVEL = 1
export const MAX_LEVEL = 7

export type CleanRiskAnswers = {
  answers: number[]
  level: number
}

// 決めた項目だけを取り出す。数・範囲が合わなければ null（捨てる）。ほかの項目は無視する
export function cleanRiskAnswers(body: unknown): CleanRiskAnswers | null {
  if (typeof body !== 'object' || body === null) return null
  const b = body as Record<string, unknown>
  if (!Array.isArray(b.answers) || b.answers.length !== QUESTION_COUNT) return null
  const answers: number[] = []
  for (let i = 0; i < QUESTION_COUNT; i++) {
    const v = b.answers[i]
    if (typeof v !== 'number' || !Number.isInteger(v) || v < 0 || v >= OPTION_COUNTS[i]) return null
    answers.push(v)
  }
  const level = b.level
  if (typeof level !== 'number' || !Number.isInteger(level) || level < MIN_LEVEL || level > MAX_LEVEL) return null
  return { answers, level }
}

// 集計：質問ごと・選択肢ごとの人数。5人未満の区分は数を出さず「5人未満」と出す（答えの組み合わせの行は作らない）
export const MIN_SHOWN = 5

export function maskCount(n: number): number | '5人未満' {
  return n < MIN_SHOWN ? '5人未満' : n
}
