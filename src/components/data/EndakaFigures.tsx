import { useId } from 'react'
import type { ReactNode } from 'react'
import { F52_BLUE, F52_GRAY, F53_BLUE, F53_GRAY, F5_BLUE, F5_GRAY } from '../../pages/data/endakaLines'
import { ACCENT_BLUE } from './DataParts'
import { useMovie } from './useMovie'

/**
 * 5本目の図（FI_project #238）。SVG だけで作る。見本は 集客/下書き/データのページ5_見本.html
 * - 2章の2つの図・6章の図：2本の線。1本目（灰）→2本目（青）の順に約3.5秒ずつ、見えたら1回。止まったあとに文字が出る
 * - ほかの図は止まった図
 * prefers-reduced-motion・prerender では、useMovie が最初から動き終わった形（p=1）にする。
 */

const RED = '#c81e1e'
const GRAY = '#94a3b8'
const SLATE = '#64748b'
const AXIS = '#5b6675'

/** 線を左から右へ見せる。q=1 になったら線の太さの分も含めて全部 */
export function Reveal({ q, x0, x1, children }: { q: number; x0: number; x1: number; children: ReactNode }) {
  const id = 'rv' + useId().replace(/:/g, '')
  const w = q >= 1 ? 340 : x0 + (x1 - x0) * q
  return (
    <>
      <clipPath id={id}>
        <rect x="0" y="0" width={w.toFixed(1)} height="330" />
      </clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
    </>
  )
}

export function Labels({ p, children }: { p: number; children: ReactNode }) {
  return (
    <g className="t5" fontWeight="700" style={{ opacity: p >= 1 ? 1 : 0, transition: 'opacity .5s' }}>
      {children}
    </g>
  )
}

export const Year = ({ x, y, t }: { x: number; y: number; t: string }) => (
  <text x={x} y={y} textAnchor="middle" fontSize="12" fill={AXIS}>
    {t}
  </text>
)

/** 灰→青の順に動く2本の線の共通部分 */
function Pair({
  p,
  x1,
  gray,
  blue,
  grayW = 3,
  blueW = 3.4,
}: {
  p: number
  x1: number
  gray: string
  blue: string
  grayW?: number
  blueW?: number
}) {
  const q1 = Math.min(1, p * 2)
  const q2 = Math.max(0, p * 2 - 1)
  return (
    <>
      <Reveal q={q1} x0={10} x1={x1}>
        <path d={gray} fill="none" stroke={GRAY} strokeWidth={grayW} strokeLinejoin="round" />
      </Reveal>
      <Reveal q={q2} x0={10} x1={x1}>
        <path d={blue} fill="none" stroke={ACCENT_BLUE} strokeWidth={blueW} strokeLinejoin="round" />
      </Reveal>
    </>
  )
}

/** 2章：2007年6月〜2013年6月。為替が動かなかったらと、実際の資産額 */
export function ZoomLines() {
  const { p, ref } = useMovie<HTMLDivElement>(7000, 0.5)
  return (
    <>
      <div className="my-5 leading-[1.9]">
        <div>
          <span className="inline-block h-1 w-6 align-[5px]" style={{ background: ACCENT_BLUE }} /> <b>実際の資産額</b>
        </div>
        <div>
          <span className="inline-block h-1 w-6 align-[5px]" style={{ background: GRAY }} />{' '}
          <b>もし為替が動かず、1ドル123円のままだったら</b>
        </div>
      </div>
      <figure
        id="f5"
        className="my-8"
        aria-label="2007年6月に1,000万円で買ったAさん。2012年3月、為替が動かなかったら1,018万円、実際は684万円"
      >
        <div ref={ref}>
          <svg viewBox="0 0 340 268" className="block w-full h-auto">
            <line x1="10" x2="246" y1="69" y2="69" stroke={GRAY} strokeDasharray="4 4" />
            <text x="10" y="35" fontSize="12" fill="#475569">
              はじめの1,000万円（点線）
            </text>
            <line x1="10" x2="246" y1="240" y2="240" stroke="#cbd5e1" />
            <Pair p={p} x1={246} gray={F5_GRAY} blue={F5_BLUE} />
            <Labels p={p}>
              <line x1="196.8" x2="196.8" y1="66.2" y2="123.2" stroke="#0f172a" strokeWidth="1.5" strokeDasharray="3 3" />
              <circle cx="196.8" cy="66.2" r="5.5" fill={SLATE} />
              <circle cx="196.8" cy="123.2" r="5.5" fill={ACCENT_BLUE} />
              <text x="252" y="26" fontSize="12.5" fill={SLATE}>為替が</text>
              <text x="252" y="42" fontSize="12.5" fill={SLATE}>動かなかったら</text>
              <text x="252" y="77" fontSize="13" fill={ACCENT_BLUE}>実際の資産額</text>
              <text x="203.8" y="145.2" fontSize="17" fill={RED}>684万円</text>
              <text x="190.8" y="56.2" textAnchor="end" fontSize="13" fill={SLATE}>1,018万円</text>
            </Labels>
            <Year x={32.9} y={258} t="2008年" />
            <Year x={111.6} y={258} t="2010年" />
            <Year x={190.3} y={258} t="2012年" />
          </svg>
        </div>
        <p className="sr-only">
          図の代わりの文：2007年6月に1,000万円で買ったAさんの資産額。2012年3月、為替が動かなかったら1,018万円、実際は1ドル82円の円高で684万円。
        </p>
      </figure>
    </>
  )
}

/** 2章：同じ2本の線を2026年11月まで */
export function LongLines() {
  const { p, ref } = useMovie<HTMLDivElement>(7000, 0.5)
  return (
    <figure
      id="f52"
      className="my-8"
      aria-label="2026年11月、実際の資産額は9,054万円。為替が123円のまま動かなかったら6,988万円"
    >
      <div ref={ref}>
        <svg viewBox="0 0 340 278" className="block w-full h-auto">
          <line x1="10" x2="242" y1="250" y2="250" stroke="#cbd5e1" />
          <Pair p={p} x1={242} gray={F52_GRAY} blue={F52_BLUE} />
          <Labels p={p}>
            <text x="248" y="35" fontSize="13" fill={ACCENT_BLUE}>実際の資産額</text>
            <text x="248" y="55" fontSize="16" fill={ACCENT_BLUE}>9,054万円</text>
            <text x="248" y="90" fontSize="12.5" fill={SLATE}>為替が</text>
            <text x="248" y="105" fontSize="12.5" fill={SLATE}>動かなかったら</text>
            <text x="248" y="124" fontSize="16" fill={SLATE}>6,988万円</text>
          </Labels>
          <Year x={40.9} y={270} t="2010年" />
          <Year x={100.6} y={270} t="2015年" />
          <Year x={160.4} y={270} t="2020年" />
          <Year x={220.1} y={270} t="2025年" />
        </svg>
      </div>
      <p className="sr-only">
        図の代わりの文：2007年6月に1,000万円で買った資産額を2026年11月まで伸ばした図。実際の資産額は9,054万円、為替が1ドル123円のまま動かなかったら6,988万円。
      </p>
    </figure>
  )
}

/** 6章：入れたお金を100としたAさんとCさん */
export function AcLines() {
  const { p, ref } = useMovie<HTMLDivElement>(7000, 0.5)
  return (
    <figure
      id="f53"
      className="my-8"
      aria-label="入れたお金を100とした資産額。いちばん下がった2009年3月、Aさんは42、Cさんは61。2012年10月はAさん69、Cさん112"
    >
      <div ref={ref}>
        <svg viewBox="0 0 340 314" className="block w-full h-auto">
          <line x1="10" x2="246" y1="286" y2="286" stroke="#cbd5e1" />
          <line x1="10" x2="246" y1="129" y2="129" stroke="#0f172a" strokeWidth="1.8" strokeDasharray="6 5" />
          <text x="10" y="112" fontSize="12.5" fontWeight="700" fill="#0f172a">
            入れたお金（100）
          </text>
          {/* 線は黒い点線の上に。Aさん＝灰、Cさん＝青 */}
          <Pair p={p} x1={246} gray={F53_GRAY} blue={F53_BLUE} />
          <Labels p={p}>
            <circle cx="78.8" cy="220.7" r="4.5" fill={SLATE} />
            <circle cx="219.8" cy="178.2" r="4.5" fill={SLATE} />
            <circle cx="78.8" cy="189.6" r="4.5" fill={ACCENT_BLUE} />
            <circle cx="219.8" cy="110" r="4.5" fill={ACCENT_BLUE} />
            <text x="78.8" y="240.7" textAnchor="middle" fontSize="15" fill={SLATE}>42</text>
            <text x="79.8" y="208.6" textAnchor="middle" fontSize="15" fill={ACCENT_BLUE}>61</text>
            <text x="219.8" y="199.2" textAnchor="middle" fontSize="15" fill={SLATE}>69</text>
            <text x="215.8" y="98" textAnchor="end" fontSize="15" fill={ACCENT_BLUE}>112</text>
            <text x="252" y="48" fontSize="13" fill={ACCENT_BLUE}>Cさん</text>
            <text x="252" y="64" fontSize="12.5" fill={ACCENT_BLUE}>毎月3万円</text>
            <text x="252" y="139" fontSize="13" fill={SLATE}>Aさん</text>
            <text x="252" y="155" fontSize="12.5" fill={SLATE}>一度に全部</text>
          </Labels>
          <Year x={32.9} y={306} t="2008年" />
          <Year x={111.6} y={306} t="2010年" />
          <Year x={190.3} y={306} t="2012年" />
        </svg>
      </div>
      <p className="sr-only">
        図の代わりの文：入れたお金を100とした資産額。いちばん下がった2009年3月は、一度に全部入れたAさんが42、毎月3万円ずつのCさんが61。円高がまだ続いていた2012年10月は、Aさんが69、Cさんが112。
      </p>
    </figure>
  )
}

// ---------- 止まった図 ----------

function Row({ t, v, sub, w, c }: { t: string; v: string; sub: string; w: string; c: string }) {
  return (
    <div className="mb-6">
      <div className="flex justify-between items-baseline">
        <b>{t}</b>
        <b className="text-[26px]" style={{ color: c }}>
          {v}
        </b>
      </div>
      <div className="text-sm text-[#5b6675]">{sub}</div>
      <div className="h-[26px] rounded-r mt-[6px]" style={{ width: w, background: c }} />
    </div>
  )
}

/** 1章：100ドルの株。1ドル150円と120円 */
export function HundredDollars() {
  return (
    <figure className="my-8" aria-label="100ドルの株。1ドル150円なら15,000円、1ドル120円なら12,000円">
      <Row t="1ドル150円" v="15,000円" sub="100ドルの株 × 150円" w="100%" c={ACCENT_BLUE} />
      <Row t="1ドル120円" v="12,000円" sub="100ドルの株 × 120円" w="80%" c={RED} />
      <p className="sr-only">図の代わりの文：100ドルの株は、1ドル150円なら15,000円、1ドル120円なら12,000円。</p>
    </figure>
  )
}

function Bar({ who, v, w, c }: { who: string; v: string; w: string; c: string }) {
  return (
    <>
      <div className="flex justify-between text-[15px] mt-[10px]">
        <span>{who}</span>
        <b>{v}</b>
      </div>
      <div className="h-[18px] rounded-r-[3px]" style={{ width: w, background: c }} />
    </>
  )
}

/** 4章：待つBさんの2つの例 */
export function WaitCases() {
  return (
    <figure className="my-7" aria-label="円高が来た例と、来なかった例。すぐ買った人と待ったBさんの10年後">
      <div className="border border-slate-200 rounded-[14px] px-[18px] py-5 mb-[18px]">
        <b className="text-lg" style={{ color: ACCENT_BLUE }}>
          円高が来た
        </b>
        <p className="mt-2 mb-1 text-base leading-[1.8]">
          2015年6月、1ドル124円で待ち始めた。10か月後に<b>110円</b>になり、円高の分だけ、安く買えた。
        </p>
        <p className="mt-[14px] mb-0 text-sm text-[#5b6675]">10年後（2025年6月）</p>
        <Bar who="すぐ買った人" v="3,989万円" w="66.5%" c={GRAY} />
        <Bar who="待ったBさん" v="4,476万円" w="74.6%" c={ACCENT_BLUE} />
      </div>
      <div className="border border-slate-200 rounded-[14px] px-[18px] py-5 mb-[18px]">
        <b className="text-lg" style={{ color: RED }}>
          円高が来なかった
        </b>
        <p className="mt-2 mb-1 text-base leading-[1.8]">
          2016年11月、1ドル108円で待ち始めた。98円になったら買うつもりが、<b>10年たっても来なかった</b>。
        </p>
        <p className="mt-[14px] mb-0 text-sm text-[#5b6675]">10年後（2026年11月）</p>
        <Bar who="すぐ買った人" v="5,867万円" w="97.8%" c={GRAY} />
        <Bar who="待ったBさん" v="1,000万円" w="16.7%" c={ACCENT_BLUE} />
      </div>
      <p className="sr-only">
        図の代わりの文：円高が来た例は、10年後にすぐ買った人が3,989万円、待ったBさんが4,476万円。円高が来なかった例は、すぐ買った人が5,867万円、待ったBさんは1,000万円のまま。
      </p>
    </figure>
  )
}

const forecastRow = (name: string, v: string, w: string, c: string) => (
  <div className="grid items-center gap-2 mt-2 text-[15px]" style={{ gridTemplateColumns: '44px minmax(0,1fr) 62px' }}>
    <span>{name}</span>
    <span className="h-[22px] rounded-r-[3px]" style={{ width: w, background: c }} />
    <b className="text-right">{v}</b>
  </div>
)

function Pair2({ title, sub, f, a, fw, aw, note }: { title: string; sub: string; f: string; a: string; fw: string; aw: string; note: string }) {
  return (
    <div className="mb-[30px]">
      <b>{title}</b>
      <div className="text-sm text-[#5b6675]">{sub}</div>
      {forecastRow('予想', f, fw, '#cbd5e1')}
      {forecastRow('実際', a, aw, ACCENT_BLUE)}
      <div className="text-[13px] text-[#5b6675] mt-1">{note}</div>
    </div>
  )
}

/** 5章：専門家の予想と実際 */
export function Forecasts() {
  return (
    <figure className="my-8" aria-label="為替の専門家の予想と、実際の1ドル">
      <Pair2
        title="2024年6月の、1ドル"
        sub="為替の専門家76人の平均（2024年1月に予想）"
        f="140円"
        a="158円"
        fw="88%"
        aw="99%"
        note="円高になる予想が、逆に円安に"
      />
      <Pair2
        title="2022年度の、いちばん円安のとき"
        sub="民間エコノミスト14人の平均（2021年末に予想）"
        f="120円"
        a="151円"
        fw="75%"
        aw="94%"
        note="130円以上と予想した人は、14人のうち1人だけ"
      />
      <p className="sr-only">
        図の代わりの文：2024年6月の1ドルは、専門家76人の平均予想が140円、実際は158円。2022年度のいちばん円安のときは、エコノミスト14人の平均予想が120円、実際は151円。
      </p>
    </figure>
  )
}

function Box({ t, rate, v, hi }: { t: string; rate: string; v: string; hi?: boolean }) {
  return (
    <div className="rounded-xl px-3 py-4 text-center leading-[1.7]" style={{ background: hi ? '#eaf1ff' : '#f1f5f9' }}>
      <b className="block">{t}</b>
      <span className="block text-sm text-[#5b6675]">{rate}</span>
      <span className="block text-sm text-[#5b6675]">3万円で買えるのは</span>
      <em className="block not-italic font-bold text-base mt-[6px]" style={hi ? { color: ACCENT_BLUE } : undefined}>
        {v}
      </em>
    </div>
  )
}

/** 6章：円安の月・円高の月に、3万円で買えるドル */
export function BuyPairs() {
  return (
    <div className="grid grid-cols-2 gap-[10px] my-7">
      <Box t="円安の月" rate="1ドル123円" v="245ドル分" />
      <Box t="円高の月" rate="1ドル77円" v="391ドル分" hi />
    </div>
  )
}

/** 結論：2008年10月の1か月の下落（ドルと円） */
export function Oct2008() {
  const row = (name: string, v: string, w: string, c: string) => (
    <div className="grid items-center gap-2 mt-[6px] text-[15px]" style={{ gridTemplateColumns: '112px minmax(0,1fr) 54px' }}>
      <span>{name}</span>
      <span className="h-5 rounded-r-[3px]" style={{ width: w, background: c }} />
      <b className="text-right">{v}</b>
    </div>
  )
  return (
    <figure className="my-7" aria-label="2008年10月の1か月の下落。ドルで見て−20%、円で見て−25%">
      <b>2008年10月の1か月で</b>
      {row('ドルで見た下落', '−20%', '77%', '#cbd5e1')}
      {row('円で見た下落', '−25%', '96%', RED)}
      <p className="sr-only">図の代わりの文：2008年10月の1か月で、ドルで見た下落は−20%、円で見た下落は−25%。</p>
    </figure>
  )
}
