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
import { EF_CASH, EF_MIX } from './wariaiLines'

// FI_project #229・#240：6本目のデータのページ。見本（集客/下書き/データのページ6_見本.html）と数字が一致すること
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
  it('7章の図：株0〜100%の11点が2本。右はしの株100%で重なり、Bさん・Cさんの点（5番目）は同じ減り方でCさんが上', () => {
    expect(EF_CASH).toHaveLength(11)
    expect(EF_MIX).toHaveLength(11)
    expect(EF_CASH[10]).toEqual(EF_MIX[10])
    expect(EF_CASH[5][0]).toBeCloseTo(195.1, 1)
    expect(EF_MIX[5][0]).toBeCloseTo(197.0, 1)
    expect(EF_MIX[5][1]).toBeLessThan(EF_CASH[5][1]) // 画面では上にある（y が小さい）
  })
})

describe('6本目のページの HTML（prerender に入るもの）', () => {
  it('見本の数字が全部入っている', () => {
    for (const s of [
      '416万円',
      '658万円',
      '約650万円',
      '1,295万円',
      '3,237万円',
      '9,054万円',
      '約5,500万円',
      '12回',
      '5回',
      '7回',
      '1回',
      '−58%',
      '−34%',
      '−15%',
      '12%',
      '約4回に3回',
      '491通り',
      '約75%',
      '1990年',
    ]) {
      expect(html).toContain(s)
    }
  })
  it('株の割合の表は折りたたみの中に11行（見出し1行を足して12）。表はこの1つだけ', () => {
    const fold = html.slice(html.indexOf('<details'), html.indexOf('</details>'))
    expect(fold).toContain('全部の割合を見る')
    expect(fold.split('<tr').length - 1).toBe(12)
    for (const r of [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0]) expect(fold).toContain(`>${r}%</th>`)
    expect(html.split('<table').length - 1).toBe(1)
  })
  it('決まった言葉がある。「見本」「残高」「退職が近い」などは0件', () => {
    for (const s of [
      '結論：株の割合で迷う人は、どうする？',
      'この順番で決めます',
      '5つ以上',
      '効率的フロンティア',
      '効率的フロンティアそのものではない',
      'おすすめの持ち方ではありません',
      '説明のための例',
      '想像して書いたもの',
      '将来の成績を約束するものではありません',
    ]) {
      expect(html).toContain(s)
    }
    for (const s of ['見本', '残高', '退職が近い', '取り崩し', 'ドル建て', 'ドットコム', 'コロナ']) {
      expect(html).not.toContain(s)
    }
  })
  it('図：Aさん・Bさん・AとB・BとC・7章の図に、図の代わりの文が入る。線は動き終わった形（文字が出ている）', () => {
    expect(html.split('図の代わりの文：').length - 1).toBe(5)
    for (const s of [
      '株100%のAさん。1,000万円が2009年3月に416万円まで減り、そこで売った',
      '株5割のBさん。1,000万円が2009年3月に658万円まで減ったが、売らずに続けて、2014年末に1,295万円',
      '途中で売ったAさんは416万円、続けたBさんは3,237万円',
      '債券と金に分けたCさんは約5,500万円',
      '横はリーマンのときにいちばん減った割合',
    ]) {
      expect(html).toContain(s)
    }
    expect(html).toContain('ここで売った')
    expect(html).toContain('売らなければ')
    expect(html).toContain('style="opacity:1')
  })
  it('棒：下落の回数は 100・41.7・8.3%、リーマンの底は 65.8% と 65.4%（Cさんは緑）', () => {
    for (const w of ['width:100.0%', 'width:41.7%', 'width:8.3%', 'width:65.8%', 'width:65.4%']) expect(html).toContain(w)
    expect(html).toContain('background:#0f7a5c')
  })
  it('あわせて読む：3本は rebalance-shinai・sp500-orukan-dake・ikkatsu-tsumitate-dotchi。診断ボタンは1つ、よくある質問の中に /risk のリンク', () => {
    for (const [p, t] of [
      ['rebalance-shinai', 'リバランスって、本当に必要？'],
      ['sp500-orukan-dake', 'S&amp;P500やオルカンだけで、大丈夫？'],
      ['ikkatsu-tsumitate-dotchi', 'まとまったお金。一度に入れる？分ける？'],
    ]) {
      expect(html).toContain(`href="/data/${p}"`)
      expect(html).toContain(t)
    }
    expect(html).toContain('ほかの質問を見る（全10本）')
    expect(html).toContain('utm_content=wariai-faq')
    expect(html.split('utm_content=wariai"').length - 1).toBe(1)
  })
  it('h1 は質問「株は何割まで持っていい？」、先に結論は4つ', () => {
    expect(html.split('<h1').length - 1).toBe(1)
    expect(html).toContain('株は何割まで')
    expect(html).toContain('持っていい？')
    expect(html).toContain('先に結論')
    for (const s of ['みんなに合う「何割」はない', '途中で売ると、戻りに乗れない', '値動きの違う資産に分ける', 'リバランスで戻す']) {
      expect(html).toContain(s)
    }
  })
  it('よくある質問は見本の3問', () => {
    for (const s of ['株の割合ごとに、リーマンで何%下がった？', '株を減らせば、早く元に戻る？', '100から年齢を引いた割合が、いいの？']) {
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
  it('横にはみ出しうる要素が無い（320px・375px）：図は viewBox で幅に合わせ、表は横スクロールの箱の中、固定幅の指定が無い', () => {
    expect(html.split('viewBox="0 0 360').length - 1).toBe(2) // つまみの図と感情の波
    expect(html.split('viewBox="0 0 340').length - 1).toBe(5) // 新しい図
    // svg はぜんぶ幅いっぱい・高さ自動（つまみの図1・感情の波1・新しい図5）
    expect(html.split('<svg').length - 1).toBe(7)
    expect(html.split('w-full h-auto').length - 1).toBe(7)
    expect(html).toContain('overflow-x-auto')
    expect(html.replace(/w-\[7px\] h-\[7px\]/g, '')).not.toMatch(/(?:^|\s)w-\[\d+px\]/)
    expect(html).not.toMatch(/style="[^"]*width:\s*\d+px/)
    expect(html).not.toMatch(/<svg[^>]*\swidth="/)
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
