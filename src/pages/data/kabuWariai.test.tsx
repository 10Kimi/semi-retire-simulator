import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../components/Layout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import KabuWariaiSaiakuGeraku from './KabuWariaiSaiakuGerakuPage'
import EmotionWave, { EMOTIONS, emotionAt } from '../../components/data/EmotionWave'
import { weightLabel } from '../../components/data/WariaiSlider'
import { WARIAI, VALLEYS } from './kabuWariai'

// FI_project #229：6本目のデータのページ。見本（集客/下書き/データのページ6_見本.html）と数字が一致すること
const html = renderToStaticMarkup(
  <MemoryRouter>
    <KabuWariaiSaiakuGeraku />
  </MemoryRouter>,
)

describe('6本目の数字（計算済みの値を固定）', () => {
  it('株100%：底416万円・今9,054万円・15%以上の下落12回', () => {
    expect([WARIAI[100].low, WARIAI[100].now, WARIAI[100].n15]).toEqual([416, 9054, 12])
  })
  it('株5割：658万円・3,237万円・5回', () => {
    expect([WARIAI[50].low, WARIAI[50].now, WARIAI[50].n15]).toEqual([658, 3237, 5])
  })
  it('株2割：849万円・1,627万円・1回', () => {
    expect([WARIAI[20].low, WARIAI[20].now, WARIAI[20].n15]).toEqual([849, 1627, 1])
  })
  it('11通りの割合があり、線は91か月、底（2009年3月）の値は表の「底」と一致', () => {
    expect(Object.keys(WARIAI)).toHaveLength(11)
    for (const k of Object.keys(WARIAI)) {
      expect(WARIAI[k].line).toHaveLength(91)
      expect(WARIAI[k].line[21]).toBe(WARIAI[k].low)
      expect(WARIAI[k].line[0]).toBe(1000)
    }
  })
  it('実際の上下の3つ：赤い点の数が 12・5・1 回', () => {
    expect(VALLEYS[100].b).toHaveLength(12)
    expect(VALLEYS[50].b).toHaveLength(5)
    expect(VALLEYS[20].b).toHaveLength(1)
  })
})

describe('6本目のページの HTML（prerender に入るもの）', () => {
  it('株の割合の表は見える所に4行（100・80・50・20%）、折りたたみの中に11行。3つの回数、図の代わりの文が入る', () => {
    const first = html.indexOf('<tbody>')
    const short = html.slice(first, html.indexOf('</tbody>', first))
    expect(short.split('<tr').length - 1).toBe(4)
    for (const r of ['100%', '80%', '50%', '20%']) expect(short).toContain(`>${r}</th>`)
    expect(short).not.toContain('>90%</th>')
    const fold = html.slice(html.indexOf('<details'), html.indexOf('</details>'))
    expect(fold).toContain('全部の割合を見る')
    expect(fold.split('<tr').length - 1).toBe(12) // 見出し1行＋11行
    for (const r of [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0]) expect(fold).toContain(`>${r}%</th>`)
    for (const s of ['416万円', '9,054万円', '658万円', '3,237万円', '849万円', '1,627万円', '12回', '5回', '1回']) {
      expect(html).toContain(s)
    }
    expect(html).toContain('図の代わりの文：')
  })
  it('Aさん416万円（株100%・底で売った）とBさん3,237万円（株5割・売らずに続けた）の棒。長さは 12.9% と 100%', () => {
    expect(html).toContain('株100%・底で売った')
    expect(html).toContain('株5割・売らずに続けた')
    expect(html).toContain('width:12.9%')
    expect(html).toContain('width:100.0%')
  })
  it('「取り崩し」は注の1文だけ。「15年使わない」は0件。見本です、の帯が無い', () => {
    expect(html.split('取り崩し').length - 1).toBe(1)
    expect(html).toContain('退職後の取り崩しは考え方が別なので、ここでは扱いません')
    expect(html).not.toContain('15年使わない')
    expect(html).not.toContain('見本です')
  })
  it('外した表・タブが無い（ドル建て・ドットコム・コロナの割合ごとの表）', () => {
    expect(html).not.toContain('ドル建て')
    expect(html).not.toContain('role="tablist"')
    expect(html).not.toContain('ドットコム')
    expect(html).not.toContain('コロナ')
    expect(html).not.toContain('−49.0%')
  })
  it('あわせて読む：8本目と3本目のリンクは新しい見出し。診断ボタンは2つ', () => {
    for (const [p, t] of [
      ['rebalance-shinai', 'リバランスって、本当に必要？'],
      ['bouraku-kaifuku-nannen', '暴落したら、戻るまで何年？'],
    ]) {
      expect(html).toContain(`href="/data/${p}"`)
      expect(html).toContain(t)
    }
    expect(html.split('utm_content=wariai').length - 1).toBe(2)
  })
  it('h1 は質問「株は何割まで持っていい？」、先に結論は4つ', () => {
    expect(html.split('<h1').length - 1).toBe(1)
    expect(html).toContain('株は何割まで')
    expect(html).toContain('持っていい？')
    expect(html).toContain('先に結論')
    for (const s of ['暴落で大きく減る', '売らなかった場合だけ', '怖い思いをする回数も多い', 'いくらまで減っても、売らずにいられるか']) {
      expect(html).toContain(s)
    }
  })
  it('つまみは0〜100・10刻みで、高さ44px（h-11）と aria-valuetext がある', () => {
    expect(html).toContain('min="0"')
    expect(html).toContain('max="100"')
    expect(html).toContain('step="10"')
    expect(html).toContain('h-11')
    expect(html).toContain('aria-valuetext="株5割・現金5割、いちばん減ったとき658万円"')
  })
  it('横にはみ出しうる要素が無い：図は viewBox で幅に合わせ、表は横スクロールの箱の中、固定幅の指定が無い', () => {
    expect(html.split('viewBox="0 0 360').length - 1).toBe(5)
    expect(html.split('w-full h-auto max-w-full').length - 1).toBe(5)
    expect(html).toContain('overflow-x-auto')
    // 青い丸の箇条書きの飾り（w-[7px]、絶対配置で幅に影響しない）は除く
    expect(html.replace(/w-\[7px\] h-\[7px\]/g, '')).not.toMatch(/(?:^|\s)w-\[\d+px\]/)
    expect(html).not.toMatch(/style="[^"]*width:\s*\d+px/)
  })
})

describe('感情の波', () => {
  it('最初の描画は動き終わった形（山と谷の言葉が残る）で、図の代わりの文がある', () => {
    const h = renderToStaticMarkup(<EmotionWave />)
    expect(h).toContain('もっと買いたい！')
    expect(h).toContain('もう売りたい')
    expect(h).toContain('高い所で買いたくなり、安い所で売りたくなる')
    expect(h).toContain('もう一度見る')
    expect(h).not.toContain('<circle')
  })
  it('進んだ位置に合わせて気持ちの言葉が変わる', () => {
    expect(emotionAt(0).text).toBe(EMOTIONS[0].text)
    expect(emotionAt(0.5).text).toBe('今回は、違うかも……')
    expect(emotionAt(0.55).text).toBe('もう売りたい')
    expect(emotionAt(1).text).toBe('え、また下がるの？')
  })
})

describe('つまみの文', () => {
  it('割合の言い方', () => {
    expect(weightLabel(0)).toBe('全部現金')
    expect(weightLabel(100)).toBe('全部株')
    expect(weightLabel(50)).toBe('株5割・現金5割')
    expect(weightLabel(20)).toBe('株2割・現金8割')
  })
})
