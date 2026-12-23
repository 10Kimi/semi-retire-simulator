import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import type { User } from '@supabase/supabase-js'

// FI_project #236：メニューの行き先（ログイン前・無料・有料・読み込み中）、タブ、サイト名のリンク、ログイン・ログアウト・パスワード変更

const state = {
  user: null as User | null,
  premium: { isPremium: false, loading: false },
}
const signOut = vi.fn()

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({ user: state.user, signOut }),
}))
vi.mock('../hooks/useIsPremium', () => ({
  useIsPremium: () => ({ ...state.premium, refresh: () => {} }),
}))
vi.mock('./UserStatusBar', () => ({ default: () => <span data-x="status" /> }))
vi.mock('./PasswordChangeModal', () => ({ default: () => <span /> }))

import Layout from './Layout'
import MobileMenuPanel from './MobileMenuPanel'
import PaidTabs from './PaidTabs'
import { PAID_TABS, brandTarget, paidToolsTarget, showPaidTabs } from '../lib/nav'

const USER = { id: 'u1', email: 'a@example.com', user_metadata: {} } as unknown as User

function layoutAt(path: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <Layout>
        <p>本文</p>
      </Layout>
    </MemoryRouter>,
  )
}
function panel(user: User | null, paidTarget: string | null) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <MobileMenuPanel user={user} paidTarget={paidTarget} onClose={() => {}} onPasswordChange={() => {}} onSignOut={() => {}} />
    </MemoryRouter>,
  )
}

beforeEach(() => {
  state.user = null
  state.premium = { isPremium: false, loading: false }
})

describe('有料版のツールの行き先（4つの場合）', () => {
  it('ログイン前・無料は /tools#hikaku、有料は /risk、読み込み中は決めない', () => {
    // ログイン前と無料は、どちらも isPremium=false
    expect(paidToolsTarget({ isPremium: false, loading: false })).toBe('/tools#hikaku')
    expect(paidToolsTarget({ isPremium: true, loading: false })).toBe('/risk')
    expect(paidToolsTarget({ isPremium: false, loading: true })).toBeNull()
    // 読み込み中は、有料の値が入っていても決めない
    expect(paidToolsTarget({ isPremium: true, loading: true })).toBeNull()
  })

  it('スマホのメニュー：行き先がそのまま出る。読み込み中はリンクにならず /tools#hikaku も出ない', () => {
    expect(panel(null, '/tools#hikaku')).toContain('href="/tools#hikaku"')
    const paid = panel(USER, '/risk')
    expect(paid).toContain('有料版のツールを開く')
    expect(paid).not.toContain('/tools#hikaku')
    const loading = panel(USER, null)
    expect(loading).toContain('有料版のツールを開く')
    expect(loading).not.toContain('/tools#hikaku')
    expect(loading).toContain('aria-disabled="true"')
  })

  it('PC の上のメニュー（Layout）も同じ：無料／ログイン前', () => {
    const html = layoutAt('/tools')
    expect(html).toContain('href="/tools#hikaku"')
  })
  it('PC の上のメニュー（Layout）：有料は /risk、読み込み中は /tools#hikaku を出さない', () => {
    state.user = USER
    state.premium = { isPremium: true, loading: false }
    const paid = layoutAt('/tools')
    expect(paid).not.toContain('/tools#hikaku')
    expect(paid).toMatch(/<a[^>]*href="\/risk"[^>]*>有料版のツール<\/a>/)
    state.premium = { isPremium: false, loading: true }
    const loading = layoutAt('/tools')
    expect(loading).not.toContain('/tools#hikaku')
    expect(loading).toContain('aria-disabled="true"')
  })
})

describe('PC の上のメニューとスマホのメニューの中身', () => {
  it('PC：6つが1行で、この順', () => {
    const html = layoutAt('/')
    const nav = html.slice(html.indexOf('aria-label="メインメニュー"'))
    const order = ['長期運用に役立つ記事', 'ツールの解説', 'リスク診断', 'PF診断', 'シミュレーション', '有料版のツール']
    let at = 0
    for (const label of order) {
      const i = nav.indexOf(label, at)
      expect(i).toBeGreaterThanOrEqual(at)
      at = i
    }
    expect(nav).toContain('href="/data"')
  })

  it('スマホ：記事／プログラム（ツールの解説・無料版3つ）／有料版1行', () => {
    const html = panel(null, '/tools#hikaku')
    const order = ['長期運用に役立つ記事', 'お金の仕組み化プログラム', 'ツールの解説', '無料版', 'リスク診断', 'PF診断', 'シミュレーション', '有料版', '有料版のツールを開く', 'ログイン']
    let at = 0
    for (const label of order) {
      const i = html.indexOf(label, at)
      expect(i, label).toBeGreaterThanOrEqual(at)
      at = i
    }
    // 旧メニューの有料ツール個別の行は無い
    expect(html).not.toContain('月次アドバイザー')
    expect(html).not.toContain('ポートフォリオ')
  })
})

describe('ログイン・ログアウト・パスワード変更', () => {
  it('ログイン前はログインのボタン、ログイン中は今のメール・パスワード変更・ログアウト', () => {
    const out = panel(null, '/tools#hikaku')
    expect(out).toContain('ログイン')
    expect(out).not.toContain('ログアウト')
    const inn = panel(USER, '/risk')
    expect(inn).toContain('a@example.com')
    expect(inn).toContain('パスワード変更')
    expect(inn).toContain('ログアウト')
  })
})

describe('サイト名のリンク', () => {
  it('ログイン前は /program、ログイン中は /', () => {
    expect(brandTarget(false)).toBe('/program')
    expect(brandTarget(true)).toBe('/')
    expect(layoutAt('/data')).toMatch(/<a[^>]*href="\/program"[^>]*>お金の仕組み化プログラム<\/a>/)
    state.user = USER
    expect(layoutAt('/data')).toMatch(/<a[^>]*href="\/"[^>]*>お金の仕組み化プログラム<\/a>/)
  })
})

describe('有料版のタブ', () => {
  it('有料の人が5つの画面のどれかを開いているときだけ、5つ出る', () => {
    state.user = USER
    state.premium = { isPremium: true, loading: false }
    for (const t of PAID_TABS) {
      const html = layoutAt(t.to)
      const nav = html.slice(html.indexOf('aria-label="有料版のツール"'))
      expect(html).toContain('aria-label="有料版のツール"')
      for (const x of PAID_TABS) expect(nav).toContain(`href="${x.to}"`)
      expect(nav.split('aria-current="page"').length - 1).toBe(1)
      expect(nav).toMatch(new RegExp(`aria-current="page"[^>]*>${t.label}<|href="${t.to}"[^>]*aria-current="page"`))
    }
  })

  it('有料でも、5つ以外の画面（/tools・/data）には出ない', () => {
    state.user = USER
    state.premium = { isPremium: true, loading: false }
    expect(layoutAt('/tools')).not.toContain('aria-label="有料版のツール"')
    expect(layoutAt('/data')).not.toContain('aria-label="有料版のツール"')
  })

  it('無料・ログイン前・読み込み中には出ない', () => {
    for (const p of PAID_TABS) {
      state.premium = { isPremium: false, loading: false }
      expect(layoutAt(p.to)).not.toContain('aria-label="有料版のツール"')
      state.premium = { isPremium: true, loading: true }
      expect(layoutAt(p.to)).not.toContain('aria-label="有料版のツール"')
    }
    expect(showPaidTabs({ isPremium: false, loading: false }, '/risk')).toBe(false)
    expect(showPaidTabs({ isPremium: true, loading: false }, '/risk')).toBe(true)
  })

  it('タブは nav＋リンクだけ。横に動くのは nav の中だけで、固定幅は無い', () => {
    const html = renderToStaticMarkup(
      <MemoryRouter>
        <PaidTabs pathname="/ma" />
      </MemoryRouter>,
    )
    expect(html.startsWith('<nav')).toBe(true)
    expect(html).toContain('overflow-x-auto')
    expect(html).toContain('max-w-full')
    expect(html).not.toMatch(/(?:^|\s)w-\[\d+px\]/)
    expect(html).not.toMatch(/style="[^"]*width:\s*\d+px/)
    expect(html).not.toContain('role="tab"')
  })
})

describe('320px・375px で横にはみ出しうる要素が無い（コードで確かめる）', () => {
  it('スマホのメニューは固定幅を持たない。折り返せない長い行は補足の small だけ（shrink-0）', () => {
    const html = panel(USER, '/risk')
    expect(html).not.toMatch(/(?:^|\s)w-\[\d+px\]/)
    expect(html).not.toMatch(/style="[^"]*width:\s*\d+px/)
    expect(html).not.toMatch(/whitespace-nowrap/)
  })
})
