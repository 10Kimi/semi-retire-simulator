import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../components/Layout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import BourakuYametaTsuzuketaPage from './BourakuYametaTsuzuketaPage'
import { KEEP_LINE, LEHMAN, COVID } from './bourakuYametaLine'
import { RIDE_LINES } from './rebalanceShinaiLines'
import { RIDE_Y } from '../../components/data/RideFigures'

// FI_project #234：1本目のデータのページ。見本（集客/下書き/データのページ1_見本.html）と文・数字・色が一致すること
const html = renderToStaticMarkup(
  <MemoryRouter>
    <BourakuYametaTsuzuketaPage />
  </MemoryRouter>,
)

const count = (s: string) => html.split(s).length - 1
const drop = (T: number[]) => Math.round((Math.min(...T) / T[0] - 1) * 100)

describe('1本目の数字（計算済みの値を固定）', () => {
  it('入れたお金→残高：13年後 468→522、20年後 720→2,144、約27年後 969→8,558万円。増えた額は残高−入れたお金', () => {
    for (const s of ['468万円', '522万円', '720万円', '2,144万円', '969万円', '8,558万円']) expect(html).toContain(s)
    expect(522 - 468).toBe(54)
    expect(2144 - 720).toBe(1424)
    expect(8558 - 969).toBe(7589)
    for (const s of ['+54万円', '+1,424万円', '+7,589万円']) expect(html).toContain(s)
  })
  it('降りた人：ドットコム 114→85、リーマン 333→205、コロナ 729→1,783万円', () => {
    for (const s of ['114万円', '85万円', '333万円', '205万円', '729万円', '1,783万円']) expect(html).toContain(s)
  })
  it('4つの揺れ：0・−15・−34・−58%、縦軸は0から（v=0 で y=112）', () => {
    expect([0, drop(RIDE_LINES['20']), drop(RIDE_LINES['50']), drop(RIDE_LINES['100'])]).toEqual([0, -15, -34, -58])
    for (const s of ['0%', '−15%', '−34%', '−58%']) expect(html).toContain(s)
    expect(RIDE_Y(0)).toBe(112)
  })
  it('続けた人の線：2000年1月〜2026年11月（x=8〜234）。リーマン・コロナの底は線の上にある', () => {
    expect(KEEP_LINE[0][0]).toBe(8)
    expect(KEEP_LINE[KEEP_LINE.length - 1][0]).toBe(234)
    for (const s of [LEHMAN, COVID]) expect(KEEP_LINE.some(([x, y]) => x === s.x && y === s.y)).toBe(true)
  })
})

describe('1本目のページの HTML（prerender に入るもの）', () => {
  it('h1 は1つ、見本の文', () => {
    expect(count('<h1')).toBe(1)
    expect(html).toContain('暴落したら、積立は')
    expect(html).toContain('止める？続ける？')
    expect(html).toContain('途中で降りた人と、乗り続けた人のその後')
  })
  it('入場料・モーガン・ハウセル・約34年・約束しない文がある。「退職が近い人ほど」は0件', () => {
    expect(html).toContain('入場料')
    expect(html).toContain('モーガン・ハウセル')
    expect(html).toContain('約34年')
    expect(html).toMatch(/S&amp;P500[^<]*将来の成績を約束するものではありません/)
    expect(count('退職が近い人ほど')).toBe(0)
  })
  it('画面の言葉（#241）：「残高」は0件、「資産額」を使う', () => {
    expect(count('残高')).toBe(0)
    expect(html).toContain('資産額')
  })
  it('図の代わりの文：線（8,558・1,783・205万円）と雪玉（+54・+1,424・+7,589万円）', () => {
    expect(html).toContain('ずっと続けた人は2026年11月に8,558万円。コロナの底で降りた人は1,783万円、リーマンの底で降りた人は205万円')
    expect(html).toContain('13年後に54万円、20年後に1,424万円、約27年後に7,589万円')
  })
  it('「乗り換える」と「診断をやり直す」の表がある。動画の埋め込みは1つ', () => {
    expect(html).toContain('乗り換える')
    expect(html).toContain('診断をやり直す')
    expect(count('nR6I8oV0Eow') + count('を再生する')).toBeGreaterThanOrEqual(1)
    expect(count('を再生する')).toBe(1)
  })
  it('FAQPage は見本の3問', () => {
    expect(count('<h3 class="text-[17px] font-bold mt-[22px] mb-1">')).toBe(3)
    expect(html).toContain('リーマンの底では約0.6倍で終わりました')
    expect(html).not.toContain('2007年10月の高値から始めていたら')
  })
  it('前の版の表・動画の前の文が無い。見本の「見本です」の帯も無い', () => {
    expect(html).not.toContain('見本です')
    expect(html).not.toContain('長期投資の最大のリスクは')
    expect(html).not.toContain('Barron')
  })
  it('診断ボタンは2つ、リンクは戻るまで何年・リバランス', () => {
    expect(count('utm_content=bouraku')).toBe(2)
    expect(html).toContain('href="/data/bouraku-kaifuku-nannen"')
    // FI_project #236：「次に読む」3本（いったん売る・戻るまで何年・株は何割）
    expect(html).toContain('href="/data/saikou-no-tsuki-nogasu"')
    expect(html).toContain('href="/data/kabu-wariai-saiaku-geraku"')
  })
  it('色：帯 #0f3fbf・黄色 #ffe08a・マーカー #ffe26b。黄色のマーカーは1つの章に1か所まで', () => {
    expect(html).toContain('#0f3fbf')
    expect(html).toContain('#ffe08a')
    expect(html).toContain('#ffe26b')
    for (const c of html.split(/<h[23]/)) expect(c.split('class="mk"').length - 1).toBeLessThanOrEqual(1)
  })
  it('図は SVG だけ：画像・canvas・外部スクリプトが無い', () => {
    expect(html).not.toContain('<img')
    expect(html).not.toContain('<canvas')
    expect(html).not.toContain('<script src')
  })
  it('prerender では動き終わった形：線は最後まで（x=234）、降りた2人の線も最後まで、雪玉は大きさ1・ラベルが見える', () => {
    expect(html).toContain('234.0,29.9')
    expect(html).toContain('M85.2,256.4L234.0,256.4')
    expect(html).toContain('M177.9,213.6L234.0,213.6')
    expect(html).toContain('opacity:1')
    expect(count('scale(1.000)')).toBe(3)
  })
  it('320px・375px で横にはみ出しうる要素が無い：固定幅の指定が無く、折り返さない文字は短い', () => {
    expect(html.replace(/w-\[7px\]/g, '')).not.toMatch(/(?:^|\s)w-\[\d+px\]/)
    expect(html).not.toMatch(/style="[^"]*(?<!max-)(?<!min-)width:\s*\d+px/)
    for (const m of html.matchAll(/<svg [^>]*>/g)) if (m[0].includes('viewBox')) expect(m[0]).toMatch(/w-full|h-/)
    expect(html).toContain('overflow-x-clip')
    // 折り返さない文字：帯の「止める？続ける？」8字×34px＝272px は本文幅（320−36）に収まる
    expect(8 * 34).toBeLessThan(320 - 2 * 18)
    // 表の3列（320px で 284px）：1列目は折り返せる
    expect(html).not.toContain('whitespace-nowrap">8,558')
  })
})
