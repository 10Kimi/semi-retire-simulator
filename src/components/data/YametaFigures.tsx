import { COVID, KEEP_LINE, LEHMAN, LINE_X0, LINE_X1 } from '../../pages/data/bourakuYametaLine'
import { useMovie } from './useMovie'

/**
 * 1本目の新しい2つの図（FI_project #234）。SVG だけで作る。見本は 集客/下書き/データのページ1_見本.html
 * - 続けた人と降りた人の線：約8秒、見えたら1回。降りた人はリーマン・コロナの底から横ばい
 * - 雪玉3つ：面積＝資産額、中の灰色＝入れたお金。順番にふくらむ、見えたら1回
 * prefers-reduced-motion・prerender では、useMovie が最初から動き終わった形（p=1）にする。
 */

const RED = '#c81e1e'
const GRAY = '#64748b'
const BLUE = '#155dfc'

const fmt = (n: number) => n.toFixed(1)

/** x までの「続けた人」の線。最後の点は線の上を補間する */
function keepUntil(x: number): string {
  const pts: string[] = []
  for (let i = 0; i < KEEP_LINE.length; i++) {
    const [px, py] = KEEP_LINE[i]
    if (px <= x) {
      pts.push(`${fmt(px)},${fmt(py)}`)
      continue
    }
    const [qx, qy] = KEEP_LINE[i - 1] ?? [px, py]
    const k = (x - qx) / (px - qx)
    pts.push(`${fmt(x)},${fmt(qy + (py - qy) * k)}`)
    break
  }
  return 'M' + pts.join('L')
}

/** 2000年1月から毎月3万円。続けた人と、途中で降りた人 */
export function KeepStopLines() {
  const { p, ref } = useMovie<HTMLDivElement>(8000, 0.6)
  const x = LINE_X0 + (LINE_X1 - LINE_X0) * p
  const done = p >= 1
  const stopLine = (s: { x: number; y: number }, color: string) =>
    x > s.x && (
      <>
        <path d={`M${s.x},${s.y}L${fmt(Math.min(x, LINE_X1))},${s.y}`} stroke={color} strokeWidth="3" fill="none" />
        <circle cx={s.x} cy={s.y} r="5" fill={color} />
      </>
    )
  return (
    <figure className="my-8" aria-label="2000年1月から毎月3万円を積み立てた人の、続けた場合と途中で降りた場合">
      <div ref={ref}>
        <svg viewBox="0 0 340 290" className="block w-full h-auto">
          <line x1="8" x2="234" y1="262" y2="262" stroke="#cbd5e1" />
          <path d={keepUntil(x)} fill="none" stroke={BLUE} strokeWidth="3.2" strokeLinejoin="round" />
          {stopLine(LEHMAN, RED)}
          {stopLine(COVID, GRAY)}
          <g fontWeight="700" style={{ opacity: done ? 1 : 0, transition: 'opacity .5s' }}>
            <text x="241" y="36" fontSize="13" fill={BLUE}>続けた人</text>
            <text x="241" y="54" fontSize="16" fontWeight="800" fill={BLUE}>8,558万円</text>
            <text x="241" y="206" fontSize="13" fill="#475569">コロナで</text>
            <text x="241" y="224" fontSize="16" fontWeight="800" fill="#475569">1,783万円</text>
            <text x="241" y="240" fontSize="13" fill={RED}>リーマンで</text>
            <text x="241" y="258" fontSize="16" fontWeight="800" fill={RED}>205万円</text>
          </g>
          <text x="92.2" y="282" textAnchor="middle" fontSize="12" fill="#5b6675">2010年</text>
          <text x="176.4" y="282" textAnchor="middle" fontSize="12" fill="#5b6675">2020年</text>
        </svg>
      </div>
      <p className="sr-only">
        図の代わりの文：2000年1月から毎月3万円を積み立てた人。ずっと続けた人は2026年11月に8,558万円。コロナの底で降りた人は1,783万円、リーマンの底で降りた人は205万円で、それぞれ底から横ばいのまま。
      </p>
    </figure>
  )
}

// ---------- 雪玉 ----------

const BALLS = [
  { cx: 44, cy: 151.7, r: 18.3, inner: 17.3, label: '13年後', gain: '+54万円' },
  { cx: 142, cy: 133.0, r: 37.0, inner: 21.5, label: '20年後', gain: '+1,424万円' },
  { cx: 258, cy: 96.0, r: 74.0, inner: 24.9, label: '約27年後', gain: '+7,589万円' },
]
const SNOW_MS = 3800
const ease = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : (1 - Math.cos(Math.PI * t)) / 2)

/** 資産額を雪玉の大きさで。順番にふくらむ（0.9秒おき） */
export function Snowballs() {
  const { p, ref } = useMovie<HTMLDivElement>(SNOW_MS, 0.6)
  const t = p * SNOW_MS
  return (
    <figure
      className="my-8"
      aria-label="資産額を雪だるまの大きさで表した図。増えた額は、13年後に54万円、20年後に1,424万円、約27年後に7,589万円"
    >
      <div ref={ref}>
        <svg viewBox="0 0 340 226" className="block w-full h-auto">
          <line x1="4" x2="336" y1="170" y2="170" stroke="#cbd5e1" />
          {BALLS.map((b, i) => {
            const s = p >= 1 ? 1 : ease((t - i * 900) / (900 + i * 500))
            return (
              <g key={b.label}>
                <g transform={`translate(${b.cx} 170) scale(${s.toFixed(3)}) translate(${-b.cx} -170)`}>
                  <circle cx={b.cx} cy={b.cy} r={b.r} fill="#bfd4ff" stroke={BLUE} strokeWidth="2" />
                  <circle cx={b.cx} cy={b.cy} r={b.inner} fill={GRAY} />
                </g>
                <text x={b.cx} y="192" textAnchor="middle" fontSize="14" fontWeight="700" fill="#0f172a">
                  {b.label}
                </text>
                <text x={b.cx} y="216" textAnchor="middle" fontSize="17" fontWeight="800" fill={BLUE}>
                  {b.gain}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <p className="sr-only">
        図の代わりの文：資産額を雪玉の大きさで表した図。始めてから増えた額は、13年後に54万円、20年後に1,424万円、約27年後に7,589万円。
      </p>
    </figure>
  )
}
