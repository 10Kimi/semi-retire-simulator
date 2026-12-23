import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../components/Layout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import EndakaBeikokukabuPage from './EndakaBeikokukabuPage'
import { DATA_ARTICLES } from './dataArticles'
import { F52_BLUE, F52_GRAY, F53_BLUE, F53_GRAY, F5_BLUE, F5_GRAY } from './endakaLines'
import { HBars } from '../../components/data/SlimParts'

// FI_project #238：5本目のデータのページ。見本（集客/下書き/データのページ5_見本.html）と文・数字が一致すること
const html = renderToStaticMarkup(
  <MemoryRouter>
    <EndakaBeikokukabuPage />
  </MemoryRouter>,
)
const count = (s: string) => html.split(s).length - 1

describe('5本目の数字（計算済みの値を固定）', () => {
  it('Aさん 1,018・684・9,054・6,988万円', () => {
    for (const s of ['1,018万円', '684万円', '9,054万円', '6,988万円']) expect(html).toContain(s)
  })
  it('元本割れ 30・19・8・0%、241通り、8,660・2,896万円', () => {
    for (const s of ['30%', '19%', '8%', '0%', '241通り', '8,660万円', '2,896万円']) expect(html).toContain(s)
  })
  it('Bさん 3,989・4,476・5,867・1,000万円', () => {
    for (const s of ['3,989万円', '4,476万円', '5,867万円', '1,000万円']) expect(html).toContain(s)
  })
  it('予想140→実際158円・120→151円、245・391ドル、42・61・69・112、−20%・−25%', () => {
    for (const s of ['140円', '158円', '120円', '151円', '245ドル分', '391ドル分', '−20%', '−25%']) expect(html).toContain(s)
    for (const n of ['42', '61', '69', '112']) expect(html).toContain(`>${n}</text>`)
  })
  it('9.1倍・7.1倍、216通り・28通り、551通り', () => {
    for (const s of ['9.1倍', '7.1倍', '216通り', '28通り（13%）', '551通り']) expect(html).toContain(s)
  })
})

describe('15年の0%に棒が無い', () => {
  it('HBars は幅0の行で棒を描かない', () => {
    const h = renderToStaticMarkup(
      <HBars
        rows={[
          { name: 'a', sub: '', value: '30%', width: 100 },
          { name: 'b', sub: '', value: '0%', width: 0 },
        ]}
      />,
    )
    expect(h.split('<i ').length - 1).toBe(1)
    expect(h).toContain('0%')
  })
  it('ページでも、元本割れの4行のうち棒は3本（ほかの棒の本数に影響されないよう、3章の行を確かめる）', () => {
    const i = html.indexOf('1年持った')
    const j = html.indexOf('15年', i)
    const k = html.indexOf('元本割れ', j)
    const seg = html.slice(i, k)
    expect(seg.split('<i ').length - 1).toBe(3)
    expect(seg).not.toContain('width:0')
  })
})

describe('5本目のページの HTML（prerender に入るもの）', () => {
  it('h1 は1つ、見本の文。「見本」「株だけ」「残高」が0件', () => {
    expect(count('<h1')).toBe(1)
    expect(html).toContain('円高になったら、')
    expect(html).toContain('結局、損をする？')
    expect(html).toContain('価格と為替、2つの揺れの話')
    for (const s of ['見本', '株だけ', '残高']) expect(html).not.toContain(s)
  })
  it('決まりの文がある', () => {
    for (const s of [
      '結論：円高が心配な人は、どうする？',
      '当てようとしない。',
      '毎月同じ額で、淡々と積み立てる。',
      '揺れを、自分に合う範囲に収めておく。',
      '大きく外れた年の例',
      '想像して書いたものです',
    ])
      expect(html).toContain(s)
    expect(html).toMatch(/将来の成績や為替の動きを約束するものではありません/)
  })
  it('予想の出どころの注。個人のエコノミストの名前は載せない', () => {
    for (const s of ['QUICK月次調査', '週刊東洋経済', 'Meese・Rogoff', 'Rossi']) expect(html).toContain(s)
  })
  it('FAQPage は見本の3問。前の版の表が無い', () => {
    expect(count('<h3 class="text-[17px] font-bold mt-[22px] mb-1">')).toBe(3)
    expect(html).toContain('株が25%上がれば、元に戻ります')
    expect(html).not.toContain('<table')
  })
  it('図の代わりの文が、動く3つの図にある', () => {
    expect(html).toContain('2012年3月、為替が動かなかったら1,018万円、実際は1ドル82円の円高で684万円')
    expect(html).toContain('実際の資産額は9,054万円、為替が1ドル123円のまま動かなかったら6,988万円')
    expect(html).toContain('Aさんが42、毎月3万円ずつのCさんが61')
  })
  it('診断ボタンは2つ。次に読む3本と全8本のリンク', () => {
    expect(count('utm_content=endaka')).toBe(2)
    for (const s of ['hoyuu-nensuu-genponware', 'bouraku-kaifuku-nannen', 'ikkatsu-tsumitate-dotchi'])
      expect(html).toContain(`href="/data/${s}"`)
    expect(html).toContain('ほかの質問を見る（全8本）')
  })
  it('一覧の題と1行の答え', () => {
    expect(DATA_ARTICLES['endaka-beikokukabu'].title).toBe('円高になったら、結局、損をする？')
    expect(DATA_ARTICLES['endaka-beikokukabu'].answer).toBe(
      '円高か円安かは、専門家でも当てられない。15年持つと、元本割れは0回',
    )
  })
  it('図は SVG だけ：画像・canvas・外部スクリプトが無い', () => {
    expect(html).not.toContain('<img')
    expect(html).not.toContain('<canvas')
    expect(html).not.toContain('<script src')
  })
  it('prerender では動き終わった形：線は全部見え、ラベルが見える', () => {
    expect(html).toContain('width="340.0"')
    expect(html).toContain('opacity:1')
    expect(html).not.toContain('opacity:0')
  })
})

describe('線の点', () => {
  it('どの線も x=10 から始まり、見本の終わりの x で終わる', () => {
    for (const [p, end] of [[F5_GRAY, 246], [F5_BLUE, 246], [F52_GRAY, 242], [F52_BLUE, 242], [F53_GRAY, 246], [F53_BLUE, 246]] as const) {
      expect(p.startsWith('M10.0,')).toBe(true)
      expect(p).toContain(`L${end}.`)
    }
  })
  it('1,018・684 の位置（x=196.8）を通る', () => {
    expect(F5_GRAY).toContain('L196.8,66.2')
    expect(F5_BLUE).toContain('L196.8,123.2')
  })
  it('42・61・69・112 の位置を通る', () => {
    expect(F53_GRAY).toContain('L78.8,220.7')
    expect(F53_BLUE).toContain('L78.8,189.6')
    expect(F53_GRAY).toContain('L219.8,178.2')
    expect(F53_BLUE).toContain('L219.8,110.0')
  })
})

describe('320px・375px で横にはみ出しうる要素が無い', () => {
  it('固定幅の要素・svg', () => {
    expect(html).not.toMatch(/(?:^|\s)w-\[\d+px\]/)
    expect(html).not.toMatch(/style="[^"]*(?<!max-)(?<!min-)width:\s*\d+px/)
    for (const m of html.matchAll(/<svg [^>]*>/g)) if (m[0].includes('viewBox')) expect(m[0]).toMatch(/w-full/)
    expect(html).toContain('overflow-x-clip')
  })
  it('折り返さない文字：帯の「結局、損をする？」8字×34px＝272px は本文幅（320−36）に収まる', () => {
    expect(8 * 34).toBeLessThan(320 - 2 * 18)
    // 横の棒の金額（最長「8,660万円」6字×26px）と名前が並んでも収まる
    expect(6 * 26).toBeLessThan(320 - 2 * 18)
  })
  it('3列の予想の行は 44px＋62px＋余白16px を引いても棒の列が残る（320 − 36 − 122 = 162）', () => {
    expect(320 - 2 * 18 - 44 - 62 - 16).toBeGreaterThan(100)
    expect(html).toContain('grid-template-columns:44px minmax(0,1fr) 62px')
    expect(html).toContain('grid-template-columns:112px minmax(0,1fr) 54px')
    expect(320 - 2 * 18 - 112 - 54 - 16).toBeGreaterThan(80)
  })
})
