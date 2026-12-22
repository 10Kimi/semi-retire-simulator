import { useCallback, useEffect, useRef, useState } from 'react'
import {
  HOLD_YEARS,
  investedAmount,
  losersOf100,
  TABLE_YEARS,
} from '../../pages/data/holdYears'

/**
 * 「始めた月がちがう100人のうち、負けた人」の図（FI_project #226）。
 * - 100個の丸。赤が、入れたお金より減っていた人
 * - つまみ（1〜30年）と、一括／積立の切り替え
 * - 見えたら1回だけ1年→20年へ動く。つまみに触ったら自動の動きを止める
 * - prefers-reduced-motion なら最初から20年。最初の描画（prerender）も20年・一括
 * - 数字は小さい表（details）にも文字で入る
 */

type Mode = 'lump' | 'dca'

const START = 20
const STEP_MS = 420

/** 丸の並び（どの丸を赤にするかの順。固定） */
const ORDER = [...Array(100).keys()].sort((a, b) => ((a * 37) % 101) - ((b * 37) % 101))
const RANK: number[] = []
ORDER.forEach((dot, rank) => {
  RANK[dot] = rank
})

const man = (n: number) => `${n.toLocaleString('ja-JP')}万円`

function lossText(pct: number, k: number): string {
  if (k === 0) return '負けた人は0人'
  return `${pct < 1 ? '1人未満' : `${k}人`}が負け（${pct.toFixed(1)}%）`
}

export default function HoldYearsChart() {
  const [years, setYears] = useState(START)
  const [mode, setMode] = useState<Mode>('lump')
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  const rootRef = useRef<HTMLElement>(null)
  const played = useRef(false)

  const stop = useCallback(() => {
    clearInterval(timer.current)
  }, [])

  const play = useCallback(() => {
    clearInterval(timer.current)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setYears(START)
      return
    }
    let n = 1
    setYears(1)
    timer.current = setInterval(() => {
      n += 1
      setYears(n)
      if (n >= START) clearInterval(timer.current)
    }, STEP_MS)
  }, [])

  useEffect(() => {
    const el = rootRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (e) => {
        if (e[0].isIntersecting && !played.current) {
          played.current = true
          play()
        }
      },
      { threshold: 0.8 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearInterval(timer.current)
    }
  }, [play])

  const row = HOLD_YEARS[years - 1][mode]
  const paid = investedAmount(mode, years)
  const k = losersOf100(row.lossPct)
  const text = lossText(row.lossPct, k)

  const choose = (m: Mode) => {
    setMode(m)
    play()
  }

  const toggle = (m: Mode, label: string) => (
    <button
      type="button"
      aria-pressed={mode === m}
      onClick={() => choose(m)}
      className={`min-h-[44px] px-4 rounded-full border text-[15px] font-bold ${
        mode === m
          ? 'bg-slate-900 text-white border-slate-900'
          : 'bg-white text-slate-900 border-slate-400'
      } focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-slate-900`}
    >
      {label}
    </button>
  )

  return (
    <figure
      ref={rootRef}
      className="my-6 not-prose"
      aria-label="持った年数ごとに、100人のうち何人が負けたか"
    >
      <p className="mb-2 font-bold text-gray-800">いろいろな月に買った人を100人とすると、負けたのは何人？</p>
      <div className="flex flex-wrap gap-2 mt-1 mb-2.5">
        {toggle('lump', '1,000万円を一括')}
        {toggle('dca', '毎月3万円の積立')}
      </div>
      <div className="flex flex-wrap justify-between items-baseline gap-x-2">
        <b className="text-[26px] font-extrabold text-gray-800">{years}年持つと</b>
        <span
          className={`text-xl font-bold tabular-nums ${k ? 'text-red-700' : 'text-blue-600'}`}
        >
          {text}
        </span>
      </div>
      <div
        aria-hidden="true"
        className="grid grid-cols-[repeat(20,minmax(0,1fr))] gap-[5px] mt-3.5 mb-1.5"
      >
        {Array.from({ length: 100 }, (_, i) => (
          <i
            key={i}
            className={`block aspect-square rounded-full transition-colors duration-200 ${
              RANK[i] < k ? 'bg-red-700' : 'bg-[#a9c5fb]'
            }`}
          />
        ))}
      </div>
      <label className="block text-sm text-slate-600" htmlFor="hold-years-range">
        つまみを動かすと、持つ年数が変わります
      </label>
      <input
        id="hold-years-range"
        type="range"
        min={1}
        max={30}
        step={1}
        value={years}
        aria-valuetext={`${years}年、${k ? `負けた人は${k}人` : '負けた人は0人'}`}
        onChange={(e) => {
          stop()
          setYears(Number(e.target.value))
        }}
        className="block w-full h-11 m-0 accent-blue-600"
      />
      <div className="flex justify-between text-sm text-slate-600">
        <span>1年</span>
        <span>10年</span>
        <span>20年</span>
        <span>30年</span>
      </div>
      <p className="mt-3 mb-1 font-bold text-gray-800">
        {mode === 'dca'
          ? `毎月3万円、${years}年で入れた${man(paid)}は、いくらになった？`
          : `1,000万円は、${years}年後にいくらになった？`}
      </p>
      <dl className="mb-2.5">
        <div className="flex justify-between items-baseline gap-3 border-t border-gray-200 py-2 leading-normal">
          <dt className="text-[15px]">
            {mode === 'dca' ? 'いちばん運の悪い月に始めた人' : 'いちばん運の悪い月に買った人'}
          </dt>
          <dd
            className={`m-0 text-[21px] font-extrabold whitespace-nowrap tabular-nums ${
              row.worst < paid ? 'text-red-700' : ''
            }`}
          >
            {man(row.worst)}
          </dd>
        </div>
        <div className="flex justify-between items-baseline gap-3 border-t border-gray-200 py-2 leading-normal">
          <dt className="text-[15px]">成績がちょうど真ん中の人</dt>
          <dd
            className={`m-0 text-[21px] font-extrabold whitespace-nowrap tabular-nums ${
              row.median < paid ? 'text-red-700' : ''
            }`}
          >
            {man(row.median)}
          </dd>
        </div>
      </dl>
      <p className="text-sm text-slate-600 leading-relaxed">
        赤い丸が、入れたお金より減っていた人です。「ちょうど真ん中の人」は、全員を成績のいい順に並べたとき、真ん中に来る人です。
      </p>
      <details className="mt-2">
        <summary className="min-h-[44px] flex items-center cursor-pointer text-[15px] font-bold text-blue-600">
          数字の表で見る
        </summary>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <caption className="sr-only">
              持った年数ごとの、負けた割合・いちばん運の悪い月の金額・成績がちょうど真ん中の人の金額（円建て）
            </caption>
            <thead>
              <tr className="bg-gray-100 text-left">
                <th scope="col" className="border border-gray-300 px-2 py-1.5">
                  持った年数
                </th>
                <th scope="col" className="border border-gray-300 px-2 py-1.5">
                  一括：負けた割合
                </th>
                <th scope="col" className="border border-gray-300 px-2 py-1.5">
                  一括：いちばん運の悪い月に買った人（入れたお金 1,000万円）
                </th>
                <th scope="col" className="border border-gray-300 px-2 py-1.5">
                  一括：成績がちょうど真ん中の人
                </th>
                <th scope="col" className="border border-gray-300 px-2 py-1.5">
                  積立：負けた割合
                </th>
                <th scope="col" className="border border-gray-300 px-2 py-1.5">
                  積立：いちばん運の悪い月に始めた人
                </th>
                <th scope="col" className="border border-gray-300 px-2 py-1.5">
                  積立：成績がちょうど真ん中の人
                </th>
              </tr>
            </thead>
            <tbody>
              {TABLE_YEARS.map((y) => {
                const r = HOLD_YEARS[y - 1]
                return (
                  <tr key={y}>
                    <th scope="row" className="border border-gray-300 px-2 py-1.5 text-left">
                      {y}年
                    </th>
                    <td className="border border-gray-300 px-2 py-1.5">{r.lump.lossPct.toFixed(1)}%</td>
                    <td className="border border-gray-300 px-2 py-1.5">{man(r.lump.worst)}</td>
                    <td className="border border-gray-300 px-2 py-1.5">{man(r.lump.median)}</td>
                    <td className="border border-gray-300 px-2 py-1.5">{r.dca.lossPct.toFixed(1)}%</td>
                    <td className="border border-gray-300 px-2 py-1.5">
                      {man(r.dca.worst)}（入れたお金 {man(investedAmount('dca', y))}）
                    </td>
                    <td className="border border-gray-300 px-2 py-1.5">{man(r.dca.median)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  )
}
