import { describe, it, expect } from 'vitest'
import { handleEvent, newCounts } from './event.js'
import { cleanEvent, EVENT_NAMES, SID_LIMIT, type CleanEvent } from './eventSpec.js'

const SID = 'abcdef0123456789'

function req(body: unknown, raw?: string): Request {
  return new Request('https://fire.largogk.jp/api/event', {
    method: 'POST',
    body: raw ?? JSON.stringify(body),
  })
}

function setup() {
  const rows: CleanEvent[] = []
  const deps = { counts: newCounts(), insert: async (r: CleanEvent) => void rows.push(r) }
  return { rows, deps }
}

describe('cleanEvent', () => {
  it('決めた名前・ページは通る', () => {
    const r = cleanEvent({ sid: SID, name: 'page_view', page: '/data/bouraku-yameta-tsuzuketa' })
    expect(r).toMatchObject({ name: 'page_view', page: '/data/bouraku-yameta-tsuzuketa', step: null })
  })

  it('決めていない名前・ページ・sid は捨てる', () => {
    expect(cleanEvent({ sid: SID, name: 'something_else', page: '/risk' })).toBeNull()
    expect(cleanEvent({ sid: SID, name: 'page_view', page: '/ma' })).toBeNull()
    expect(cleanEvent({ sid: SID, name: 'page_view', page: '/data/../etc' })).toBeNull()
    expect(cleanEvent({ sid: 'x', name: 'page_view', page: '/risk' })).toBeNull()
    expect(cleanEvent(null)).toBeNull()
    expect(cleanEvent('str')).toBeNull()
  })

  it('決めていない項目（答え・点数・金額・メールなど）は取り出さない', () => {
    const r = cleanEvent({
      sid: SID,
      name: 'risk_result',
      page: '/risk',
      answer: 3,
      score: 55,
      level: 4,
      amount: 1000000,
      email: 'a@example.com',
      name_text: 'きみ',
      user_id: 'u1',
      ip: '1.2.3.4',
    })
    expect(r).not.toBeNull()
    expect(Object.keys(r!).sort()).toEqual(
      ['name', 'page', 'ref_host', 'sid', 'step', 'utm_content', 'utm_medium', 'utm_source'],
    )
    expect(JSON.stringify(r)).not.toMatch(/example|1000000|1\.2\.3\.4|u1|きみ/)
  })

  it('step は risk_answer の 1〜31 だけ。ほかの動きでは null', () => {
    expect(cleanEvent({ sid: SID, name: 'risk_answer', page: '/risk', step: 7 })?.step).toBe(7)
    expect(cleanEvent({ sid: SID, name: 'risk_answer', page: '/risk', step: 31 })?.step).toBe(31)
    expect(cleanEvent({ sid: SID, name: 'risk_answer', page: '/risk', step: 0 })).toBeNull()
    expect(cleanEvent({ sid: SID, name: 'risk_answer', page: '/risk', step: 32 })).toBeNull()
    expect(cleanEvent({ sid: SID, name: 'risk_answer', page: '/risk', step: 1.5 })).toBeNull()
    expect(cleanEvent({ sid: SID, name: 'risk_answer', page: '/risk' })).toBeNull()
    expect(cleanEvent({ sid: SID, name: 'risk_result', page: '/risk', step: 5 })?.step).toBeNull()
  })

  it('参照元・utm は決めた形だけ。URL やメールのような値は捨てる', () => {
    const r = cleanEvent({
      sid: SID,
      name: 'page_view',
      page: '/free',
      ref_host: 'https://x.com/path?q=1',
      utm_source: 'a@b.com',
      utm_medium: 'page',
    })
    expect(r?.ref_host).toBeNull()
    expect(r?.utm_source).toBeNull()
    expect(r?.utm_medium).toBe('page')
    expect(cleanEvent({ sid: SID, name: 'page_view', page: '/free', ref_host: 'x.com' })?.ref_host).toBe('x.com')
  })

  it('名前の一覧は migration の CHECK と同じ', async () => {
    const fs = await import('node:fs')
    const sql = fs.readFileSync(new URL('../../supabase/pending/site_events.sql', import.meta.url), 'utf8')
    for (const n of EVENT_NAMES) expect(sql).toContain(`'${n}'`)
    const listed = sql.match(/name in \(([\s\S]*?)\)\)/)![1].match(/'[a-z_0-9]+'/g)!
    expect(listed.length).toBe(EVENT_NAMES.length)
  })
})

describe('handleEvent', () => {
  it('正しい動きは1行書いて 204', async () => {
    const { rows, deps } = setup()
    const res = await handleEvent(req({ sid: SID, name: 'page_view', page: '/risk' }), deps)
    expect(res.status).toBe(204)
    expect(rows).toHaveLength(1)
  })

  it('決めていないものは書かずに 204', async () => {
    const { rows, deps } = setup()
    expect((await handleEvent(req({ sid: SID, name: 'x', page: '/risk' }), deps)).status).toBe(204)
    expect((await handleEvent(req(null, 'not json'), deps)).status).toBe(204)
    expect((await handleEvent(req(null, 'x'.repeat(5000)), deps)).status).toBe(204)
    expect(rows).toHaveLength(0)
  })

  it('同じ sid の数に上限がある', async () => {
    const { rows, deps } = setup()
    for (let i = 0; i < SID_LIMIT + 20; i++) {
      await handleEvent(req({ sid: SID, name: 'page_view', page: '/risk' }), deps)
    }
    expect(rows).toHaveLength(SID_LIMIT)
    await handleEvent(req({ sid: 'otherSid1234', name: 'page_view', page: '/risk' }), deps)
    expect(rows).toHaveLength(SID_LIMIT + 1)
  })

  it('DB への書き込みが落ちても 204（画面には何も出ない）', async () => {
    const deps = {
      counts: newCounts(),
      insert: async () => {
        throw new Error('db down')
      },
    }
    const res = await handleEvent(req({ sid: SID, name: 'page_view', page: '/risk' }), deps)
    expect(res.status).toBe(204)
  })
})
