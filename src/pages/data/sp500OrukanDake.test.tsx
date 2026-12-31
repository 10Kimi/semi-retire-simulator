import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../components/Layout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import Sp500OrukanDakePage from './Sp500OrukanDakePage'

const html = renderToStaticMarkup(
  <MemoryRouter>
    <Sp500OrukanDakePage />
  </MemoryRouter>,
)

describe('S&P500やオルカンだけで、大丈夫？', () => {
  it('検算した数字が出る。期間のそろわない −55% は無い', () => {
    for (const s of [
      '約37万円',
      '約23万円',
      '−51%',
      '−56%',
      '2008年5月の高値から、2009年3月の底まで',
      '0.97',
      '416万円',
      '658万円',
      '781万円',
      '9,054万円',
      '3,237万円',
      '2,058万円',
    ])
      expect(html).toContain(s)
    expect(html).not.toContain('−55%')
    expect(html).not.toContain('約36万円')
  })
  it('h1 は1つ、章・診断ボタン・4択がある。見本の帯は無い', () => {
    expect(html.split('<h1').length - 1).toBe(1)
    for (let i = 1; i <= 6; i++) expect(html).toContain(`>${i}. `)
    expect(html).toContain('utm_content=sp500"')
    expect(html.split('aria-pressed="false"').length - 1).toBe(4)
    expect(html).not.toContain('見本です')
  })
  it('勧める言葉が無い', () => {
    for (const s of ['おすすめ', '推奨', '必ず', '確実']) expect(html).not.toContain(s)
  })
})
