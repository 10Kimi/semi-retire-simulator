import { useCallback, useEffect, useRef, useState } from 'react'
import { shouldAnimate, useInView } from './useMotion'

/**
 * 暴落12回の点と、1971〜2026年を行き来する15年の枠（2本目、FI_project #232）。
 * - 枠が約9秒で往復し、中に入った暴落の点が濃く大きくなる
 * - 動かすのは画面に見えている間だけ（見えなくなったら止める）
 * - prefers-reduced-motion・prerender は、枠が左端にある形のまま動かさない
 */

/** 15%以上の下落が始まった年（円建て・12回） */
export const CRASH_YEARS = [1971, 1973, 1976, 1985, 1987, 1990, 1993, 1998, 1999, 2007, 2020, 2025]

const X0 = 10
const X1 = 330
const SPAN = 56 // 1971〜2027（年）
const WINDOW_YEARS = 15
const WIN_W = (WINDOW_YEARS / SPAN) * (X1 - X0)
const PERIOD_MS = 9000

const xOf = (year: number) => X0 + ((year - 1971) / SPAN) * (X1 - X0)

/** 枠の中に入っている暴落の数（枠の左端が x のとき） */
export function crashesInWindow(x: number): number {
  return CRASH_YEARS.filter((y) => xOf(y) >= x && xOf(y) <= x + WIN_W).length
}

export default function CrashWindow() {
  const [x, setX] = useState(X0)
  const raf = useRef(0)
  const on = useRef(false)

  const stop = useCallback(() => {
    on.current = false
    cancelAnimationFrame(raf.current)
  }, [])

  const start = useCallback(() => {
    if (!shouldAnimate() || on.current) return
    on.current = true
    let t0: number | undefined
    const f = (t: number) => {
      t0 ??= t
      const q = ((t - t0) / PERIOD_MS) % 2
      const k = q < 1 ? q : 2 - q
      setX(X0 + (X1 - WIN_W - X0) * k * k * (3 - 2 * k))
      if (on.current) raf.current = requestAnimationFrame(f)
    }
    raf.current = requestAnimationFrame(f)
  }, [])

  useEffect(() => stop, [stop])
  const ref = useInView<SVGSVGElement>(start, stop, 0.5)

  return (
    <figure className="my-8" aria-label="1971年からの暴落12回と、15年の幅">
      <svg
        ref={ref}
        viewBox="0 0 340 118"
        role="img"
        aria-label="1971年から2026年までに、15%以上の下落が12回あった。どの15年の枠にも、暴落が入っている。"
        className="block w-full h-auto max-w-full"
      >
        <rect x={x} y={14} width={WIN_W} height={66} rx={8} fill="#dbe7ff" stroke="#155dfc" strokeWidth={2} />
        <text x={x + WIN_W / 2} y={34} textAnchor="middle" fontSize={14} fontWeight={700} fill="#155dfc">
          15年
        </text>
        <line x1={X0} x2={X1} y1={58} y2={58} stroke="#94a3b8" strokeWidth={2} />
        {CRASH_YEARS.map((yr) => {
          const cx = xOf(yr)
          const inside = cx >= x && cx <= x + WIN_W
          return (
            <circle key={yr} cx={cx.toFixed(1)} cy={58} r={inside ? 8 : 5} fill="#c81e1e" opacity={inside ? 1 : 0.35} />
          )
        })}
        {[1980, 1990, 2000, 2010, 2020].map((yr) => (
          <text key={yr} x={xOf(yr).toFixed(1)} y={106} textAnchor="middle" fontSize={12} fill="#5b6675">
            {yr}年
          </text>
        ))}
      </svg>
      <p className="sr-only">
        図の代わりの文：1971年から2026年までの15%以上の下落は12回（{CRASH_YEARS.join('・')}年に始まった）。15年の枠を1971年から2026年まで動かしても、枠の中に暴落が入らない場所はない。
      </p>
    </figure>
  )
}
