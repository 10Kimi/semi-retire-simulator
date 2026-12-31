import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
  applyNotrackParam,
  getSid,
  NOTRACK_KEY,
  readMarks,
  resetPageOnce,
  resetSent,
  scrollPercent,
  shouldSend,
  trackEvent,
  TRACK_HOST,
  type TrackEnv,
} from './siteEvents'

const PROD: TrackEnv = { host: TRACK_HOST, search: '', webdriver: false, dev: false }

function memStore() {
  const m = new Map<string, string>()
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  }
}

function run(name: Parameters<typeof trackEvent>[0], opts: { step?: number } = {}, pathname = '/risk') {
  const calls: string[] = []
  const ok = trackEvent(name, opts, {
    env: PROD,
    notrack: false,
    sid: 'abcdef0123456789',
    pathname,
    sender: (_u, body) => void calls.push(body),
  })
  return { ok, calls }
}

// jsdom は入れていないので、必要な globals だけ差し替える
beforeEach(() => {
  resetSent()
  vi.stubGlobal('window', { location: { pathname: '/risk', hostname: TRACK_HOST, search: '' } })
  vi.stubGlobal('sessionStorage', memStore())
})

describe('shouldSend', () => {
  it('本番のホストだけ送る', () => {
    expect(shouldSend(PROD, false)).toBe(true)
    expect(shouldSend({ ...PROD, host: 'localhost' }, false)).toBe(false)
    expect(shouldSend({ ...PROD, host: 'x-git-staging.vercel.app' }, false)).toBe(false)
  })
  it('開発・webdriver（prerender）・notrack では送らない', () => {
    expect(shouldSend({ ...PROD, dev: true }, false)).toBe(false)
    expect(shouldSend({ ...PROD, webdriver: true }, false)).toBe(false)
    expect(shouldSend(PROD, true)).toBe(false)
  })
})

describe('notrack', () => {
  it('?notrack=1 で印が付き、以後は ?notrack なしでも外れたまま。?notrack=0 で戻る', () => {
    const s = memStore()
    expect(applyNotrackParam('', s)).toBe(false)
    expect(applyNotrackParam('?notrack=1', s)).toBe(true)
    expect(s.getItem(NOTRACK_KEY)).toBe('1')
    expect(applyNotrackParam('', s)).toBe(true)
    expect(applyNotrackParam('?notrack=0', s)).toBe(false)
    expect(applyNotrackParam('', s)).toBe(false)
  })
  it('notrack の端末では trackEvent が送らない', () => {
    const calls: string[] = []
    const ok = trackEvent('page_view', {}, {
      env: PROD,
      notrack: true,
      sid: 'abcdef0123456789',
      pathname: '/risk',
      sender: (_u, b) => void calls.push(b),
    })
    expect(ok).toBe(false)
    expect(calls).toHaveLength(0)
  })
  it('開発・webdriver の環境では trackEvent が送らない', () => {
    for (const env of [{ ...PROD, dev: true }, { ...PROD, webdriver: true }]) {
      const calls: string[] = []
      trackEvent('page_view', {}, {
        env,
        notrack: false,
        sid: 'abcdef0123456789',
        pathname: '/risk',
        sender: (_u, b) => void calls.push(b),
      })
      expect(calls).toHaveLength(0)
    }
  })
})

describe('getSid', () => {
  it('タブの中では同じ値。sessionStorage に置く', () => {
    const a = getSid()
    expect(a).toMatch(/^[A-Za-z0-9_-]{8,40}$/)
    expect(getSid()).toBe(a)
    expect(sessionStorage.getItem('fi_sid')).toBe(a)
  })
  it('使えないときは null', () => {
    expect(getSid(null)).toBeNull()
  })
})

describe('trackEvent', () => {
  it('送る中身は決めた項目だけ', () => {
    const { ok, calls } = run('risk_result')
    expect(ok).toBe(true)
    const body = JSON.parse(calls[0])
    expect(Object.keys(body).sort()).toEqual(['name', 'page', 'sid'])
  })

  it('決めていないページでは送らない', () => {
    expect(run('page_view', {}, '/ma').ok).toBe(false)
    expect(run('page_view', {}, '/portfolio').calls).toHaveLength(0)
  })

  it('同じ動きは1回だけ（ページを開き直すと数え直す）', () => {
    expect(run('read_25', {}, '/data/abc').ok).toBe(true)
    expect(run('read_25', {}, '/data/abc').ok).toBe(false)
    resetPageOnce('/data/abc')
    expect(run('read_25', {}, '/data/abc').ok).toBe(true)
  })

  it('診断はN問目ごとに1回。番号だけ送り、範囲外は送らない', () => {
    const a = run('risk_answer', { step: 1 })
    expect(JSON.parse(a.calls[0]).step).toBe(1)
    expect(run('risk_answer', { step: 1 }).ok).toBe(false)
    expect(run('risk_answer', { step: 2 }).ok).toBe(true)
    expect(run('risk_answer', { step: 20 }).ok).toBe(true)
    expect(run('risk_answer', { step: 31 }).ok).toBe(true)
    expect(run('risk_answer', { step: 32 }).ok).toBe(false)
    expect(run('risk_answer').ok).toBe(false)
  })

  it('step を持てない動きには step を付けない', () => {
    const { calls } = run('pf_result', { step: 3 }, '/pf')
    expect(JSON.parse(calls[0]).step).toBeUndefined()
  })

  it('出どころ（ホスト名と utm）だけを付ける', () => {
    sessionStorage.setItem(
      'fi_attribution',
      JSON.stringify({
        utm_source: 'data',
        utm_medium: 'page',
        utm_campaign: 'c',
        utm_content: 'x',
        first_referrer: 'x.com',
      }),
    )
    const body = JSON.parse(run('page_view').calls[0])
    expect(body).toMatchObject({ ref_host: 'x.com', utm_source: 'data', utm_medium: 'page', utm_content: 'x' })
    expect(body.utm_campaign).toBeUndefined()
  })

  it('送信が例外でも画面は動く（false を返すだけ）', () => {
    const ok = trackEvent('page_view', {}, {
      env: PROD,
      notrack: false,
      sid: 'abcdef0123456789',
      pathname: '/risk',
      sender: () => {
        throw new Error('network')
      },
    })
    expect(ok).toBe(false)
  })
})

describe('読み進め', () => {
  it('25・50・75・100% の印', () => {
    expect(readMarks(10)).toEqual([])
    expect(readMarks(30)).toEqual(['read_25'])
    expect(readMarks(80)).toEqual(['read_25', 'read_50', 'read_75'])
    expect(readMarks(100)).toEqual(['read_25', 'read_50', 'read_75', 'read_100'])
  })
  it('スクロールの割合', () => {
    expect(scrollPercent(0, 800, 4000)).toBe(20)
    expect(scrollPercent(3200, 800, 4000)).toBe(100)
    expect(scrollPercent(0, 800, 0)).toBe(0)
  })
})
