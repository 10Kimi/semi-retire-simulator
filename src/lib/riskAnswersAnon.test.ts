import { describe, it, expect, beforeEach, vi } from 'vitest'
import { RISK_DETAIL_QUESTIONS } from '../logic/riskDetailQuestions'
import { cleanRiskAnswers, maskCount, OPTION_COUNTS } from '../../api/_lib/riskAnswersSpec'
import { handleRiskAnswers, newGate } from '../../api/_lib/riskAnswers'
import { cleanEvent, isEventName } from '../../api/_lib/eventSpec'
import { resetSent, sendRiskAnswers, trackEvent, TRACK_HOST, type TrackEnv } from './siteEvents'

const PROD: TrackEnv = { host: TRACK_HOST, search: '', webdriver: false, dev: false }
const zeros = () => new Array(20).fill(0)

beforeEach(() => {
  resetSent()
  vi.stubGlobal('window', { location: { pathname: '/risk', hostname: TRACK_HOST, search: '' } })
})

describe('質問と選択肢の数が合っている', () => {
  it('OPTION_COUNTS は質問ファイルの並び・選択肢の数と同じ', () => {
    expect(RISK_DETAIL_QUESTIONS.map((q) => q.options.length)).toEqual([...OPTION_COUNTS])
  })
  it('C8 は9択（共働き・子供あり、FI_project #249）。8は通り、9は通らない', () => {
    expect(OPTION_COUNTS[7]).toBe(9)
    const a = zeros()
    a[7] = 8
    expect(cleanRiskAnswers({ answers: a, level: 3 })).not.toBeNull()
    a[7] = 9
    expect(cleanRiskAnswers({ answers: a, level: 3 })).toBeNull()
  })
  it('2人で答える人も、送る答えは採用した20問分だけ（31個は通さない）', () => {
    expect(cleanRiskAnswers({ answers: new Array(31).fill(0), level: 3 })).toBeNull()
  })
})

describe('cleanRiskAnswers（受け口が通すもの）', () => {
  it('正しい20個と段階は通る', () => {
    expect(cleanRiskAnswers({ answers: zeros(), level: 3 })).toEqual({ answers: zeros(), level: 3 })
  })
  it('決めた項目以外（sid・メール・参照元など）は捨てる', () => {
    const out = cleanRiskAnswers({
      answers: zeros(),
      level: 4,
      sid: 'abcdef0123456789',
      user_id: 'u1',
      email: 'a@example.com',
      ref_host: 'x.com',
      utm_source: 'x',
      created_at: '2026-12-23T00:00:00Z',
    })
    expect(out).toEqual({ answers: zeros(), level: 4 })
    expect(Object.keys(out!).sort()).toEqual(['answers', 'level'])
  })
  it('範囲外の選択肢は捨てる（行ごと）', () => {
    const a = zeros()
    a[13] = 2 // T9 は2択（0か1）
    expect(cleanRiskAnswers({ answers: a, level: 3 })).toBeNull()
    const b = zeros()
    b[0] = -1
    expect(cleanRiskAnswers({ answers: b, level: 3 })).toBeNull()
    const c = zeros()
    c[0] = 7
    expect(cleanRiskAnswers({ answers: c, level: 3 })).toBeNull()
    const d = zeros()
    d[1] = 1.5
    expect(cleanRiskAnswers({ answers: d, level: 3 })).toBeNull()
  })
  it('個数が違う・文字・段階が範囲外は捨てる', () => {
    expect(cleanRiskAnswers({ answers: zeros().slice(1), level: 3 })).toBeNull()
    expect(cleanRiskAnswers({ answers: [...zeros(), 0], level: 3 })).toBeNull()
    expect(cleanRiskAnswers({ answers: zeros().map(String), level: 3 })).toBeNull()
    expect(cleanRiskAnswers({ answers: zeros(), level: 0 })).toBeNull()
    expect(cleanRiskAnswers({ answers: zeros(), level: 8 })).toBeNull()
    expect(cleanRiskAnswers({ answers: zeros() })).toBeNull()
    expect(cleanRiskAnswers(null)).toBeNull()
    expect(cleanRiskAnswers('x')).toBeNull()
  })
  it('最後の選択肢（上限ちょうど）は通る', () => {
    expect(cleanRiskAnswers({ answers: OPTION_COUNTS.map((n) => n - 1), level: 7 })).not.toBeNull()
  })
})

describe('handleRiskAnswers（受け口）', () => {
  function req(body: unknown) {
    return new Request('https://fire.largogk.jp/api/risk-answers', {
      method: 'POST',
      body: typeof body === 'string' ? body : JSON.stringify(body),
      headers: { 'x-forwarded-for': '203.0.113.9', 'user-agent': 'test-agent', cookie: 'sid=abc' },
    })
  }
  it('書く行は answers と level だけ（IP・UA・cookie・sid は使わない）', async () => {
    const rows: unknown[] = []
    const res = await handleRiskAnswers(req({ answers: zeros(), level: 2, sid: 'abcdef0123456789', email: 'a@b.c' }), {
      gate: newGate(),
      insert: async (r) => void rows.push(r),
    })
    expect(res.status).toBe(204)
    expect(rows).toEqual([{ answers: zeros(), level: 2 }])
    expect(JSON.stringify(rows)).not.toMatch(/sid|email|203\.0\.113|test-agent|abc/)
  })
  it('範囲外・壊れた本文・大きすぎる本文は何も書かず 204', async () => {
    const rows: unknown[] = []
    const deps = { gate: newGate(), insert: async (r: unknown) => void rows.push(r) }
    const bad = zeros()
    bad[13] = 5
    for (const b of [{ answers: bad, level: 2 }, 'not json', 'x'.repeat(1000), { level: 2 }]) {
      const res = await handleRiskAnswers(req(b), deps as never)
      expect(res.status).toBe(204)
    }
    expect(rows).toEqual([])
  })
  it('書き込みに失敗しても 204 を返し、ログに答えを出さない', async () => {
    const logs: unknown[][] = []
    const spy = vi.spyOn(console, 'error').mockImplementation((...a) => void logs.push(a))
    const res = await handleRiskAnswers(req({ answers: zeros(), level: 2 }), {
      gate: newGate(),
      insert: async () => {
        throw new Error('boom answers=0,0,0')
      },
    })
    spy.mockRestore()
    expect(res.status).toBe(204)
    expect(JSON.stringify(logs)).not.toContain('0,0,0')
    expect(JSON.stringify(logs)).not.toContain('boom')
  })
  it('1分あたりの上限を超えたら書かない', async () => {
    let n = 0
    const deps = { gate: newGate(), insert: async () => void n++, now: () => 1_000_000 }
    for (let i = 0; i < 130; i++) await handleRiskAnswers(req({ answers: zeros(), level: 1 }), deps)
    expect(n).toBe(120)
  })
})

describe('sendRiskAnswers（画面側）', () => {
  function run(over: Partial<Parameters<typeof sendRiskAnswers>[2]> = {}, answers = zeros(), level = 3) {
    const calls: { url: string; body: string }[] = []
    const ok = sendRiskAnswers(answers, level, {
      env: PROD,
      notrack: false,
      pathname: '/risk',
      sender: (url, body) => void calls.push({ url, body }),
      ...over,
    })
    return { ok, calls }
  }
  it('送る本文は answers と level だけ。sid・参照元・utm は付かない。1回だけ', () => {
    const { ok, calls } = run()
    expect(ok).toBe(true)
    expect(calls[0].url).toBe('/api/risk-answers')
    expect(Object.keys(JSON.parse(calls[0].body)).sort()).toEqual(['answers', 'level'])
    expect(run().ok).toBe(false) // 同じ表示の中では2回目は送らない
  })
  it('本番以外・notrack・webdriver・/risk 以外では送らない', () => {
    expect(run({ env: { ...PROD, host: 'localhost' } }).ok).toBe(false)
    resetSent()
    expect(run({ notrack: true }).ok).toBe(false)
    expect(run({ env: { ...PROD, webdriver: true } }).ok).toBe(false)
    expect(run({ pathname: '/pf' }).ok).toBe(false)
  })
  it('範囲外の答えは送らない', () => {
    const bad = zeros()
    bad[13] = 9
    expect(run({}, bad).ok).toBe(false)
  })
})

describe('登録の手前の動き（#243）', () => {
  const sid = 'abcdef0123456789'
  it('新しい動きの名前を受け口が通す。step は付けられない', () => {
    for (const name of [
      'risk_result_bottom',
      'signup_cta_click',
      'signup_dismissed',
      'signup_name_typed',
      'signup_email_typed',
    ]) {
      expect(isEventName(name)).toBe(true)
      expect(cleanEvent({ sid, name, page: '/free', step: 3 })?.step).toBeNull()
    }
  })
  it('/free/thanks のページを通す', () => {
    expect(cleanEvent({ sid, name: 'page_view', page: '/free/thanks' })?.page).toBe('/free/thanks')
  })
  it('欄に入れた文字は、本文に混ぜても通らない', () => {
    const row = cleanEvent({ sid, name: 'signup_name_typed', page: '/free', value: 'kimi', name_text: 'kimi', email: 'a@b.c' })
    expect(JSON.stringify(row)).not.toMatch(/kimi|a@b\.c/)
  })
  it('trackEvent は名前・ページ・sid などだけを送り、欄の文字は付かない', () => {
    const calls: string[] = []
    trackEvent('signup_email_typed', {}, { env: PROD, notrack: false, sid, pathname: '/free', sender: (_u, b) => void calls.push(b) })
    expect(calls).toHaveLength(1)
    expect(Object.keys(JSON.parse(calls[0])).filter((k) => !['ref_host', 'utm_source', 'utm_medium', 'utm_content'].includes(k)).sort()).toEqual([
      'name',
      'page',
      'sid',
    ])
  })
})

describe('集計の見せ方', () => {
  it('5人未満は「5人未満」と出す', () => {
    expect(maskCount(0)).toBe('5人未満')
    expect(maskCount(4)).toBe('5人未満')
    expect(maskCount(5)).toBe(5)
  })
})
