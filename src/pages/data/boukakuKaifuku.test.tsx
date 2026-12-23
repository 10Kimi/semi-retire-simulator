import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../components/Layout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import BourakuKaifukuNannenPage from './BourakuKaifukuNannenPage'
import WriteGraph from '../../components/data/WriteGraph'
import { WRITE_LINE_D } from './boukakuWriteLine'
import { DRAWDOWN_JPY } from './drawdownBouraku'

// FI_project #232：3本目のデータのページ。見本（集客/下書き/データのページ3_見本.html）と文・数字が一致すること
const html = renderToStaticMarkup(
  <MemoryRouter>
    <BourakuKaifukuNannenPage />
  </MemoryRouter>,
)

describe('3本目の数字（計算済みの値を固定）', () => {
  it('戻るまで：中央値1.8年、いちばん長い6.6年、ドットコム6.6年・リーマン5.9年', () => {
    for (const s of ['1.8年', '6.6年', '5.9年']) expect(html).toContain(s)
    expect(html).toContain('戻るまで 6.6年')
    expect(html).toContain('戻るまで 5.9年')
    expect(html).toContain('−36%')
    expect(html).toContain('−58%')
  })
  it('Aさん416万円（底で売った）、Bさん9,054万円（売らずに続けた）。棒の長さは 4.6% と 100%', () => {
    expect(html).toContain('416万円')
    expect(html).toContain('9,054万円')
    expect(html).toContain('width:4.6%')
    expect(html).toContain('width:100.0%')
  })
  it('下げのグラフの元データは671か月、いちばん深いのは −58.4%', () => {
    expect(DRAWDOWN_JPY).toHaveLength(671)
    expect(Math.min(...DRAWDOWN_JPY)).toBe(-58.4)
  })
  it('書き込む線は見本のもの（1995年1月〜2026年11月の383か月）', () => {
    expect(WRITE_LINE_D.split('L').length).toBe(383)
    expect(WRITE_LINE_D.startsWith('M14.0,394.8')).toBe(true)
    expect(WRITE_LINE_D.endsWith('L318.0,152.5')).toBe(true)
  })
})

describe('3本目のページの HTML（prerender に入るもの）', () => {
  it('書き込みグラフの最初の描画は書き終わった形：線・矢印・？・矢じり・図の代わりの文。指のカーソルは出ない', () => {
    const h = renderToStaticMarkup(<WriteGraph />)
    expect(h).toContain('次の暴落。戻るまで、待てますか？')
    expect(h).toContain('もう一度見る')
    expect(h).toContain('図の代わりの文：')
    expect(h.split('<mask').length - 1).toBe(5)
    expect(h.split('d="M0,0L-9,-5L-9,5Z"').length - 1).toBe(3)
    expect(h).not.toContain('stroke-dashoffset')
    expect(h).toMatch(/data-k="cu"[^>]*opacity="0"/)
  })
  it('12回の一覧は折りたたみ（details）の中に、12行とも入っている', () => {
    const i = html.indexOf('<details')
    const j = html.indexOf('</details>')
    expect(i).toBeGreaterThan(0)
    const inside = html.slice(i, j)
    expect(inside).toContain('12回の一覧を見る')
    expect(inside.split('<li').length - 1).toBe(12)
    for (const s of ['844万円', '605万円', '646万円', '822万円', '644万円', '727万円', '832万円', '771万円', '637万円', '416万円', '793万円', '830万円']) {
      expect(inside).toContain(s)
    }
  })
  it('見出し・見本の文：h1 は質問、先に結論の4つ、章の見出し', () => {
    expect(html.split('<h1').length - 1).toBe(1)
    expect(html).toContain('暴落したら、')
    expect(html).toContain('戻るまで何年？')
    for (const s of [
      '1. 長いときは、戻るまで約6年',
      '2. それでも、12回とも戻った',
      '3. 途中で売ると、伸びを受け取れない',
      'ふだんも、資産額は減って見える',
    ]) {
      expect(html).toContain(s)
    }
    expect(html).toContain('27%')
    expect(html).toContain('73%')
  })
  it('結論（#241）：見出しと3つ、「5つ以上」。「退職が近い人ほど」「取り崩し」「残高」は0件', () => {
    expect(html).toContain('結論：暴落で待てるか心配な人は、どうする？')
    for (const s of [
      'いつ戻るかを、当てようとしない。',
      '数年以内に使うお金は、入れない。',
      '待っていられる揺れにしておく。',
      '5つ以上に分け',
      'いつ戻るかは、選べません。選べるのは、',
      'S&amp;P500 の12回の下落を、全部調べました',
      '残りの73%は、「いちばん多かったときより、減っている」月です。',
    ]) {
      expect(html).toContain(s)
    }
    for (const s of ['退職が近い', '取り崩し', '残高', '退職までに間に合うのか', 'あなたは、戻るまで待てるか']) {
      expect(html).not.toContain(s)
    }
    expect(html.split('波のあるジェットコースターに乗る').length - 1).toBe(1)
  })
  it('見本です、の帯が無い。診断ボタンは2つ', () => {
    expect(html).not.toContain('見本です')
    expect(html.split('utm_content=kaifuku').length - 1).toBe(2)
  })
  it('あわせて読むのリンクは新しい見出し', () => {
    // FI_project #236：「次に読む」3本（暴落でやめた・いったん売る・15年持てば）
    expect(html).toContain('href="/data/bouraku-yameta-tsuzuketa"')
    expect(html).toContain('href="/data/saikou-no-tsuki-nogasu"')
    expect(html).toContain('href="/data/hoyuu-nensuu-genponware"')
    expect(html).toContain('15年持てば、本当に負けない？')
  })
  it('横にはみ出しうる要素が無い：固定幅の指定が無く、図は viewBox で幅に合わせる', () => {
    expect(html.replace(/w-\[7px\] h-\[7px\]/g, '')).not.toMatch(/(?:^|\s)w-\[\d+px\]/)
    expect(html).not.toMatch(/style="[^"]*width:\s*\d+px/)
    expect(html).toContain('viewBox="0 62 360 368"')
    expect(html).toContain('w-full h-auto max-w-full')
    expect(html).toContain('overflow-x-clip')
  })
})
