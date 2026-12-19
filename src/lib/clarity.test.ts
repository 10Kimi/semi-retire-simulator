import { beforeEach, describe, expect, it, vi } from 'vitest'
import { isClarityPath, loadClarity, shouldReloadToStopClarity, isClarityLoaded, CLARITY_PROJECT_ID } from './clarity'

const appended: { src: string }[] = []

beforeEach(() => {
  appended.length = 0
  vi.stubGlobal('window', {})
  vi.stubGlobal('document', {
    createElement: () => ({ src: '', async: false }),
    head: { appendChild: (el: { src: string }) => appended.push(el) },
  })
})

describe('clarity', () => {
  it('対象は /free と /program だけ（末尾の / は許す）', () => {
    for (const p of ['/free', '/free/', '/program', '/program/']) expect(isClarityPath(p)).toBe(true)
    for (const p of ['/', '/risk', '/pf', '/portfolio', '/ma', '/rb', '/apply', '/preorder', '/free/thanks'])
      expect(isClarityPath(p)).toBe(false)
  })

  it('ID が入っている', () => {
    expect(CLARITY_PROJECT_ID).toMatch(/^[a-z0-9]+$/)
  })

  it('ID が空なら何も読み込まない', () => {
    expect(loadClarity('/free', '')).toBe(false)
    expect(isClarityLoaded()).toBe(false)
    expect(appended.length).toBe(0)
  })

  it('対象外のページでは ID があっても読み込まない', () => {
    expect(loadClarity('/risk', 'abc123')).toBe(false)
    expect(appended.length).toBe(0)
  })

  it('対象外へ移ったら止める（読み直す）。未読み込み・対象内なら止めない', () => {
    expect(shouldReloadToStopClarity('/risk', true)).toBe(true)
    expect(shouldReloadToStopClarity('/free/thanks', true)).toBe(true)
    expect(shouldReloadToStopClarity('/program', true)).toBe(false)
    expect(shouldReloadToStopClarity('/risk', false)).toBe(false)
  })

  it('ID があり対象のページなら script を1回だけ入れ、対象外へ移ると止める', () => {
    expect(loadClarity('/free', 'abc123')).toBe(true)
    expect(loadClarity('/program', 'abc123')).toBe(true)
    expect(appended.length).toBe(1)
    expect(typeof window.clarity).toBe('function')
    expect(appended[0].src).toBe('https://www.clarity.ms/tag/abc123')
    expect(shouldReloadToStopClarity('/risk')).toBe(true)
  })
})
