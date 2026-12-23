import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import hubSrc from './ToolsHubPage.tsx?raw'
import FreePaidCompare, { COMPARE_ROWS } from './FreePaidCompare'
import { ASSET_CLASSES } from '../../lib/rb/types'
import { RISK_TIER_DEFS } from '../../logic/riskTiers'
import { DETAIL_TOTAL_QUESTIONS } from '../../logic/riskDetailQuestions'

// FI_project #236：「無料と有料のちがい」の表は、今のコードと合っていること

const html = renderToStaticMarkup(<FreePaidCompare />)

describe('無料と有料のちがいの表', () => {
  it('id="hikaku" で、/tools のツールのカードの下に置かれている', () => {
    expect(html).toContain('id="hikaku"')
    expect(html).toContain('無料と有料のちがい')
    expect(hubSrc).toContain('<FreePaidCompare />')
    expect(hubSrc.indexOf('<FreePaidCompare />')).toBeGreaterThan(hubSrc.indexOf('{operationPremiumTools.map(renderCard)}'))
  })

  it('6つの項目が見本の順で並ぶ', () => {
    expect(COMPARE_ROWS.map((r) => r.title)).toEqual([
      'リスク診断',
      'PF診断（今の持ち方の診断）',
      '配分を作る',
      'シミュレーション',
      '毎月の積立',
      'リバランス',
    ])
    let at = 0
    for (const r of COMPARE_ROWS) {
      const i = html.indexOf(r.title, at)
      expect(i).toBeGreaterThanOrEqual(at)
      at = i
    }
  })

  it('中身が今のコードと合っている：3段階・20問・13資産・1000通り', () => {
    expect(RISK_TIER_DEFS).toHaveLength(3)
    expect(DETAIL_TOTAL_QUESTIONS).toBe(20)
    expect(ASSET_CLASSES).toHaveLength(13)
    expect(html).toContain('<b>3段階</b>')
    expect(html).toContain('<b>7段階</b>')
    expect(html).toContain('質問の数は同じ20問です')
    expect(html).toContain('<b>13種類の資産</b>')
    expect(html).toContain('<b>1000通りの未来</b>')
    expect(html).toContain('配分の例')
    expect(html).toContain('動く金額の目安')
  })

  it('なし の項目は3つ（配分を作る・毎月の積立・リバランス）', () => {
    expect(html.split('>なし<').length - 1).toBe(3)
  })

  it('横にはみ出さない：固定幅が無く、2列は minmax(0,…)', () => {
    expect(html).not.toMatch(/(?:^|\s)w-\[\d+px\]/)
    expect(html).toContain('grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]')
  })

  it('法的な線：結果の約束・売り買いの勧め・架空の数字を含まない', () => {
    for (const w of ['必ず', '絶対', 'おすすめ', '儲か', '買うべき', '売るべき']) expect(html).not.toContain(w)
  })
})
