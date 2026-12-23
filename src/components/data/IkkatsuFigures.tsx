import { LINE_A, LINE_B, LINE_C, LINE_D } from '../../pages/data/ikkatsuLines'
import { Labels, Reveal, Year } from './EndakaFigures'
import { useMovie } from './useMovie'

/**
 * 7本目の図（FI_project #239）。SVG だけで作る。見本は 集客/下書き/データのページ7_見本.html
 * 線を左から右へ約4秒で見せ、止まったあとに文字が出る（見えたら1回）。
 * prefers-reduced-motion・prerender では、useMovie が最初から動き終わった形（p=1）にする。
 * 縦軸：Y(q) = 206 − q/3100×186（q は万円）。1,000万円は y=146。
 */

const GRAY = '#64748b'
const BROWN = '#b45309'
const BLUE = '#155dfc'
const PURPLE = '#7c3aed'
const INK = '#0f172a'
const MS = 4000

type Who = 'A' | 'B' | 'C'
const SOLO: Record<Who, { line: string; color: string; low: number; lowY: number; end: number; endY: number; lowDy: number; aria: string }> = {
  A: {
    line: LINE_A,
    color: GRAY,
    low: 416,
    lowY: 181.0,
    end: 1795,
    endY: 98.3,
    lowDy: 14,
    aria: 'Aさんの資産額。1,000万円が2009年3月に416万円まで減り、10年後の2017年6月に1,795万円',
  },
  B: {
    line: LINE_B,
    color: BROWN,
    low: 481,
    lowY: 177.1,
    end: 2075,
    endY: 81.5,
    lowDy: 14,
    aria: 'Bさんの資産額。1,000万円が2009年3月に481万円まで減り、10年後の2017年6月に2,075万円',
  },
  C: {
    line: LINE_C,
    color: BLUE,
    low: 859,
    lowY: 154.5,
    end: 2947,
    endY: 29.2,
    lowDy: 18,
    aria: 'Cさんの資産額。1,000万円が2009年3月に859万円まで減り、10年後の2017年6月に2,947万円',
  },
}

const fmt = (n: number) => n.toLocaleString('en-US')

function Axis() {
  return (
    <>
      <line x1="10" x2="236" y1="206" y2="206" stroke="#cbd5e1" />
      <line x1="10" x2="236" y1="146" y2="146" stroke={INK} strokeWidth="1.6" strokeDasharray="6 5" />
      <text x="10" y="137" fontSize="12.5" fontWeight="700" fill={INK}>
        はじめの1,000万円
      </text>
    </>
  )
}

function Years() {
  return (
    <>
      <Year x={45.8} y={226} t="2009年" />
      <Year x={113.6} y={226} t="2012年" />
      <Year x={181.4} y={226} t="2015年" />
    </>
  )
}

/** 1〜3章：Aさん・Bさん・Cさんを1人ずつ */
export function SoloLine({ who }: { who: Who }) {
  const s = SOLO[who]
  const { p, ref } = useMovie<HTMLDivElement>(MS, 0.5)
  const aria = s.aria
  return (
    <figure className="my-8" aria-label={aria}>
      <div ref={ref}>
        <svg viewBox="0 0 340 234" className="block w-full h-auto">
          <Axis />
          <Reveal q={p} x0={10} x1={236}>
            <path d={s.line} fill="none" stroke={s.color} strokeWidth="3.4" strokeLinejoin="round" />
          </Reveal>
          <Labels p={p}>
            <circle cx="49.5" cy={s.lowY} r="5" fill={s.color} />
            <text x="59.5" y={s.lowY + s.lowDy} fontSize="15" fill={s.color}>
              {fmt(s.low)}万円
            </text>
            <text x="242" y={s.endY + 2} fontSize="12.5" fill={s.color}>
              10年後
            </text>
            <text x="242" y={s.endY + 21} fontSize="16" fill={s.color}>
              {fmt(s.end)}万円
            </text>
          </Labels>
          <Years />
        </svg>
      </div>
      <p className="sr-only">
        図の代わりの文：{aria}。はじめの1,000万円を黒い点線で示している。
      </p>
    </figure>
  )
}

/** 7章：Dさん（紫）。2009年3月まで実線、売ったあとは416万円の点線。売らなかったAさんは細い灰色の線 */
export function SellLine() {
  const { p, ref } = useMovie<HTMLDivElement>(MS, 0.5)
  const aria = 'Dさんは2009年3月に416万円で売り、10年後も416万円。売らなかったAさんは1,795万円'
  return (
    <figure className="my-8" aria-label={aria}>
      <div ref={ref}>
        <svg viewBox="0 0 340 234" className="block w-full h-auto">
          <Axis />
          <Reveal q={p} x0={10} x1={236}>
            <path d={LINE_A} fill="none" stroke="#94a3b8" strokeWidth="2.4" strokeLinejoin="round" />
            <path d={LINE_D} fill="none" stroke={PURPLE} strokeWidth="3.8" strokeLinejoin="round" />
          </Reveal>
          <Labels p={p}>
            <line x1="49.5" x2="236" y1="181.0" y2="181.0" stroke={PURPLE} strokeWidth="3.2" strokeDasharray="3 5" />
            <circle cx="49.5" cy="181.0" r="7" fill={PURPLE} />
            <text x="43.5" y="202" fontSize="14" fill={PURPLE}>
              ここで売った
            </text>
            <text x="242" y="96" fontSize="12.5" fill={GRAY}>
              Aさん
            </text>
            <text x="242" y="115" fontSize="16" fill={GRAY}>
              1,795万円
            </text>
            <text x="242" y="175" fontSize="12.5" fill={PURPLE}>
              Dさん
            </text>
            <text x="242" y="194" fontSize="16" fill={PURPLE}>
              416万円
            </text>
          </Labels>
          <Years />
        </svg>
      </div>
      <p className="sr-only">図の代わりの文：{aria}。はじめの1,000万円を黒い点線で示している。</p>
    </figure>
  )
}
