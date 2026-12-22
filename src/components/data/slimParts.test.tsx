import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { Conclusion, DataH2, DotList } from './DataParts'
import { AgeBand, BigPair, Fold, HBars, SP, SS, agePct } from './SlimParts'

// FI_project #232：2・3・6本目の共通の部品。見本の数字・色・余白どおりであること
describe('2・3・6本目の共通の部品', () => {
  it('余白の設定は slim を付けたときだけかかる（8本目とほかのページは変わらない）', () => {
    expect(renderToStaticMarkup(<DataH2 slim>x</DataH2>)).toContain('mt-[88px] mb-6')
    expect(renderToStaticMarkup(<DataH2>x</DataH2>)).toContain('mt-[52px] mb-3')
    expect(renderToStaticMarkup(<Conclusion slim items={['a']} />)).toContain('mb-[14px]')
    expect(renderToStaticMarkup(<Conclusion items={['a']} />)).toContain('mb-[10px]')
    expect(renderToStaticMarkup(<DotList slim items={['a']} />)).toContain('mb-[14px]')
    expect(renderToStaticMarkup(<DotList items={['a']} />)).toContain('mb-2')
    expect(renderToStaticMarkup(<SP>x</SP>)).toContain('mb-6 leading-[1.9]')
    expect(renderToStaticMarkup(<SS>x</SS>)).toContain('leading-[1.8]')
  })
  it('横の棒：名前・小さい説明・右に金額。赤は bad、幅は % で入る', () => {
    const h = renderToStaticMarkup(
      <HBars
        rows={[
          { name: 'Aさん', sub: '底で売った', value: '416万円', width: 4.6, tone: 'bad' },
          { name: 'Bさん', sub: '売らずに続けた', value: '9,054万円', width: 100 },
        ]}
      />,
    )
    expect(h).toContain('416万円')
    expect(h).toContain('9,054万円')
    expect(h).toContain('width:4.6%')
    expect(h).toContain('width:100.0%')
    expect(h).toContain('#c81e1e')
    expect(h).toContain('#155dfc')
  })
  it('大きい数字の2つ並び', () => {
    const h = renderToStaticMarkup(<BigPair items={[{ value: '1.8年', label: '真ん中' }, { value: '6.6年', label: 'いちばん長い', red: true }]} />)
    expect(h).toContain('1.8年')
    expect(h).toContain('6.6年')
    expect(h.split('grid-cols-2').length - 1).toBe(1)
  })
  it('年齢の帯：65歳の線は 83.3%、35歳は 11.9%、15年は 35.7%', () => {
    expect(agePct(65).toFixed(1)).toBe('83.3')
    expect(agePct(35).toFixed(1)).toBe('11.9')
    expect(agePct(51).toFixed(1)).toBe('50.0')
    const h = renderToStaticMarkup(
      <AgeBand
        rows={[
          { label: '35歳で始めて15年', startAge: 35, years: 15 },
          { label: '51歳で始めて15年', startAge: 51, years: 15, bad: true, labelRight: 18.7 },
        ]}
      />,
    )
    expect(h).toContain('65歳')
    expect(h).toContain('left:83.3%')
    expect(h).toContain('width:35.7%')
    expect(h).toContain('right:18.7%')
  })
  it('折りたたみは details。閉じていても中身が HTML に入る', () => {
    const h = renderToStaticMarkup(<Fold summary="一覧"><p>中身</p></Fold>)
    expect(h).toContain('<details')
    expect(h).toContain('<summary')
    expect(h).toContain('中身')
  })
})
