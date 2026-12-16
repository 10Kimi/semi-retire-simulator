import { describe, it, expect } from 'vitest'
import { captureAttribution, getAttribution, referrerHost, ATTRIBUTION_KEY } from './attribution'

function mem() {
  const m = new Map<string, string>()
  return {
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => void m.set(k, v),
  }
}
const OWN = 'fire.largogk.jp'

describe('captureAttribution', () => {
  it('最初のページの utm と参照元を保存する', () => {
    const s = mem()
    expect(
      captureAttribution('?utm_source=cctest&utm_medium=cpc&utm_campaign=a&utm_content=b', 'https://note.com/x', OWN, s),
    ).toBe(true)
    expect(getAttribution(s)).toEqual({
      utm_source: 'cctest',
      utm_medium: 'cpc',
      utm_campaign: 'a',
      utm_content: 'b',
      first_referrer: 'note.com',
    })
  })
  it('保存済みなら上書きしない', () => {
    const s = mem()
    captureAttribution('?utm_source=first', '', OWN, s)
    expect(captureAttribution('?utm_source=second', 'https://x.com/', OWN, s)).toBe(false)
    expect(getAttribution(s).utm_source).toBe('first')
  })
  it('utm が無くても最初の訪問として保存し、あとの utm では書き換わらない', () => {
    const s = mem()
    captureAttribution('', '', OWN, s)
    expect(s.getItem(ATTRIBUTION_KEY)).not.toBeNull()
    captureAttribution('?utm_source=late', '', OWN, s)
    expect(getAttribution(s).utm_source).toBe('')
  })
  it('referrer が自分のサイトなら空', () => {
    expect(referrerHost('https://fire.largogk.jp/tools/risk', OWN)).toBe('')
    expect(referrerHost('', OWN)).toBe('')
    expect(referrerHost('garbage', OWN)).toBe('')
    expect(referrerHost('https://www.google.com/', OWN)).toBe('www.google.com')
  })
  it('保存が使えなくても落ちない', () => {
    expect(captureAttribution('?utm_source=a', '', OWN, null)).toBe(false)
    expect(getAttribution(null).utm_source).toBe('')
  })
})
