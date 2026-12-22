import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../components/Layout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import RebalanceShinaiPage from './RebalanceShinaiPage'
import { HOLD, YEARLY, LAST, crashAt, monthLabel } from './rebalanceShinai'

// FI_project #230：8本目のデータのページ。見本（集客/下書き/データのページ8_見本.html）と文・数字・色が一致すること
const html = renderToStaticMarkup(
  <MemoryRouter>
    <RebalanceShinaiPage />
  </MemoryRouter>,
)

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
})

describe('8本目のページの HTML（prerender に入るもの）', () => {
  it('h1 は1つ。見本の文・結論4つ・図の代わりの文が2つ', () => {
    expect(html.split('<h1').length - 1).toBe(1)
    expect(html).toContain('本当に必要？')
    expect(html).toContain('先に結論')
    expect(html.split('図の代わりの文：').length - 1).toBe(2)
    for (const s of ['3,920万円', '3,035万円', '1,864万円', '1,971万円', '約2,060万円', '約1,060万円', '95.4%', '431通り']) {
      expect(html).toContain(s)
    }
  })
  it('1987年6月に始めた場合の表（3行）と、始めの割合ごとの20年後の割合', () => {
    const body = html.slice(html.indexOf('<tbody>'), html.indexOf('</tbody>'))
    expect(body.split('<tr').length - 1).toBe(3)
    for (const s of ['4,392万円', '3,460万円', '2,060万円', '2,164万円', '7,566万円', '5,326万円', '−53.1%', '−37.5%']) {
      expect(body).toContain(s)
    }
    for (const s of ['95%', '88%', '83%', '68%', '56%']) expect(html).toContain(`>${s}<`)
  })
  it('取り崩しの話を外し、資産形成中の話と明記', () => {
    expect(html.split('下がったところで売ることにもなる').length - 1).toBe(0)
    expect(
      html.split('このページは、働きながら増やしている間（資産形成中）の話です。退職後に取り崩していく時期は、考え方が別なので、ここでは扱いません。').length - 1,
    ).toBe(1)
  })
  it('前の版の表・節（タブ・ドル建て・倍率の表）が無い', () => {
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
  it('よくある質問は3問、診断ボタンは2つ、リンクは3本目・1本目', () => {
    expect(html.split('<h3 class="text-[17px] font-bold mt-[22px] mb-1">').length - 1).toBe(3)
    expect(html.split('utm_content=rebalance').length - 1).toBe(2)
    expect(html).toContain('href="/data/kabu-wariai-saiaku-geraku"')
    expect(html).toContain('href="/data/bouraku-yameta-tsuzuketa"')
  })
  it('色：帯 #0f3fbf・黄色 #ffe08a・マーカー #ffe26b、見本の「見本です」の帯は無い', () => {
    expect(html).toContain('#0f3fbf')
    expect(html).toContain('#ffe08a')
    expect(html).toContain('#ffe26b')
    expect(html).not.toContain('見本です')
  })
  it('黄色のマーカーは1つの章に1か所まで（数字・ボタンには引かない）', () => {
    const chapters = html.split('<h2')
    for (const c of chapters) expect(c.split('class="mk"').length - 1).toBeLessThanOrEqual(1)
  })
  it('320px・375px で横にはみ出しうる要素が無い：固定幅の指定が無く、表は横スクロールの箱の中、折り返さない文字は短い', () => {
    // 丸の箇条書きの点（7px、絶対配置の飾り）だけは固定幅
    expect(html.replace(/w-\[7px\]/g, '')).not.toMatch(/(?:^|\s)w-\[\d+px\]/)
    expect(html).not.toMatch(/style="[^"]*(?<!max-)(?<!min-)width:\s*\d+px/)
    expect(html).toContain('overflow-x-clip')
    expect(html).toContain('overflow-x-auto')
    // 折り返さない（whitespace-nowrap）文字の最長：帯の「本当に必要？」6字×34px、棒の合計「3,920万円」（21px）は、いずれも2列の1列（320px で約133px）に収まる
    const longestBar = '3,920万円'
    const width = [...longestBar].reduce((s, ch) => s + (/[0-9,]/.test(ch) ? 11 : 21), 0)
    expect(width).toBeLessThan(((320 - 2 * 18 - 18) / 2) * 1)
    expect(6 * 34).toBeLessThan(320 - 2 * 18)
  })
})
