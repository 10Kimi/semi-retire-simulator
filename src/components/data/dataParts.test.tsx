import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Conclusion, DataH2, DataHero, DotList, Mark } from './DataParts'
import TwoBars from './TwoBars'

// FI_project #230：データのページの共通の部品。色・形が見本どおりであること
describe('データのページの共通の部品', () => {
  it('タイトルの帯：青 #0f3fbf、白い文字、質問だけ黄色 #ffe08a、h1 は1つ', () => {
    const h = renderToStaticMarkup(<DataHero lead="リバランスって、" question="本当に必要？" sub="説明" note="注" />)
    expect(h).toContain('#0f3fbf')
    expect(h).toContain('#ffe08a')
    expect(h.split('<h1').length - 1).toBe(1)
    expect(h).toContain('text-white')
  })
  it('先に結論：番号つき（ol）、章の見出しは左に青い線、マーカーは行ごとに付く', () => {
    expect(renderToStaticMarkup(<Conclusion items={['a', 'b']} />)).toContain('<ol')
    expect(renderToStaticMarkup(<DataH2>x</DataH2>)).toContain('border-l-[6px]')
    const m = renderToStaticMarkup(<Mark>x</Mark>)
    expect(m).toContain('#ffe26b')
    expect(m).toContain('box-decoration-break:clone')
  })
  it('青い丸の箇条書き', () => {
    const h = renderToStaticMarkup(<DotList items={['a', 'b']} />)
    expect(h.split('rounded-full').length - 1).toBe(2)
  })
  it('2人の棒グラフ：合計・株の%・名前・やり方。減った額は出す・出さないを選べる', () => {
    const people = [
      { name: 'Aさん', how: 'リバランスなし', stock: 3520, cash: 400, loss: ['−2,060万円', '（−52%）'] as [string, string] },
      { name: 'Bさん', how: '年1回リバランス', stock: 1821, cash: 1214 },
    ]
    const off = renderToStaticMarkup(<TwoBars people={people} scale={0.05} />)
    expect(off).toContain('3,920万円')
    expect(off).toContain('株 90%')
    expect(off).toContain('株 60%')
    expect(off).not.toContain('#c81e1e')
    const on = renderToStaticMarkup(<TwoBars people={people} scale={0.05} showLoss />)
    expect(on).toContain('−2,060万円')
    expect(on).toContain('#c81e1e')
  })
})
