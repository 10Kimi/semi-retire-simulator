import { describe, expect, it } from 'vitest'
import { DRAWDOWN_JPY, DRAWDOWN_START_YEAR } from './drawdownBouraku'

describe('3本目のデータのページの図のデータ', () => {
  it('1971年1月〜2026年11月の671か月', () => {
    expect(DRAWDOWN_JPY).toHaveLength(671)
    expect(DRAWDOWN_START_YEAR).toBe(1971)
  })

  it('いちばん深いのは 2009年3月の −58.4%', () => {
    const min = Math.min(...DRAWDOWN_JPY)
    expect(min).toBe(-58.4)
    expect(DRAWDOWN_JPY.indexOf(min)).toBe((2009 - 1971) * 12 + 2)
  })

  it('最高値を更新した月は 183か月（27.3%）', () => {
    const n = DRAWDOWN_JPY.filter((v) => v === 0).length
    expect(n).toBe(183)
    expect(((n / 671) * 100).toFixed(1)).toBe('27.3')
  })

  it('最後の月は 2026年11月、値は 0 以下', () => {
    expect(DRAWDOWN_JPY.every((v) => v <= 0)).toBe(true)
  })
})
