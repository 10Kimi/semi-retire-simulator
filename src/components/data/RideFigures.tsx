import {
  BUY_LINE,
  BUY_TRADES,
  RIDE_LINES,
  TRIO_A,
  TRIO_B,
  TRIO_BOTTOM,
} from '../../pages/data/rebalanceShinaiLines'
import { useMovie } from './useMovie'

/**
 * 8本目の新しい3つの図（FI_project #233）。SVG だけで作る。見本は 集客/下書き/データのページ8_見本.html
 * - 4つの揺れ：止まった図
 * - 3人の線：約8秒、見えたら1回。Cさんはリーマンの底から横ばい
 * - 買う・売る：約6秒、見えたら1回
 * prefers-reduced-motion・prerender では、useMovie が最初から動き終わった形（p=1）にする。
 */

const RED = '#c81e1e'
const GRAY = '#64748b'

/** 点の列を「M x,y L x,y …」にする。値は小数1桁 */
const toPath = (pts: [number, number][]) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join('L')

// ---------- 4つの揺れ ----------

const RIDE_X = (i: number) => 6 + (i / 90) * 328
/** 縦軸は0から（v=0 が下の線 y=112）。−58% が約9割減に見えないように */
export const RIDE_Y = (v: number) => 12 + ((1560 - v) / 1560) * 100

type RideDef = { key: '0' | '20' | '50' | '100'; name: string; sub: string; drop: string; color: string }
const RIDES: RideDef[] = [
  { key: '0', name: '乗らない', sub: '現金だけ', drop: '0%', color: GRAY },
  { key: '20', name: 'ゆるやか', sub: '株2割・現金8割', drop: '−15%', color: '#0f9d76' },
  { key: '50', name: '中くらい', sub: '株5割・現金5割', drop: '−34%', color: '#155dfc' },
  { key: '100', name: '絶叫系', sub: '株100%', drop: '−58%', color: RED },
]

function Ride({ def }: { def: RideDef }) {
  const T = def.key === '0' ? new Array<number>(91).fill(1000) : RIDE_LINES[def.key]
  const d = toPath(T.map((v, i) => [RIDE_X(i), RIDE_Y(v)]))
  const k = T.indexOf(Math.min(...T))
  return (
    <div className="mb-7">
      <p className="m-0 mb-[6px] flex justify-between items-baseline font-bold leading-[1.4]">
        <span>
          {def.name}
          <small className="block text-sm font-normal text-[#5b6675]">{def.sub}</small>
        </span>
        <b className="text-[26px]" style={{ color: def.color }}>
          {def.drop}
        </b>
      </p>
      <svg viewBox="0 0 340 116" aria-hidden="true" className="block w-full h-auto border-b border-slate-200">
        <path d={`${d}L334,112L6,112Z`} fill={def.color} opacity=".13" />
        <path d={d} fill="none" stroke={def.color} strokeWidth="3" strokeLinejoin="round" />
        <circle cx={RIDE_X(k).toFixed(1)} cy={RIDE_Y(T[k]).toFixed(1)} r="6" fill={def.color} stroke="#fff" strokeWidth="2" />
      </svg>
    </div>
  )
}

/** 株の割合ごとの、リーマンのときの上下（いちばん落ちたときの大きさ） */
export function FourRides() {
  return (
    <figure className="my-8" aria-label="株の割合ごとの、リーマンのときの上下">
      <div>
        {RIDES.map((r) => (
          <Ride key={r.key} def={r} />
        ))}
      </div>
      <p className="sr-only">
        図の代わりの文：リーマン・ショックのとき、いちばん落ちたときの大きさ。乗らない（現金だけ）は0%、ゆるやか（株2割・現金8割）は−15%、中くらい（株5割・現金5割）は−34%、絶叫系（株100%）は−58%。
      </p>
    </figure>
  )
}

// ---------- 3人の線 ----------

const N8 = 360
const TX = (i: number) => 8 + (i / N8) * 236
const TY = (v: number) => 238 - (v / 7700) * 215

/** 月 0〜n（n は小数でもよい）の線。3か月おきの点で描き、最後だけ n の位置まで */
function partialLine(T: number[], n: number): string {
  const pts: [number, number][] = []
  for (let i = 0; i <= N8; i += 3) {
    if (i > n) break
    pts.push([TX(i), TY(T[i])])
  }
  if (n < N8 && n > (pts.length - 1) * 3) {
    const i0 = Math.floor(n)
    const v = T[i0] + (T[Math.min(N8, i0 + 1)] - T[i0]) * (n - i0)
    pts.push([TX(n), TY(v)])
  }
  return toPath(pts)
}

const TRIO_FIN = { a: 7566, b: 5326, c: 2060 }

/** 1987年6月に1,000万円（株6割）で始めた3人の、2017年6月までの資産。約8秒、見えたら1回 */
export function ThreeLines() {
  const { p, ref } = useMovie<HTMLDivElement>(8000, 0.6)
  const n = p * N8
  const xBottom = TX(TRIO_BOTTOM)
  const yC = TY(TRIO_FIN.c)
  const done = p >= 1
  const label = (v: number, d: number) => (TY(v) + d).toFixed(0)
  return (
    <figure className="my-8" aria-label="1987年6月に1,000万円で始めた3人の、2017年6月までの資産">
      <div ref={ref}>
        <svg viewBox="0 0 340 266" className="block w-full h-auto">
          <line x1={xBottom.toFixed(1)} x2={xBottom.toFixed(1)} y1="20" y2="238" stroke="#94a3b8" strokeDasharray="4 4" />
          <text x={(xBottom - 5).toFixed(1)} y="32" textAnchor="end" fontSize="13" fontWeight="700" fill="#475569">
            リーマンの底
          </text>
          <line x1="8" x2="244" y1="238" y2="238" stroke="#cbd5e1" />
          <path d={partialLine(TRIO_A, n)} fill="none" stroke={GRAY} strokeWidth="2.6" strokeLinejoin="round" />
          <path d={partialLine(TRIO_B, n)} fill="none" stroke="#155dfc" strokeWidth="3.4" strokeLinejoin="round" />
          {n > TRIO_BOTTOM && (
            <path
              d={`M${xBottom.toFixed(1)},${yC.toFixed(1)}L${TX(Math.min(n, N8)).toFixed(1)},${yC.toFixed(1)}`}
              stroke={RED}
              strokeWidth="3"
              fill="none"
            />
          )}
          <g fontWeight="800" style={{ opacity: done ? 1 : 0, transition: 'opacity .5s' }}>
            <text x="250" y={label(TRIO_FIN.a, 4)} fontSize="14" fill="#475569">Aさん</text>
            <text x="250" y={label(TRIO_FIN.a, 21)} fontSize="12" fill="#475569">耐えきった</text>
            <text x="250" y={label(TRIO_FIN.b, 4)} fontSize="14" fill="#155dfc">Bさん</text>
            <text x="250" y={label(TRIO_FIN.b, 21)} fontSize="12" fill="#155dfc">リバランス</text>
            <text x="250" y={label(TRIO_FIN.c, 4)} fontSize="14" fill={RED}>Cさん</text>
            <text x="250" y={label(TRIO_FIN.c, 21)} fontSize="12" fill={RED}>底で売った</text>
          </g>
          {[1990, 2000, 2010].map((y) => (
            <text key={y} x={TX((y - 1987) * 12 - 5).toFixed(1)} y="258" textAnchor="middle" fontSize="12" fill="#5b6675">
              {y}年
            </text>
          ))}
        </svg>
      </div>
      <p className="sr-only">
        図の代わりの文：1987年6月に1,000万円（株6割）で始めた3人の、2017年6月までの資産。何もせず耐えきったAさんは7,566万円、年1回リバランスしたBさんは5,326万円。リーマンの底（2009年3月）で売ったCさんは、そのあと横ばいで2,060万円のまま。
      </p>
    </figure>
  )
}

// ---------- リーマンのときの買う・売る ----------

const BN = 120
const BX = (i: number) => 12 + (i / BN) * 316
const BY = (v: number) => 210 - ((v - 35) / 175) * 170

/** リーマンの前後で、Bさんが年1回のリバランスで買った時と売った時。約6秒、見えたら1回 */
export function BuySell() {
  const { p, ref } = useMovie<HTMLDivElement>(6000, 0.6)
  const n = p * BN
  const pts: [number, number][] = []
  for (let i = 0; i <= BN; i++) {
    if (i > n) break
    pts.push([BX(i), BY(BUY_LINE[i])])
  }
  if (n < BN && n > pts.length - 1) {
    const i0 = Math.floor(n)
    pts.push([BX(n), BY(BUY_LINE[i0] + (BUY_LINE[i0 + 1] - BUY_LINE[i0]) * (n - i0))])
  }
  const done = p >= 1
  return (
    <figure className="my-8" aria-label="リーマンの前後で、Bさんがリバランスで買った時と売った時">
      <div ref={ref}>
        <svg viewBox="0 0 340 262" className="block w-full h-auto">
          <path d={toPath(pts)} fill="none" stroke="#a9c5fb" strokeWidth="3" strokeLinejoin="round" />
          {BUY_TRADES.map(([i, a]) => {
            if (!done && BX(i) > BX(n) + 0.5) return null
            const x = BX(i)
            const y = BY(BUY_LINE[i])
            return a > 0 ? (
              <g key={i}>
                <circle cx={x.toFixed(1)} cy={y.toFixed(1)} r="8" fill="#155dfc" stroke="#fff" strokeWidth="2" />
                <text x={x.toFixed(1)} y={(y + 26).toFixed(1)} textAnchor="middle" fontSize="14" fontWeight="800" fill="#155dfc">買う</text>
                <text x={x.toFixed(1)} y={(y + 42).toFixed(1)} textAnchor="middle" fontSize="12" fontWeight="700" fill="#155dfc">{a}万円</text>
              </g>
            ) : (
              <g key={i}>
                <circle cx={x.toFixed(1)} cy={y.toFixed(1)} r="5" fill="#fff" stroke={GRAY} strokeWidth="2.5" />
                {a <= -60 && (
                  <text x={(x - 6).toFixed(1)} y={(y - 12).toFixed(1)} textAnchor="end" fontSize="13" fontWeight="700" fill="#475569">売る</text>
                )}
              </g>
            )
          })}
          {[[7, 2008], [31, 2010], [55, 2012], [79, 2014], [103, 2016]].map(([i, y]) => (
            <text key={y} x={BX(i).toFixed(1)} y="256" textAnchor="middle" fontSize="12" fill="#5b6675">
              {y}年
            </text>
          ))}
        </svg>
      </div>
      <p className="sr-only">
        図の代わりの文：2007年6月に株6割・現金4割の1,000万円で始め、年1回リバランスした人。株を買ったのは、2008年6月に51万円、2009年6月に75万円、2016年6月に48万円。2010〜2015年と2017年の6月は、増えた株を売った。
      </p>
    </figure>
  )
}
