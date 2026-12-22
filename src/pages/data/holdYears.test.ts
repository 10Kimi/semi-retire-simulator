import { describe, expect, it } from 'vitest'
import { GROWTH, HOLD_YEARS, investedAmount, losersOf100, TABLE_YEARS } from './holdYears'

describe('2本目のデータのページの図のデータ（計算の文書と一致）', () => {
  it('1〜30年の30行', () => {
    expect(HOLD_YEARS).toHaveLength(30)
  })

  it('一括15年は負け0%', () => {
    expect(HOLD_YEARS[14].lump.lossPct).toBe(0)
    expect(losersOf100(HOLD_YEARS[14].lump.lossPct)).toBe(0)
    expect(HOLD_YEARS[13].lump.lossPct).toBe(1.2)
  })

  it('積立15年は負け5.5%、いちばん悪いのは449万円', () => {
    expect(HOLD_YEARS[14].dca.lossPct).toBe(5.5)
    expect(HOLD_YEARS[14].dca.worst).toBe(449)
    expect(investedAmount('dca', 15)).toBe(540)
  })

  it('積立は18年から0%（17年は0.6%）', () => {
    expect(HOLD_YEARS[16].dca.lossPct).toBe(0.6)
    expect(HOLD_YEARS[17].dca.lossPct).toBe(0)
    for (let y = 18; y <= 30; y++) expect(HOLD_YEARS[y - 1].dca.lossPct).toBe(0)
  })

  it('一括1年は29.7%（30人）、10年は8.2%（8人）', () => {
    expect(losersOf100(HOLD_YEARS[0].lump.lossPct)).toBe(30)
    expect(losersOf100(HOLD_YEARS[9].lump.lossPct)).toBe(8)
    expect(HOLD_YEARS[9].dca.lossPct).toBe(7.4)
  })

  it('0%超は最低1人（17年の積立 0.6% は1人）', () => {
    expect(losersOf100(0.6)).toBe(1)
  })

  it('増えるのは後半：10・20・30年の積立の真ん中', () => {
    expect(GROWTH.map((g) => [g.invested, g.median, g.gain])).toEqual([
      [360, 641, 281],
      [720, 1936, 1216],
      [1080, 5317, 4237],
    ])
  })

  it('表に載せる年数は 1・3・5・10・15・20・30', () => {
    expect(TABLE_YEARS).toEqual([1, 3, 5, 10, 15, 20, 30])
  })
})
