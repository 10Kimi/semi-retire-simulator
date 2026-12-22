import { useCallback, useEffect, useRef, useState } from 'react'
import { WARIAI } from '../../pages/data/kabuWariai'
import { shouldAnimate, useInView, useTween } from './useMotion'

/**
 * 株の割合のつまみと、リーマンのときの1,000万円の線（FI_project #229）。
 * - つまみ：0〜100%、10刻み、高さ44px。見えたら1回だけ 100%→50% に動く。触ったら自動の動きを止める
 * - 線は 2007年6月〜2014年12月（91か月）。うすい線は株100%
 * - prefers-reduced-motion・prerender は最初から 50%（動き終わった形）
 */

const START = 50
const W = 360
const H = 250
const L = 58
const R = 10
const T = 12
const B = 26
const LOW_MONTH = 21 // 2009年3月
const man = (n: number) => `${n.toLocaleString('ja-JP')}万円`

const x = (i: number, n: number) => L + ((W - L - R) * i) / (n - 1)
const y = (v: number) => T + (H - T - B) * (1 - (v - 300) / 1300)
const path = (a: number[]) =>
  a.map((v, i) => `${i ? 'L' : 'M'}${x(i, a.length).toFixed(1)} ${y(Math.min(v, 1600)).toFixed(1)}`).join('')

export function weightLabel(w: number): string {
  if (w === 0) return '全部現金'
  if (w === 100) return '全部株'
  return `株${w / 10}割・現金${10 - w / 10}割`
}

export default function WariaiSlider() {
  const [w, setW] = useState(START)
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined)
  const played = useRef(false)

  const stop = useCallback(() => clearInterval(timer.current), [])

  const play = useCallback(() => {
    if (played.current || !shouldAnimate()) return
    played.current = true
    let v = 100
    setW(v)
    timer.current = setInterval(() => {
      v -= 10
      setW(v)
      if (v <= START) clearInterval(timer.current)
    }, 900)
  }, [])

  useEffect(() => () => clearInterval(timer.current), [])
  const ref = useInView<HTMLElement>(play, () => {}, 0.7)

  const d = WARIAI[w]
  const line = useTween(d.line, 260)
  const full = WARIAI[100].line
  const n = full.length
  const lowV = line[LOW_MONTH]
  const label = weightLabel(w)

  return (
    <figure ref={ref} className="my-6 not-prose" aria-label="株の割合ごとに、リーマンのとき1,000万円がどう動いたか">
      <p className="m-0 font-bold text-gray-800">あなたなら、どこまで減っても売らずにいられますか？</p>
      <p className="mt-1.5 mb-0 text-[26px] font-extrabold leading-snug text-gray-800">{label}</p>
      <label className="block text-sm text-slate-600" htmlFor="wariai-range">
        つまみを動かすと、株の割合が変わります
      </label>
      <input
        id="wariai-range"
        type="range"
        min={0}
        max={100}
        step={10}
        value={w}
        aria-valuetext={`${label}、いちばん減ったとき${man(d.low)}`}
        onChange={(e) => {
          stop()
          played.current = true
          setW(Number(e.target.value))
        }}
        className="block w-full h-11 m-0 accent-blue-600"
      />
      <div className="flex justify-between text-sm text-slate-600">
        <span>全部現金</span>
        <span>半分ずつ</span>
        <span>全部株</span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="2007年6月から2014年12月までの、1,000万円の動き"
        className="block w-full h-auto max-w-full"
      >
        {[400, 700, 1000, 1300].map((v) => (
          <g key={v}>
            <line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke={v === 1000 ? '#64748b' : '#e2e8f0'} />
            <text x={L - 6} y={y(v) + 5} textAnchor="end" fontSize="13" fill="#5b6675">
              {v.toLocaleString()}万
            </text>
          </g>
        ))}
        {(
          [
            [2008, 7],
            [2010, 31],
            [2012, 55],
            [2014, 79],
          ] as const
        ).map(([yr, i]) => (
          <text key={yr} x={x(i, n)} y={H - 6} textAnchor="middle" fontSize="13" fill="#5b6675">
            {yr}年
          </text>
        ))}
        <path d={path(full)} fill="none" stroke="#cbd5e1" strokeWidth="2" />
        <path d={path(line)} fill="none" stroke="#155dfc" strokeWidth="3" strokeLinejoin="round" />
        {lowV < 995 && (
          <>
            <circle cx={x(LOW_MONTH, n)} cy={y(lowV)} r="6" fill="#c81e1e" stroke="#fff" strokeWidth="2" />
            <text
              x={x(LOW_MONTH, n) + 12}
              y={y(lowV) + (lowV < 480 ? -6 : 18)}
              fontSize="16"
              fontWeight="700"
              fill="#c81e1e"
              stroke="#fff"
              strokeWidth="4"
              paintOrder="stroke"
            >
              {man(Math.round(lowV))}
            </text>
          </>
        )}
      </svg>
      <p className="mt-3.5 mb-1 font-bold text-gray-800">2007年6月の1,000万円は、いくらになった？</p>
      <dl className="mb-2.5">
        <div className="flex justify-between items-baseline gap-3 border-t border-gray-200 py-2 leading-normal">
          <dt className="text-[15px]">
            いちばん減ったとき
            <br />
            <span className="text-sm text-slate-600">2009年3月</span>
          </dt>
          <dd className={`m-0 text-[21px] font-extrabold whitespace-nowrap tabular-nums ${d.low < 1000 ? 'text-red-700' : ''}`}>
            {w ? man(d.low) : '減らない'}
          </dd>
        </div>
        <div className="flex justify-between items-baseline gap-3 border-t border-gray-200 py-2 leading-normal">
          <dt className="text-[15px]">
            売らずに続けた人の今
            <br />
            <span className="text-sm text-slate-600">2026年11月</span>
          </dt>
          <dd className="m-0 text-[21px] font-extrabold whitespace-nowrap tabular-nums">{man(d.now)}</dd>
        </div>
      </dl>
      <p className="text-sm text-slate-600 leading-relaxed">
        青い線が、選んだ割合の1,000万円の動き。うすい線は、全部を株で持っていた場合。残りは利息0の現金で、毎月、元の割合に戻しています。
      </p>
    </figure>
  )
}
