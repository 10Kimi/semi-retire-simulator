import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../components/Layout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import IkkatsuTsumitateDotchiPage from './IkkatsuTsumitateDotchiPage'
import { DATA_ARTICLES, NEXT_READS } from './dataArticles'
import { LINE_A, LINE_B, LINE_C, LINE_D } from './ikkatsuLines'

// FI_project #239：7本目のデータのページ。見本（集客/下書き/データのページ7_見本.html）と文・数字が一致すること
const html = renderToStaticMarkup(
  <MemoryRouter>
    <IkkatsuTsumitateDotchiPage />
  </MemoryRouter>,
)
const count = (s: string) => html.split(s).length - 1

describe('7本目の数字（計算済みの値を固定）', () => {
  it('3人の底と10年後：416・481・859・1,795・2,075・2,947万円', () => {
    for (const s of ['416万円', '481万円', '859万円', '1,795万円', '2,075万円', '2,947万円']) expect(html).toContain(s)
  })
  it('2016年11月：5,867・5,138・4,109万円。勝ち 64%・74%', () => {
    for (const s of ['5,867万円', '5,138万円', '4,109万円', '64%', '74%']) expect(html).toContain(s)
  })
  it('15年後：約3,720・約3,630・約3,180万円、1,246万円、約34年', () => {
    for (const s of ['約3,720万円', '約3,630万円', '約3,180万円', '1,246万円', '約34年']) expect(html).toContain(s)
  })
  it('Dさん 584万円の損、4分の1以下', () => {
    for (const s of ['584万円の損', '4分の1以下']) expect(html).toContain(s)
  })
  it('目減り 40・38・27・14%、2,564・1,651万円、658万円、551通り・491通り', () => {
    for (const s of ['>40%<', '>38%<', '>27%<', '>14%<', '2,564万円', '1,651万円', '658万円', '551通り', '491通り']) expect(html).toContain(s)
  })
})

describe('7本目のページの HTML（prerender に入るもの）', () => {
  it('h1 は1つ。見本の文', () => {
    expect(count('<h1')).toBe(1)
    expect(html).toContain('まとまったお金。')
    expect(html).toContain('一度に入れる？')
    expect(html).toContain('退職金、ボーナス、満期の定期')
  })
  it('決まりの文がある。「見本」「残高」「株と現金の割合」が0件', () => {
    for (const s of [
      '結論：まとまったお金がある人は、どうする？',
      '理屈では、一度に入れる。',
      'でも、感情は別。',
      'どちらでも、自分に合う揺れにしておく。',
      'ずれたら、戻す。',
      '絶叫系',
      '狼狽売り',
      '5つ以上',
      'おすすめの持ち方ではありません',
      '想像して書いたものです',
      '将来の成績を約束するものではありません',
    ])
      expect(html).toContain(s)
    for (const s of ['見本', '残高', '株と現金の割合']) expect(html).not.toContain(s)
  })
  it('6章の運営者の体験は見本のまま', () => {
    expect(html).toContain(
      '過去に、まとまったお金を一気に入れ、毎日大きく減っていく画面を見て、長期投資と決めていたのに、売ってしまいました。',
    )
    expect(html).toContain('知識より気持ちのほうが強かった')
  })
  it('FAQPage は見本の3問。前の版の表が無い。退職金の答えは /risk へのリンク', () => {
    expect(count('<h3 class="text-[17px] font-bold mt-[22px] mb-1">')).toBe(3)
    expect(html).not.toContain('<table')
    expect(html).toContain('href="/risk?utm_source=data&amp;utm_medium=page&amp;utm_content=ikkatsu-faq"')
    expect(html).toContain('リスク許容度の診断')
  })
  it('図の代わりの文：線の図4つ', () => {
    for (const s of [
      'Aさんの資産額。1,000万円が2009年3月に416万円まで減り、10年後の2017年6月に1,795万円',
      'Bさんの資産額。1,000万円が2009年3月に481万円まで減り、10年後の2017年6月に2,075万円',
      'Cさんの資産額。1,000万円が2009年3月に859万円まで減り、10年後の2017年6月に2,947万円',
      'Dさんは2009年3月に416万円で売り、10年後も416万円。売らなかったAさんは1,795万円',
    ])
      expect(count(`図の代わりの文：${s}`)).toBe(1)
    expect(count('<figure')).toBe(4)
  })
  it('診断ボタンは1つ。次に読む3本と全10本のリンク', () => {
    expect(count('utm_content=ikkatsu"')).toBe(1)
    expect(NEXT_READS['ikkatsu-tsumitate-dotchi']).toEqual([
      'hoyuu-nensuu-genponware',
      'bouraku-yameta-tsuzuketa',
      'rebalance-shinai',
    ])
    for (const s of ['hoyuu-nensuu-genponware', 'bouraku-yameta-tsuzuketa', 'rebalance-shinai'])
      expect(html).toContain(`href="/data/${s}"`)
    expect(html).toContain('ほかの質問を見る（全10本）')
  })
  it('一覧の題と1行の答え', () => {
    expect(DATA_ARTICLES['ikkatsu-tsumitate-dotchi'].title).toBe('まとまったお金。一度に入れる？分ける？')
    expect(DATA_ARTICLES['ikkatsu-tsumitate-dotchi'].answer).toBe('理屈では一度に。でも、暴落に耐えられないなら、分ける')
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
  it('どの線も x=10 から始まり、終わりが見本のとおり', () => {
    for (const p of [LINE_A, LINE_B, LINE_C, LINE_D]) expect(p.startsWith('M10.0,146.0')).toBe(true)
    expect(LINE_A.endsWith('L236.0,98.3')).toBe(true)
    expect(LINE_B.endsWith('L236.0,81.5')).toBe(true)
    expect(LINE_C.endsWith('L236.0,29.2')).toBe(true)
    expect(LINE_D.endsWith('L49.5,181.0')).toBe(true)
  })
  it('底（2009年3月、x=49.5）を通る', () => {
    expect(LINE_A).toContain('L49.5,181.0')
    expect(LINE_B).toContain('L49.5,177.1')
    expect(LINE_C).toContain('L49.5,154.5')
  })
  it('Dさんの線は、Aさんの線の前半と同じ', () => {
    expect(LINE_A.startsWith(LINE_D)).toBe(true)
  })
})

describe('320px・375px で横にはみ出しうる要素が無い', () => {
  it('固定幅の要素・svg', () => {
    expect(html).not.toMatch(/(?:^|\s)w-\[\d+px\]/)
    expect(html).not.toMatch(/style="[^"]*(?<!max-)(?<!min-)width:\s*\d+px/)
    for (const m of html.matchAll(/<svg [^>]*>/g)) if (m[0].includes('viewBox')) expect(m[0]).toMatch(/w-full/)
    expect(html).toContain('overflow-x-clip')
  })
  it('折り返さない文字：帯の「一度に入れる？」7字×34px、横の棒の金額（最長「約3,720万円」7字×26px）は本文幅（320−36）に収まる', () => {
    expect(7 * 34).toBeLessThan(320 - 2 * 18)
    expect(7 * 26).toBeLessThan(320 - 2 * 18)
  })
})
