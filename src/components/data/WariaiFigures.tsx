import type { ReactNode } from 'react'
import { A2_GRAY, A2_PURPLE, AB4_BLUE, AB4_PURPLE, B3_BLUE, BC6_BLUE, BC6_GREEN, EF_CASH, EF_MIX } from '../../pages/data/wariaiLines'
import { Labels, Reveal, Year } from './EndakaFigures'
import { useMovie } from './useMovie'

/**
 * 6本目の図（FI_project #240）。SVG だけで作る。見本は 集客/下書き/データのページ6_見本.html
 * 線を左から右へ約4秒で見せ、止まったあとに文字が出る（見えたら1回）。
 * prefers-reduced-motion・prerender では、useMovie が最初から動き終わった形（p=1）にする。
 * 7章の図は止まった図。
 */

const BLUE = '#155dfc'
const PURPLE = '#7c3aed'
const GREEN = '#0f7a5c'
const SLATE = '#64748b'
const PALE = '#94a3b8'
const INK = '#0f172a'
const MS = 4000

type Line = { d: string; color: string; w: number }

function Txt({
  x,
  y,
  t,
  c,
  s = 12.5,
  a = 'start',
}: {
  x: number
  y: number
  t: string
  c: string
  s?: number
  a?: 'start' | 'middle' | 'end'
}) {
  return (
    <text x={x} y={y} fontSize={s} fill={c} textAnchor={a}>
      {t}
    </text>
  )
}

/** 2〜4・6章の線の図の枠。y1000 は「はじめの1,000万円」の点線の高さ */
function Solo({
  aria,
  y1000,
  showStart,
  lines,
  years,
  labels,
}: {
  aria: string
  y1000: number
  showStart?: boolean
  lines: Line[]
  years: [number, string][]
  labels: ReactNode
}) {
  const { p, ref } = useMovie<HTMLDivElement>(MS, 0.5)
  return (
    <figure className="my-8" aria-label={aria}>
      <div ref={ref}>
        <svg viewBox="0 0 340 234" className="block w-full h-auto">
          <line x1="10" x2="236" y1="206" y2="206" stroke="#cbd5e1" />
          <line x1="10" x2="236" y1={y1000} y2={y1000} stroke={INK} strokeWidth="1.6" strokeDasharray="6 5" />
          {showStart && (
            <text x="10" y={y1000 - 8.5} fontSize="12.5" fontWeight="700" fill={INK}>
              はじめの1,000万円
            </text>
          )}
          <Reveal q={p} x0={10} x1={236}>
            {lines.map((l, i) => (
              <path key={i} d={l.d} fill="none" stroke={l.color} strokeWidth={l.w} strokeLinejoin="round" />
            ))}
          </Reveal>
          <Labels p={p}>{labels}</Labels>
          {years.map(([x, t]) => (
            <Year key={t} x={x} y={226} t={t} />
          ))}
        </svg>
      </div>
      <p className="sr-only">図の代わりの文：{aria}。はじめの1,000万円を黒い点線で示している。</p>
    </figure>
  )
}

const YEARS_EARLY: [number, string][] = [
  [57.7, '2009年'],
  [118.0, '2011年'],
  [178.2, '2013年'],
]
const YEARS_LATE: [number, string][] = [
  [40.1, '2010年'],
  [98.3, '2015年'],
  [156.5, '2020年'],
  [214.7, '2025年'],
]

/** 2章：Aさん（紫）。2009年3月で売り、そのあとは416万円の点線。売らなければ＝灰 */
export function SellA() {
  return (
    <Solo
      aria="株100%のAさん。1,000万円が2009年3月に416万円まで減り、そこで売った。そのあとは416万円のまま"
      y1000={90}
      showStart
      lines={[
        { d: A2_GRAY, color: PALE, w: 2.4 },
        { d: A2_PURPLE, color: PURPLE, w: 3.8 },
      ]}
      years={YEARS_EARLY}
      labels={
        <>
          <line x1="62.7" x2="236" y1="157.9" y2="157.9" stroke={PURPLE} strokeWidth="3.2" strokeDasharray="3 5" />
          <circle cx="62.7" cy="157.9" r="7" fill={PURPLE} />
          <Txt x={56.7} y={178.9} t="ここで売った" c={PURPLE} s={14} />
          <Txt x={242} y={151.9} t="Aさん" c={PURPLE} />
          <Txt x={242} y={170.9} t="416万円" c={PURPLE} s={16} />
          <Txt x={242} y={35.2} t="売らなければ" c={SLATE} />
        </>
      }
    />
  )
}

/** 3章：Bさん（青）。株5割で、売らずに続けた */
export function KeepB() {
  return (
    <Solo
      aria="株5割のBさん。1,000万円が2009年3月に658万円まで減ったが、売らずに続けて、2014年末に1,295万円"
      y1000={90}
      showStart
      lines={[{ d: B3_BLUE, color: BLUE, w: 3.4 }]}
      years={YEARS_EARLY}
      labels={
        <>
          <circle cx="62.7" cy="130.0" r="6" fill={BLUE} />
          <Txt x={64.7} y={152} t="658万円" c={BLUE} s={16} />
          <Txt x={242} y={58.4} t="2014年末" c={BLUE} />
          <Txt x={242} y={77.4} t="1,295万円" c={BLUE} s={16} />
        </>
      }
    />
  )
}

/** 4章：AさんとBさんを2026年11月まで。Aさんは416万円のまま */
export function AtoB() {
  return (
    <Solo
      aria="2026年11月の資産額。途中で売ったAさんは416万円、続けたBさんは3,237万円"
      y1000={151}
      lines={[
        { d: AB4_BLUE, color: BLUE, w: 3.4 },
        { d: AB4_PURPLE, color: PURPLE, w: 3.4 },
      ]}
      years={YEARS_LATE}
      labels={
        <>
          <line x1="30.4" x2="236" y1="183.2" y2="183.2" stroke={PURPLE} strokeWidth="3.2" strokeDasharray="3 5" />
          <Txt x={242} y={30.9} t="Bさん" c={BLUE} />
          <Txt x={242} y={49.9} t="3,237万円" c={BLUE} s={16} />
          <Txt x={242} y={177.2} t="Aさん" c={PURPLE} />
          <Txt x={242} y={196.2} t="416万円" c={PURPLE} s={16} />
        </>
      }
    />
  )
}

/** 6章：BさんとCさん（緑）を2026年11月まで */
export function BtoC() {
  return (
    <Solo
      aria="残りを現金にしたBさんは3,237万円、債券と金に分けたCさんは約5,500万円。リーマンのときの減り方は、ほぼ同じ"
      y1000={173}
      lines={[
        { d: BC6_BLUE, color: BLUE, w: 3.4 },
        { d: BC6_GREEN, color: GREEN, w: 3.6 },
      ]}
      years={YEARS_LATE}
      labels={
        <>
          <Txt x={242} y={29.7} t="Cさん" c={GREEN} />
          <Txt x={242} y={48.7} t="約5,500万円" c={GREEN} s={16} />
          <Txt x={242} y={102.4} t="Bさん" c={BLUE} />
          <Txt x={242} y={121.4} t="3,237万円" c={BLUE} s={16} />
        </>
      }
    />
  )
}

const pts = (a: [number, number][]) => a.map(([x, y]) => `${x},${y}`).join('L')

/** 7章：横＝リーマンのときにいちばん減った割合、縦＝2026年11月の額。止まった図 */
export function Frontier() {
  const aria =
    '横はリーマンのときにいちばん減った割合、縦は2026年11月の資産額。株と現金の線より、株・債券・金の線のほうが上にある。どちらも右はしの株100%で重なる'
  const [bx, by] = EF_CASH[5]
  const [cx, cy] = EF_MIX[5]
  return (
    <figure className="my-8" aria-label={aria}>
      <svg viewBox="0 0 340 282" className="block w-full h-auto">
        <path d="M34,18V236H330" fill="none" stroke={PALE} strokeWidth="1.5" />
        <Txt x={6} y={12} t="↑ 増えた" c="#334155" s={13} />
        <Txt x={330} y={274} t="リーマンのとき、大きく減った →" c="#334155" s={13} a="end" />
        {(
          [
            [34, '0%'],
            [128.2, '−20%'],
            [222.4, '−40%'],
            [316.6, '−60%'],
          ] as const
        ).map(([x, t]) => (
          <Txt key={t} x={x} y={253} t={t} c="#5b6675" s={12} a="middle" />
        ))}
        <path d={`M${pts(EF_CASH)}`} fill="none" stroke={BLUE} strokeWidth="3" />
        {EF_CASH.map(([x, y]) => (
          <circle key={`c${x}`} cx={x} cy={y} r="3" fill={BLUE} />
        ))}
        <path d={`M${pts(EF_MIX)}`} fill="none" stroke={GREEN} strokeWidth="3" />
        {EF_MIX.map(([x, y]) => (
          <circle key={`m${x}`} cx={x} cy={y} r="3" fill={GREEN} />
        ))}
        <g fontWeight="700">
          <line x1={bx} x2={bx} y1={by - 9} y2={cy + 13} stroke={INK} strokeWidth="2.4" />
          <path d={`M${bx - 5},${cy + 17}L${bx},${cy + 8}L${bx + 5},${cy + 17}Z`} fill={INK} />
          <circle cx={bx} cy={by} r="7" fill={BLUE} />
          <circle cx={cx} cy={cy} r="7" fill={GREEN} />
          <Txt x={bx + 11} y={by + 15} t="Bさん" c={BLUE} s={15} />
          <Txt x={cx - 11} y={cy - 9} t="Cさん" c={GREEN} s={15} a="end" />
          <Txt x={300} y={40.8} t="株100%" c={INK} s={13} a="end" />
          <Txt x={83.8} y={138.8} t="株・債券・金" c={GREEN} s={13} a="middle" />
          <Txt x={128.2} y={225.2} t="株と現金" c={BLUE} s={13} />
        </g>
      </svg>
      <p className="sr-only">図の代わりの文：{aria}。BさんからCさんへの矢印は、同じ減り方で、Cさんのほうが上にいることを示している。</p>
    </figure>
  )
}
