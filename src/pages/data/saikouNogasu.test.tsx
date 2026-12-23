import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../components/Layout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import SaikouNoTsukiNogasuPage from './SaikouNoTsukiNogasuPage'
import { A_PATH, B_PATH, C_PATH, TIME_ROWS } from './saikouLines'

// FI_project #235：4本目のデータのページ。見本（集客/下書き/データのページ4_見本.html）と文・数字が一致すること
const html = renderToStaticMarkup(
  <MemoryRouter>
    <SaikouNoTsukiNogasuPage />
  </MemoryRouter>,
)
const count = (s: string) => html.split(s).length - 1

describe('4本目の言葉（#241）', () => {
  it('「残高」「値段」は0件。「株の割合を下げて」は「資産の組み合わせを変えて」', () => {
    expect(count('残高')).toBe(0)
    expect(count('値段')).toBe(0)
    expect(html).toContain('資産額')
    expect(html).toContain('価格')
    expect(html).toContain('資産の組み合わせを変えて、<b>揺れの小さい乗り物に乗り換える</b>')
    expect(html).not.toContain('株の割合を下げて')
  })
})

describe('4本目の数字（計算済みの値を固定）', () => {
  it('A 9,054・B 5,664・C 6,612万円、底 416・536万円', () => {
    for (const s of ['9,054万円', '5,664万円', '6,612万円', '416万円', '536万円']) expect(html).toContain(s)
  })
  it('税金449・682万円、54→86、1億2,607・8,775・4,894万円、322か月・約3%', () => {
    for (const s of ['449万円', '682万円', '売った 54', '買い直した 86', '1億2,607万円', '8,775万円', '4,894万円', '322か月', '約3%'])
      expect(html).toContain(s)
  })
  it('11回・27回・16回、当たり5回・外れ7回、2000年1月の C 9,828万円、NISA 8,777万円', () => {
    for (const s of ['11回', '27回', '16回', '当たりが5回、外れが7回', '9,828万円', '8,777万円']) expect(html).toContain(s)
  })
  it('また下がった回数：4つの小さな線は 2・0・1・1、本線は3', () => {
    for (const s of ['また下がった 2回', 'また下がった 0回', 'また下がった 1回']) expect(html).toContain(s)
    expect(count('また下がった 1回')).toBe(2)
    expect(html).toContain('また下がる場面が3回</b>')
  })
  it('線は x=8〜246。Aさんは 416 の底 (29.5,251.5) を通る', () => {
    for (const p of [A_PATH, B_PATH, C_PATH]) {
      expect(p.startsWith('M8.0,')).toBe(true)
      expect(p.endsWith('246.0,' + p.split(',').pop())).toBe(true)
    }
    expect(A_PATH).toContain('L29.5,251.5')
  })
})

describe('5章の時間の図', () => {
  it('青い丸がちょうど11個、灰色の点が16個（データも HTML も）', () => {
    expect(TIME_ROWS.reduce((n, r) => n + r.blues.length, 0)).toBe(11)
    expect(TIME_ROWS.reduce((n, r) => n + r.grays.length, 0)).toBe(16)
    expect(count('data-dot="blue"')).toBe(11)
    expect(count('data-dot="gray"')).toBe(16)
    expect(TIME_ROWS.flatMap((r) => r.blues.map((b) => b.n)).sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
  })
  it('暴落の名前', () => {
    for (const s of ['オイルショック', 'ブラックマンデー', 'ITバブル崩壊', 'リーマン・ショック', 'コロナ']) expect(html).toContain(s)
  })
})

describe('4本目のページの HTML（prerender に入るもの）', () => {
  it('h1 は1つ、見本の文。「見本」が0件', () => {
    expect(count('<h1')).toBe(1)
    expect(html).toContain('暴落が怖い。')
    expect(html).toContain('いったん売る？')
    expect(html).toContain('落ち着いてから買い直した人の、その後')
    expect(html).not.toContain('見本')
  })
  it('決まりの文がある', () => {
    for (const s of ['約19年のうち、たった4年あまり', '想像して書いたものです', '約34年']) expect(html).toContain(s)
    expect(html).toMatch(/将来の成績を約束するものではありません/)
  })
  it('図の代わりの文：A 416→9,054、B 536→5,664、C 6,612、54→86、11回', () => {
    expect(html).toContain('いちばん底で416万円。2026年11月には9,054万円')
    expect(html).toContain('536万円で売り、4年あまり536万円のまま待って、2013年2月に買い直し、2026年11月に5,664万円')
    expect(html).toContain('2026年11月に6,612万円')
    expect(html).toContain('2008年10月に54まで下がって売り、2013年2月に86で買い直した')
    expect(html).toContain('1か月で8%以上上がった月が11回あった')
  })
  it('FAQPage は見本の3問。前の版の表・タブが無い', () => {
    expect(count('<h3 class="text-[17px] font-bold mt-[22px] mb-1">')).toBe(3)
    expect(html).toContain('7,137万円')
    expect(html).not.toContain('role="tab"')
    expect(html).not.toContain('<table')
    expect(html).not.toContain('ドル建て')
  })
  it('診断ボタンは2つ、リンクは積立・戻るまで何年', () => {
    expect(count('utm_content=nogasu')).toBe(2)
    expect(html).toContain('href="/data/bouraku-yameta-tsuzuketa"')
    expect(html).toContain('href="/data/bouraku-kaifuku-nannen"')
  })
  it('色：帯 #0f3fbf・黄色 #ffe08a・マーカー #ffe26b', () => {
    expect(html).toContain('#0f3fbf')
    expect(html).toContain('#ffe08a')
    expect(html).toContain('#ffe26b')
  })
  it('図は SVG だけ：画像・canvas・外部スクリプトが無い', () => {
    expect(html).not.toContain('<img')
    expect(html).not.toContain('<canvas')
    expect(html).not.toContain('<script src')
  })
  it('prerender では動き終わった形：線は全部見える（clip が十分広い）、ラベルが見える', () => {
    expect(html).toContain('width="340.0"')
    expect(html).toContain('opacity:1')
    expect(html).not.toContain('opacity:0')
  })
  it('320px・375px で横にはみ出しうる要素が無い', () => {
    expect(html.replace(/w-\[(?:22|7)px\]/g, '')).not.toMatch(/(?:^|\s)w-\[\d+px\]/)
    expect(html).not.toMatch(/style="[^"]*(?<!max-)(?<!min-)width:\s*\d+px/)
    for (const m of html.matchAll(/<svg [^>]*>/g)) if (m[0].includes('viewBox')) expect(m[0]).toMatch(/w-full/)
    expect(html).toContain('overflow-x-clip')
    // 折り返さない文字：帯の「いったん売る？」7字×34px＝238px は本文幅（320−36）に収まる
    expect(7 * 34).toBeLessThan(320 - 2 * 18)
    // 横の棒の金額（最長「1億2,607万円」8字×26px＝約208px）と名前が並んでも、名前側は折り返せる
    expect(8 * 26).toBeLessThan(320 - 2 * 18)
  })
})
