import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../components/Layout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import HoyuuNensuuGenponwarePage from './HoyuuNensuuGenponwarePage'
import HoldDots, { altText } from '../../components/data/HoldDots'
import CrashWindow, { CRASH_YEARS, crashesInWindow } from '../../components/data/CrashWindow'
import { HOLD_YEARS, losersOf100 } from './holdYears'

// FI_project #232：2本目のデータのページ。見本（集客/下書き/データのページ2_見本.html）と数字・文が一致すること
const html = renderToStaticMarkup(
  <MemoryRouter>
    <HoyuuNensuuGenponwarePage />
  </MemoryRouter>,
)

describe('2本目の数字（計算済みの値を固定）', () => {
  it('一括15年は0人、積立18年は0人（15年の積立は6人、17年は1人）', () => {
    expect(losersOf100(HOLD_YEARS[14].lump.lossPct)).toBe(0)
    expect(losersOf100(HOLD_YEARS[17].dca.lossPct)).toBe(0)
    expect(losersOf100(HOLD_YEARS[14].dca.lossPct)).toBe(6)
    expect(losersOf100(HOLD_YEARS[16].dca.lossPct)).toBe(1)
  })
  it('積立30年後の真ん中は 5,317万円', () => {
    expect(HOLD_YEARS[29].dca.median).toBe(5317)
  })
  it('暴落は12回', () => {
    expect(CRASH_YEARS).toHaveLength(12)
  })
  it('15年の枠は、どこに動かしても暴落が1つ以上入る', () => {
    for (let x = 10; x <= 330 - (15 / 56) * 320; x += 1) expect(crashesInWindow(x)).toBeGreaterThan(0)
  })
})

describe('2本目のページの HTML（prerender に入るもの）', () => {
  it('動き終わった形：一括は15年で0人、積立は18年で0人', () => {
    const lump = renderToStaticMarkup(<HoldDots mode="lump" ariaLabel="a" />)
    expect(lump).toContain('15年')
    expect(lump).toContain('元本割れ 0人')
    const dca = renderToStaticMarkup(<HoldDots mode="dca" ariaLabel="b" />)
    expect(dca).toContain('18年')
    expect(dca).toContain('元本割れ 0人')
    expect(html).toContain('元本割れ 0人')
  })
  it('図の代わりの文に、1・5・10・15・18・20年の割合が入る（一括・積立とも）', () => {
    for (const mode of ['lump', 'dca'] as const) {
      const t = altText(mode)
      for (const y of [1, 5, 10, 15, 18, 20]) expect(t).toContain(`${y}年は${HOLD_YEARS[y - 1][mode].lossPct.toFixed(1)}%`)
      expect(html).toContain(t)
    }
    expect(html).toContain('15年は5.5%')
  })
  it('暴落の図：図の代わりの文と、赤い点12個', () => {
    const h = renderToStaticMarkup(<CrashWindow />)
    expect(h.split('fill="#c81e1e"').length - 1).toBe(12)
    expect(h).toContain('図の代わりの文：')
  })
  it('増える額の棒：10・20・30年後の金額と入れたお金', () => {
    for (const s of ['641万円', '1,936万円', '5,317万円', '入れたお金 360万円', '入れたお金 720万円', '入れたお金 1,080万円']) {
      expect(html).toContain(s)
    }
  })
  it('見出し・見本の文：h1 は質問、先に結論の4つ、章の見出し', () => {
    expect(html.split('<h1').length - 1).toBe(1)
    expect(html).toContain('15年持てば、')
    expect(html).toContain('本当に負けない？')
    for (const s of ['まとめて買うなら、本当だった', '積立は、18年かかった', '暴落のない15年は、1つもない', '大きく増えるのは、後半']) {
      expect(html).toContain(s)
    }
  })
  it('結論（#241）：見出しと3つ、「5つ以上」。「退職が近い人ほど」「取り崩し」は0件。ジェットコースターの1文は最初の1回だけ', () => {
    expect(html).toContain('結論：15年持てるか心配な人は、どうする？')
    for (const s of ['15年は使わないお金で、始める。', '途中で売らずにいられる揺れにする。', 'ずれたら、戻す。', '5つ以上に分ける']) {
      expect(html).toContain(s)
    }
    expect(html).not.toContain('退職が近い')
    expect(html).not.toContain('取り崩し')
    expect(html.split('波のあるジェットコースターに乗る').length - 1).toBe(1)
    expect(html).toContain('上がり下がりの大きさを、ここでは「揺れ」と呼びます')
    expect(html).not.toContain('あなたは、売らずに続けられるか')
  })
  it('見本です、の帯が無い。診断ボタンは2つ。あわせて読むのリンクは新しい見出し', () => {
    expect(html).not.toContain('見本です')
    expect(html.split('utm_content=hoyuu').length - 1).toBe(2)
    expect(html).toContain('href="/data/bouraku-kaifuku-nannen"')
    expect(html).toContain('暴落したら、戻るまで何年？')
    // FI_project #236：「次に読む」3本（戻るまで何年・一括と積立・円高）
    expect(html).toContain('href="/data/ikkatsu-tsumitate-dotchi"')
    expect(html).toContain('href="/data/endaka-beikokukabu"')
  })
  it('横にはみ出しうる要素が無い：固定幅の指定が無く、図は viewBox で幅に合わせる', () => {
    // 青い丸の箇条書きの飾り（w-[7px]、絶対配置で幅に影響しない）は除く
    expect(html.replace(/w-\[7px\] h-\[7px\]/g, '')).not.toMatch(/(?:^|\s)w-\[\d+px\]/)
    expect(html).not.toMatch(/style="[^"]*width:\s*\d+px/)
    expect(html).toContain('viewBox="0 0 340 118"')
    expect(html).toContain('w-full h-auto max-w-full')
    expect(html).toContain('overflow-x-clip')
  })
})
