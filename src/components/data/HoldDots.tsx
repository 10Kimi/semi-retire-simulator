import { useId, useState } from 'react'
import { HOLD_YEARS, losersOf100 } from '../../pages/data/holdYears'
import { useMovie } from './useMovie'

/**
 * 100人の丸（2本目、FI_project #232）。赤が、入れたお金より減っていた人。
 * - まとめて買う（mode='lump'）：1→15年、積立（'dca'）：1→18年まで、見えたら1回だけ動く（330ms ごとに1年）
 * - つまみ（1〜30年）に触ると、その年数の形になる
 * - prefers-reduced-motion・prerender は最初から 15年／18年（動き終わった形）
 * - 図の代わりの文に、1・5・10・15・18・20年の割合を入れる（prerender の HTML に残る）
 */

type Mode = 'lump' | 'dca'

const STEP_MS = 330
const END: Record<Mode, number> = { lump: 15, dca: 18 }
const SAMPLE_YEARS = [1, 5, 10, 15, 18, 20]

/** 丸の並び（どの丸を赤にするかの順。固定） */
const ORDER = [...Array(100).keys()].sort((a, b) => ((a * 37) % 101) - ((b * 37) % 101))
const RANK: number[] = []
ORDER.forEach((dot, rank) => {
  RANK[dot] = rank
})

export function altText(mode: Mode): string {
  const who = mode === 'lump' ? 'まとめて買った' : '毎月積み立てた'
  const parts = SAMPLE_YEARS.map((y) => `${y}年は${HOLD_YEARS[y - 1][mode].lossPct.toFixed(1)}%`)
  return `図の代わりの文：${who}100人のうち、元本割れした人の割合。${parts.join('、')}。`
}

export default function HoldDots({ mode, ariaLabel }: { mode: Mode; ariaLabel: string }) {
  const end = END[mode]
  const rid = useId()
  const [manual, setManual] = useState<number | null>(null)
  const { p, ref } = useMovie<HTMLElement>((end - 1) * STEP_MS, 0.7)
  const years = manual ?? 1 + Math.round(p * (end - 1))
  const k = losersOf100(HOLD_YEARS[years - 1][mode].lossPct)

  return (
    <figure ref={ref} className="my-8" aria-label={ariaLabel}>
      <div className="flex justify-between items-baseline font-extrabold leading-[1.3] mb-[14px]">
        <b className="text-[30px]">{years}年</b>
        <span className={`text-2xl tabular-nums ${k ? 'text-[#c81e1e]' : 'text-[#155dfc]'}`}>元本割れ {k}人</span>
      </div>
      <div aria-hidden="true" className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[5px]">
        {Array.from({ length: 100 }, (_, i) => (
          <i
            key={i}
            className={`block aspect-square rounded-full transition-colors duration-[250ms] ${
              RANK[i] < k ? 'bg-[#c81e1e]' : 'bg-[#a9c5fb]'
            }`}
          />
        ))}
      </div>
      <input
        id={`${rid}-range`}
        type="range"
        min={1}
        max={30}
        step={1}
        value={years}
        aria-label="持つ年数"
        aria-valuetext={`${years}年、元本割れ${k}人`}
        onChange={(e) => setManual(Number(e.target.value))}
        className="block w-full h-12 mt-[14px] mb-0 accent-[#155dfc]"
      />
      <div className="flex justify-between text-sm text-[#5b6675]">
        <span>1年</span>
        <span>10年</span>
        <span>20年</span>
        <span>30年</span>
      </div>
      <p className="sr-only">{altText(mode)}</p>
    </figure>
  )
}
