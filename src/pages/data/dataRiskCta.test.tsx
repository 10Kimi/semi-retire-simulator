import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../components/Layout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import { DataRiskCta, RISK_CTA_QUESTION, RISK_CTA_LINE1, RISK_CTA_LINE2, RISK_CTA_NOTE } from './DataRiskCta'
import BourakuYametaTsuzuketa from './BourakuYametaTsuzuketaPage'
import HoyuuNensuuGenponware from './HoyuuNensuuGenponwarePage'
import BourakuKaifukuNannen from './BourakuKaifukuNannenPage'
import EndakaBeikokukabu from './EndakaBeikokukabuPage'
import KabuWariaiSaiakuGeraku from './KabuWariaiSaiakuGerakuPage'
import IkkatsuTsumitateDotchi from './IkkatsuTsumitateDotchiPage'
import RebalanceShinai from './RebalanceShinaiPage'
import SaikouNoTsukiNogasu from './SaikouNoTsukiNogasuPage'

// FI_project #227（#199）：データのページ8本の診断ボタンの文と、その前の「リスク許容度」の説明
const PAGES: [string, () => React.ReactElement][] = [
  ['bouraku', () => <BourakuYametaTsuzuketa />],
  ['hoyuu', () => <HoyuuNensuuGenponware />],
  ['kaifuku', () => <BourakuKaifukuNannen />],
  ['endaka', () => <EndakaBeikokukabu />],
  ['wariai', () => <KabuWariaiSaiakuGeraku />],
  ['ikkatsu', () => <IkkatsuTsumitateDotchi />],
  ['rebalance', () => <RebalanceShinai />],
  ['nogasu', () => <SaikouNoTsukiNogasu />],
]

function render(el: React.ReactElement) {
  return renderToStaticMarkup(<MemoryRouter>{el}</MemoryRouter>)
}

describe('診断ボタン（DataRiskCta）', () => {
  it('問いの文はボタンの外、ボタンの中は2行。行き先と utm はページごと', () => {
    const html = render(<DataRiskCta page="wariai" />)
    expect(html).toContain(RISK_CTA_QUESTION)
    expect(RISK_CTA_QUESTION).toBe('あなたに合う揺れは、どれくらい？')
    expect(RISK_CTA_LINE1).toBe('あなたのリスク許容度を')
    expect(RISK_CTA_LINE2).toBe('診断してみる（5分）→')
    expect(RISK_CTA_NOTE).toBe('無料・登録なし')
    const a = html.slice(html.indexOf('<a '), html.indexOf('</a>'))
    expect(a).toContain(RISK_CTA_LINE1)
    expect(a).toContain(RISK_CTA_LINE2)
    expect(a).not.toContain(RISK_CTA_QUESTION)
    expect(a.split('whitespace-nowrap').length - 1).toBe(2)
    expect(html).toContain(RISK_CTA_NOTE)
    expect(html).toContain('href="/risk?utm_source=data&amp;utm_medium=page&amp;utm_content=wariai"')
  })

  it('320px でもはみ出さない：長い方の行を 16px で並べても、ボタンの内側（320 − 本文の余白32 − ボタンの余白40）に収まる', () => {
    const inner = 320 - 16 * 2 - 20 * 2
    expect(Math.max(RISK_CTA_LINE1.length, RISK_CTA_LINE2.length) * 16).toBeLessThanOrEqual(inner)
  })
})

describe.each(PAGES)('データのページ %s', (page, make) => {
  const html = render(make())

  it('最初のボタンより前に「リスク許容度」がある', () => {
    const first = html.indexOf(RISK_CTA_QUESTION)
    expect(first).toBeGreaterThan(0)
    expect(html.slice(0, first)).toContain('リスク許容度')
  })

  it('ボタンはページの utm と同じ page で、全部同じ文', () => {
    expect(html).toContain(`utm_content=${page}`)
    const n = html.split(RISK_CTA_QUESTION).length - 1
    expect(n).toBeGreaterThanOrEqual(2)
    expect(html.split(RISK_CTA_LINE1).length - 1).toBe(n)
    expect(html.split(RISK_CTA_LINE2).length - 1).toBe(n)
    expect(html.split(RISK_CTA_NOTE).length - 1).toBe(n)
  })

  it('1つ目のボタンの前に「波のあるジェットコースターに乗る」が1件（8本目は自前の文）', () => {
    const key = '波のあるジェットコースターに乗る'
    expect(html.split(key).length - 1).toBe(page === 'rebalance' ? html.split(key).length - 1 : 1)
    if (page !== 'rebalance') expect(html.indexOf(key)).toBeLessThan(html.indexOf(RISK_CTA_QUESTION))
  })

  it('古い文が残っていない', () => {
    expect(html).not.toContain('暴落に耐えられますか')
    expect(html).not.toContain('安定・バランス・成長のどれか')
    expect(html).not.toContain('自分はどれかを5分で')
    expect(html).not.toContain('耐えられる幅')
    expect(html).not.toContain('まず、あなたのリスク許容度を5分で診断')
  })
})
