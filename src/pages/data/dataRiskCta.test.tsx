import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../components/Layout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import { DataRiskCta, RISK_CTA_LINE1, RISK_CTA_LINE2, RISK_CTA_NOTE } from './DataRiskCta'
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
  it('文は2行と「無料・登録なし」。行き先と utm はページごと', () => {
    const html = render(<DataRiskCta page="wariai" />)
    expect(html).toContain(RISK_CTA_LINE1)
    expect(html).toContain(RISK_CTA_LINE2)
    expect(html).toContain(RISK_CTA_NOTE)
    expect(RISK_CTA_LINE1).toBe('あなたの配分は、暴落に耐えられますか？')
    expect(RISK_CTA_LINE2).toBe('まず、あなたのリスク許容度を5分で診断 →')
    expect(html).toContain('href="/risk?utm_source=data&amp;utm_medium=page&amp;utm_content=wariai"')
  })

  it('375px で3行以内：各行が全角20字以内（本文の幅 343px − 横の余白 40px ≒ 303px、1行は16px で18字）', () => {
    // ボタンは px-5（20px×2）。1行目は text-sm(14px)、2行目は text-base(16px)。
    // 303px ÷ 16px ≒ 18字。2行目は 22字なので折り返して2行、1行目は19字で14px なら 21字に入る。
    // 合計は最大 1 + 2 = 3行。
    const inner = 375 - 16 * 2 - 20 * 2
    expect(RISK_CTA_LINE1.length * 14).toBeLessThanOrEqual(inner)
    expect(Math.ceil((RISK_CTA_LINE2.length * 16) / inner)).toBeLessThanOrEqual(2)
  })
})

describe.each(PAGES)('データのページ %s', (page, make) => {
  const html = render(make())

  it('最初のボタンより前に「リスク許容度」がある', () => {
    const first = html.indexOf(RISK_CTA_LINE1)
    expect(first).toBeGreaterThan(0)
    expect(html.slice(0, first)).toContain('リスク許容度')
  })

  it('ボタンはページの utm と同じ page で、全部同じ文', () => {
    expect(html).toContain(`utm_content=${page}`)
    const n = html.split(RISK_CTA_LINE1).length - 1
    expect(n).toBeGreaterThanOrEqual(2)
    expect(html.split(RISK_CTA_LINE2).length - 1).toBe(n)
    expect(html.split(RISK_CTA_NOTE).length - 1).toBe(n)
  })

  it('古い文が残っていない', () => {
    expect(html).not.toContain('安定・バランス・成長のどれか')
    expect(html).not.toContain('自分はどれかを5分で')
    expect(html).not.toContain('耐えられる幅')
  })
})
