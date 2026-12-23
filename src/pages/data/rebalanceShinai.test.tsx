import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../components/Layout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import RebalanceShinaiPage from './RebalanceShinaiPage'
import { HOLD, YEARLY, LAST, crashAt, monthLabel } from './rebalanceShinai'
import { RIDE_Y } from '../../components/data/RideFigures'
import { BUY_LINE, BUY_TRADES, RIDE_LINES, TRIO_A, TRIO_B, TRIO_BOTTOM } from './rebalanceShinaiLines'

// FI_project #230・#233：8本目のデータのページ。見本（集客/下書き/データのページ8_見本.html）と文・数字・色が一致すること
const html = renderToStaticMarkup(
  <MemoryRouter>
    <RebalanceShinaiPage />
  </MemoryRouter>,
)

/** 揺れ＝最初の額からいちばん下がったときの下落（%） */
const drop = (T: number[]) => Math.round((Math.min(...T) / T[0] - 1) * 100)

describe('8本目の数字（計算済みの値を固定）', () => {
  it('121か月。始めは株600万円・現金400万円、最後は2026年11月', () => {
    expect(HOLD).toHaveLength(121)
    expect(YEARLY).toHaveLength(121)
    expect(HOLD[0]).toEqual([600, 400])
    expect(YEARLY[0]).toEqual([600, 400])
    expect(monthLabel(0)).toBe('2016年11月')
    expect(monthLabel(LAST)).toBe('2026年11月')
  })
  it('Aさん 3,920万円・株90%、Bさん 3,035万円・株60%', () => {
    const [a, b] = [HOLD[LAST], YEARLY[LAST]]
    expect(a[0] + a[1]).toBe(3920)
    expect(Math.round((a[0] / (a[0] + a[1])) * 100)).toBe(90)
    expect(b[0] + b[1]).toBe(3035)
    expect(Math.round((b[0] / (b[0] + b[1])) * 100)).toBe(60)
  })
  it('暴落のあと：Aさん 1,864万円（約2,060万円減・−52%）、Bさん 1,971万円（約1,060万円減・−35%）', () => {
    const [a, b] = crashAt(1).people
    expect([a.total, a.loss, a.lossPct]).toEqual(['1,864万円', 2060, 52])
    expect([b.total, b.loss, b.lossPct]).toEqual(['1,971万円', 1060, 35])
  })
  it('暴落の前（p=0.3 まで）は減らず、そこから株だけが下がる', () => {
    expect(crashAt(0).people[0].total).toBe('3,920万円')
    expect(crashAt(0.3).people[0].loss).toBe(0)
    expect(crashAt(0.3).phase).toBe('暴落')
    expect(crashAt(0.29).phase).toBe('暴落の前')
    expect(crashAt(0.6).people[0].stock).toBeLessThan(3520)
    expect(crashAt(0.6).people[0].cash).toBe(400)
  })
  it('4つの揺れ：0・−15・−34・−58%（91か月）', () => {
    for (const k of ['20', '50', '100'] as const) expect(RIDE_LINES[k]).toHaveLength(91)
    expect([0, drop(RIDE_LINES['20']), drop(RIDE_LINES['50']), drop(RIDE_LINES['100'])]).toEqual([0, -15, -34, -58])
  })
  it('3人の線：361か月、底は2009年3月（1987年6月から261か月）、Aさんは底で2,060万円・最後は7,566万円、Bさんは5,326万円', () => {
    expect(TRIO_A).toHaveLength(361)
    expect(TRIO_B).toHaveLength(361)
    expect(TRIO_A[TRIO_BOTTOM]).toBe(2060)
    expect(Math.min(...TRIO_A.slice(200, 300))).toBe(2060)
    expect(TRIO_A[360]).toBe(7566)
    expect(TRIO_B[360]).toBe(5326)
    // いちばん大きく減ったとき：Aさん −53%、Bさん −37%（1987年6月〜2017年6月、最初の高値からの下落ではなく、底の月の額と、その前の高値の比）
    expect(Math.round((TRIO_A[TRIO_BOTTOM] / Math.max(...TRIO_A.slice(0, TRIO_BOTTOM)) - 1) * 100)).toBe(-53)
    expect(Math.round((TRIO_B[TRIO_BOTTOM] / Math.max(...TRIO_B.slice(0, TRIO_BOTTOM)) - 1) * 100)).toBe(-37)
  })
  it('買う・売る：121か月、買うのは2008年6月 51万円・2009年6月 75万円・2016年6月 48万円', () => {
    expect(BUY_LINE).toHaveLength(121)
    const buys = BUY_TRADES.filter(([, a]) => a > 0).map(([i, a]) => [2007 + Math.floor(i / 12), a])
    expect(buys).toEqual([[2008, 51], [2009, 75], [2016, 48]])
    expect(BUY_TRADES.every(([i]) => i % 12 === 0)).toBe(true)
  })
})

describe('8本目のページの HTML（prerender に入るもの）', () => {
  it('h1 は1つ。見本の文・結論4つ・図の代わりの文が5つ', () => {
    expect(html.split('<h1').length - 1).toBe(1)
    expect(html).toContain('本当に必要？')
    expect(html).toContain('先に結論')
    expect(html.split('図の代わりの文：').length - 1).toBe(5)
    expect(html.split('<ol').length - 1).toBe(2)
    for (const s of ['3,920万円', '3,035万円', '1,864万円', '1,971万円', '約2,060万円', '約1,060万円', '95.4%', '431通り']) {
      expect(html).toContain(s)
    }
  })
  it('揺れ・金額：4つの揺れ、3人の2017年6月の額、買う額、10年・20年・30年後、株60%→38%', () => {
    for (const s of ['乗らない', 'ゆるやか', '中くらい', '絶叫系', '>0%<', '>−15%<', '>−34%<', '>−58%<']) expect(html).toContain(s)
    for (const s of ['7,566万円', '5,326万円', '2,060万円', '51万円', '75万円', '48万円']) expect(html).toContain(s)
    for (const s of ['1,877万円', '2,952万円', '5,369万円', '>60%<', '>38%<', '9,054万円', '3,237万円']) expect(html).toContain(s)
    expect(html).toContain('Aさん') // 3人と2人の図
    expect(html).toContain('2008年6月に51万円')
    expect(html).toContain('2009年6月に75万円')
    expect(html).toContain('2016年6月に48万円')
  })
  it('手入れは2つの表が1つ（乗り換える・診断をやり直す）。ほかの表は無い', () => {
    expect(html.split('<table').length - 1).toBe(1)
    expect(html).toContain('乗り換える')
    expect(html).toContain('診断をやり直す')
    expect(html).toContain('あなたが耐えられる揺れも、途中で変わります')
  })
  it('「退職が近い人ほど」が無い。4つの揺れの縦軸は0から（v=0 で y=112、v=1560 で y=12）', () => {
    expect(html).not.toContain('退職が近い')
    expect(RIDE_Y(0)).toBe(112)
    expect(RIDE_Y(1560)).toBe(12)
  })
  it('前の版の始めの割合ごとの棒・埋める年数・1987年の表が無い', () => {
    expect(html).not.toContain('株8割で始めた人')
    expect(html).not.toContain('約21年分')
    expect(html).not.toContain('4,392万円')
  })
  it('取り崩しの話を外し、資産形成中の話と明記', () => {
    expect(html.split('下がったところで売ることにもなる').length - 1).toBe(0)
    expect(
      html.split('働きながら増やしている間（資産形成中）の話です。退職後の取り崩しは考え方が別なので、ここでは扱いません。').length - 1,
    ).toBe(1)
  })
  it('前の版のタブ・ドル建て・倍率の表が無い', () => {
    expect(html).not.toContain('role="tablist"')
    expect(html).not.toContain('ドル建て')
    expect(html).not.toContain('倍率')
  })
  it('ただし書き：株と現金だけの場合／ポートフォリオの構成によって変わる、が本文とよくある質問の両方にある', () => {
    const faq = html.slice(html.indexOf('よくある質問'))
    const body = html.slice(0, html.indexOf('よくある質問'))
    for (const part of [body, faq]) {
      expect(part).toContain('ポートフォリオの構成によって変わ')
      expect(part).toContain('株と現金だけ')
    }
  })
  it('共通メッセージ：「波のあるジェットコースターに乗る」が1件、診断の問いは「あなたに合う揺れは、どれくらい？」', () => {
    expect(html.split('波のあるジェットコースターに乗る').length - 1).toBe(1)
    expect(html.split('あなたに合う揺れは、どれくらい？').length - 1).toBe(2)
    expect(html).not.toContain('暴落に耐えられますか')
  })
  it('よくある質問は3問、診断ボタンは2つ、リンクは株の割合・戻るまで何年', () => {
    expect(html.split('<h3 class="text-[17px] font-bold mt-[22px] mb-1">').length - 1).toBe(3)
    expect(html.split('utm_content=rebalance').length - 1).toBe(2)
    expect(html).toContain('href="/data/kabu-wariai-saiaku-geraku"')
    // FI_project #236：「次に読む」3本（株は何割・暴落でやめた・一括と積立）
    expect(html).toContain('href="/data/bouraku-yameta-tsuzuketa"')
    expect(html).toContain('href="/data/ikkatsu-tsumitate-dotchi"')
  })
  it('色：帯 #0f3fbf・黄色 #ffe08a・マーカー #ffe26b、見本の「見本です」の帯は無い', () => {
    expect(html).toContain('#0f3fbf')
    expect(html).toContain('#ffe08a')
    expect(html).toContain('#ffe26b')
    expect(html).not.toContain('見本です')
  })
  it('黄色のマーカーは1つの章（h2・h3の区切り）に1か所まで（数字・ボタンには引かない）', () => {
    const chapters = html.split(/<h[23]/)
    for (const c of chapters) expect(c.split('class="mk"').length - 1).toBeLessThanOrEqual(1)
  })
  it('図は SVG だけ：画像・canvas・外部スクリプトが無い', () => {
    expect(html).not.toContain('<img')
    expect(html).not.toContain('<canvas')
    expect(html).not.toContain('<script src') // 構造化データの JSON-LD だけが script
    expect(html.split('<svg').length - 1).toBe(6)
  })
  it('prerender では動き終わった形：3人の線は最後まで、Cさんの赤い線も最後まで、買う・売るの点は10個すべて', () => {
    const tri = html.slice(html.indexOf('1987年6月に1,000万円で始めた3人'), html.indexOf('図の代わりの文：1987年6月'))
    expect(tri).toContain(`stroke="#c81e1e"`)
    expect(tri).toContain('M179.1,180.5L244.0,180.5')
    expect(tri).toContain('opacity:1')
    expect(tri).toContain('Cさん')
    const buy = html.slice(html.indexOf('リーマンの前後で、Bさんがリバランスで買った時と売った時'))
    expect(buy.split('r="8"').length - 1).toBe(3)
    expect(buy.split('r="5"').length - 1).toBe(7)
  })
  it('320px・375px で横にはみ出しうる要素が無い：固定幅の指定が無く、折り返さない文字は短い', () => {
    // 丸の箇条書きの点（7px、絶対配置の飾り）だけは固定幅
    expect(html.replace(/w-\[7px\]/g, '')).not.toMatch(/(?:^|\s)w-\[\d+px\]/)
    expect(html).not.toMatch(/style="[^"]*(?<!max-)(?<!min-)width:\s*\d+px/)
    // SVG は viewBox で横幅いっぱい（w-full）に縮む
    for (const m of html.matchAll(/<svg [^>]*>/g)) expect(m[0]).toContain('w-full')
    expect(html).toContain('overflow-x-clip')
    // 折り返さない（whitespace-nowrap）文字の最長：帯の「本当に必要？」6字×34px、棒の合計「3,920万円」（21px）は、いずれも2列の1列（320px で約133px）に収まる
    const longestBar = '3,920万円'
    const width = [...longestBar].reduce((s, ch) => s + (/[0-9,]/.test(ch) ? 11 : 21), 0)
    expect(width).toBeLessThan(((320 - 2 * 18 - 18) / 2) * 1)
    expect(6 * 34).toBeLessThan(320 - 2 * 18)
    // 横の棒の金額（26px、「5,369万円」）は、320px の幅（本文 284px）から名前の列を引いても収まる
    const bar = [...'5,369万円'].reduce((s, ch) => s + (/[0-9,]/.test(ch) ? 14 : 26), 0)
    expect(bar).toBeLessThan(320 - 2 * 18)
  })
})
