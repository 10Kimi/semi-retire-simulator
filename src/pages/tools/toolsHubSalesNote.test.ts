import { describe, it, expect } from 'vitest'
import { salesNote } from './ToolsHubPage'
import { SALES_START, salesStartLabel, isOnSale } from '../../lib/salesPhase'

describe('/tools の有料ツールの注記（FI_project #245）', () => {
  it('販売前は受付の開始日つき、販売後は日付なし', () => {
    expect(isOnSale(SALES_START - 1)).toBe(false)
    expect(isOnSale(SALES_START)).toBe(true)
    const before = salesNote(isOnSale(SALES_START - 1))
    const after = salesNote(isOnSale(SALES_START))
    expect(before).toBe(
      '※ 有料ツールは「お金の仕組み化プログラム」に含まれます。受付は2027年1月1日に始まります。',
    )
    expect(after).toBe('※ 有料ツールは「お金の仕組み化プログラム」に含まれます。')
  })

  it('日付は SALES_START から作る（日本時間）', () => {
    expect(salesStartLabel()).toBe('2027年1月1日')
  })
})
