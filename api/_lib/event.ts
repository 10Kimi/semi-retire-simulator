// POST /api/event の中身（FI_project #242）。書き込みは差し替えられる形にして、テストできるようにする。
// 失敗してもエラーは返さない（画面には何も出さない）。IP と User-Agent は読まない・保存しない
import { cleanEvent, SID_LIMIT, type CleanEvent } from './eventSpec.js'

export type EventDeps = {
  insert: (row: CleanEvent) => Promise<void>
  counts: Map<string, number>
}

const MAX_BODY = 1024
const MAX_SIDS = 5000

export function newCounts(): Map<string, number> {
  return new Map()
}

export async function handleEvent(request: Request, deps: EventDeps): Promise<Response> {
  const ok = () => new Response(null, { status: 204 })
  try {
    const text = await request.text()
    if (text.length > MAX_BODY) return ok()
    const row = cleanEvent(JSON.parse(text))
    if (!row) return ok()

    // 同じ sid からの数に上限（受け口のインスタンスごと。メモリが膨らまないよう sid の数にも上限）
    const n = deps.counts.get(row.sid) ?? 0
    if (n >= SID_LIMIT) return ok()
    if (n === 0 && deps.counts.size >= MAX_SIDS) deps.counts.clear()
    deps.counts.set(row.sid, n + 1)

    await deps.insert(row)
  } catch (e) {
    console.error('[event]', e instanceof Error ? e.message : 'error')
  }
  return ok()
}
