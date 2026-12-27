import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../components/Layout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import SaikenTowaPage from './SaikenTowaPage'
import { bondPrice } from '../../components/data/BondFigures'

const html = renderToStaticMarkup(
  <MemoryRouter>
    <SaikenTowaPage />
  </MemoryRouter>,
)

describe('債券って、そもそも何？', () => {
  it('債券の値段の例は計算と合う', () => {
    expect([1, 2, 3, 4].map((r) => Math.round(bondPrice(r, 10)))).toEqual([109, 100, 91, 84])
    expect([1, 10, 30].map((n) => Math.round(bondPrice(3, n)))).toEqual([99, 91, 80])
    for (const s of ['約109円', '約99円', '約91円', '約84円', '約80円']) expect(html).toContain(s)
  })
  it('h1 は1つ、章・診断ボタン・3択がある', () => {
    expect(html.split('<h1').length - 1).toBe(1)
    for (let i = 1; i <= 8; i++) expect(html).toContain(`>${i}. `)
    expect(html).toContain('utm_content=saiken')
    expect(html).toContain('今いくらで売れるでしょう？')
  })
  it('ファンド名・勧める言葉が無い', () => {
    for (const s of ['eMAXIS', 'ニッセイ', 'たわら', 'iFree', 'SBI', 'おすすめ', '推奨']) expect(html).not.toContain(s)
  })
})
