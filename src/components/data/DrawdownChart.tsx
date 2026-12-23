import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * 「高値から、どれだけ下にいたか」の図（データのページ共通の部品、FI_project #225）。
 * 外のグラフのライブラリは使わず SVG で描く。
 * - 見えたら1回だけ約9秒で動き、「もう一度見る」で動き直す
 * - 動き終わったら、指・マウスでなぞった月の数字を出す
 * - prefers-reduced-motion なら最初から動き終わった形
 * - 最初の描画（prerender の HTML）は動き終わった形
 */

export type DrawdownLabel = {
  /** 月の番号（series の添字） */
  index: number
  name: string
  /** 名前の横ずらし（px） */
  dx?: number
  /** 赤で強調する */
  emphasis?: boolean
}

type Props = {
  /** 月ごとの最高値からの下げ（%、0 以下） */
  series: number[]
  /** series[0] の年（1月始まり） */
  startYear: number
  labels: DrawdownLabel[]
  ariaLabel: string
  svgLabel: string
  /** 目盛りに出す年 */
  yearTicks: number[]
}

const HEIGHT = 330
const PAD = { l: 40, r: 14, t: 12, b: 26 }
const DURATION_MS = 9000
const Y_RANGE = 72

function monthName(startYear: number, i: number): string {
  return `${startYear + Math.floor(i / 12)}年${(i % 12) + 1}月`
}

export default function DrawdownChart({
  series,
  startYear,
  labels,
  ariaLabel,
  svgLabel,
  yearTicks,
}: Props) {
  const n = series.length
  const last = n - 1
  const [width, setWidth] = useState(640)
  const [k, setK] = useState(last)
  const [cursor, setCursor] = useState<number | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const raf = useRef(0)
  const played = useRef(false)

  const play = useCallback(() => {
    cancelAnimationFrame(raf.current)
    setCursor(null)
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setK(last)
      return
    }
    let t0: number | undefined
    const f = (t: number) => {
      t0 ??= t
      const v = Math.min(last, Math.floor(((t - t0) / DURATION_MS) * last))
      setK(v)
      if (v < last) raf.current = requestAnimationFrame(f)
    }
    raf.current = requestAnimationFrame(f)
  }, [last])

  useEffect(() => {
    const el = svgRef.current
    if (!el) return
    const measure = () => setWidth(el.clientWidth || 640)
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    let io: IntersectionObserver | undefined
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (e) => {
          if (e[0].isIntersecting && !played.current) {
            played.current = true
            play()
          }
        },
        { threshold: 0.6 },
      )
      io.observe(el)
    }
    return () => {
      ro.disconnect()
      io?.disconnect()
      cancelAnimationFrame(raf.current)
    }
  }, [play])

  const W = width
  const x = (j: number) => PAD.l + ((W - PAD.l - PAD.r) * j) / last
  const y = (v: number) => PAD.t + ((HEIGHT - PAD.t - PAD.b) * -v) / Y_RANGE
  const done = k >= last
  const c = cursor ?? k

  let path = ''
  for (let j = 0; j <= k; j++) path += `L${x(j).toFixed(1)} ${y(series[j]).toFixed(1)}`

  const onMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!done) return
    const q = e.currentTarget.getBoundingClientRect()
    const j = Math.round(((e.clientX - q.left - PAD.l) / (q.width - PAD.l - PAD.r)) * last)
    setCursor(Math.max(0, Math.min(last, j)))
  }

  const dd = series[c]
  const deep = dd <= -15

  return (
    <figure className="my-8 not-prose" aria-label={ariaLabel}>
      <p className="font-bold text-gray-800">高値から、どれだけ下にいたか</p>
      <div className="flex justify-between items-baseline gap-2 whitespace-nowrap">
        <b className="text-lg text-gray-800">{monthName(startYear, c)}</b>
        <span
          className="text-2xl font-extrabold tabular-nums"
          style={{ color: deep ? '#c81e1e' : '#0f172a' }}
        >
          {dd < 0 ? `高値から −${(-dd).toFixed(1)}%` : '最高値を更新'}
        </span>
      </div>
      <svg
        ref={svgRef}
        role="img"
        aria-label={svgLabel}
        className="block w-full select-none"
        style={{ height: HEIGHT, touchAction: 'pan-y' }}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setCursor(null)}
      >
        {[0, -20, -40, -60].map((v) => (
          <g key={v}>
            <line
              x1={PAD.l}
              x2={W - PAD.r}
              y1={y(v)}
              y2={y(v)}
              stroke={v ? '#e2e8f0' : '#64748b'}
            />
            <text x={PAD.l - 6} y={y(v) + 5} textAnchor="end" fontSize={13} fill="#5b6675">
              {v ? `−${-v}%` : '高値'}
            </text>
          </g>
        ))}
        {yearTicks.map((Y) => (
          <text
            key={Y}
            x={x((Y - startYear) * 12)}
            y={HEIGHT - 6}
            textAnchor="middle"
            fontSize={13}
            fill="#5b6675"
          >
            {Y}
          </text>
        ))}
        <path d={`M${x(0)} ${y(0)}${path}L${x(k)} ${y(0)}Z`} fill="#a9c5fb" />
        <path
          d={`M${path.slice(1)}`}
          fill="none"
          stroke="#155dfc"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {labels.map((l) => {
          if (k < l.index + 3) return null
          const yy = y(series[l.index]) + 17
          const a = x(l.index) + (l.dx ?? 0)
          const col = l.emphasis ? '#c81e1e' : '#0f172a'
          const common = {
            textAnchor: 'middle' as const,
            fontSize: 13,
            fill: col,
            stroke: '#fff',
            strokeWidth: 4,
            paintOrder: 'stroke' as const,
          }
          return (
            <g key={l.index}>
              <text x={a} y={yy} fontWeight={700} {...common}>
                {l.name}
              </text>
              <text x={a} y={yy + 16} {...common}>
                {`−${-series[l.index]}%`}
              </text>
            </g>
          )
        })}
        <line
          x1={x(c)}
          x2={x(c)}
          y1={y(0)}
          y2={HEIGHT - PAD.b}
          stroke="#94a3b8"
          strokeDasharray="3 4"
        />
        <circle cx={x(c)} cy={y(series[c])} r={5} fill="#155dfc" stroke="#fff" strokeWidth={2} />
      </svg>
      <figcaption className="flex justify-between items-center gap-3">
        <span className="text-sm text-gray-600">グラフを指でなぞると、その月の数字が出ます。</span>
        <button
          type="button"
          onClick={play}
          className="flex-none min-h-[44px] px-[18px] rounded-full border border-slate-400 bg-white text-gray-900 font-bold text-[15px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-slate-900 focus-visible:outline-offset-2"
        >
          もう一度見る
        </button>
      </figcaption>
    </figure>
  )
}
