import { useId } from 'react'
import type { ReactNode } from 'react'
import {
  A_PATH,
  B_PATH,
  C_PATH,
  OTHER_CRASHES,
  P_DOWNS,
  P_PATH,
  TIME_ROWS,
} from '../../pages/data/saikouLines'
import { useMovie } from './useMovie'

/**
 * 4本目の図（FI_project #235）。SVG だけで作る。見本は 集客/下書き/データのページ4_見本.html
 * - Aさん・Bさん・Cさんの線：約5秒、見えたら1回。AさんとBさん・AさんとCさんの2本の線：約8秒、見えたら1回
 * - 4章の線・小さな線4つ・5章の時間の図は止まった図
 * prefers-reduced-motion・prerender では、useMovie が最初から動き終わった形（p=1）にする。
 * 線は左から右へ、x の位置で見せていく（clipPath）。
 */

const RED = '#c81e1e'
const BLUE = '#155dfc'
const BROWN = '#b45309'
const SLATE = '#475569'
const AXIS = '#5b6675'

const X0 = 8
const X1 = 246

/** 横軸の年（x は見本のまま） */
const YEARS = [
  { x: 39.7, t: '2010年' },
  { x: 101.0, t: '2015年' },
  { x: 162.2, t: '2020年' },
  { x: 223.5, t: '2025年' },
]

function XAxis() {
  return (
    <>
      <line x1="8" x2="246" y1="262" y2="262" stroke="#cbd5e1" />
      {YEARS.map((y) => (
        <text key={y.t} x={y.x} y="282" textAnchor="middle" fontSize="12" fill={AXIS}>
          {y.t}
        </text>
      ))}
    </>
  )
}

/** 動き終わる（p=1）までは x までの線だけを見せる。終わったら全部（線の太さの分も） */
function Reveal({ p, children }: { p: number; children: ReactNode }) {
  const id = 'rv' + useId().replace(/:/g, '')
  const w = p >= 1 ? 340 : X0 + (X1 - X0) * p
  return (
    <>
      <clipPath id={id}>
        <rect x="0" y="0" width={w.toFixed(1)} height="290" />
      </clipPath>
      <g clipPath={`url(#${id})`}>{children}</g>
    </>
  )
}

function Fade({ p, children, className }: { p: number; children: ReactNode; className?: string }) {
  return (
    <g className={className} fontWeight="700" style={{ opacity: p >= 1 ? 1 : 0, transition: 'opacity .5s' }}>
      {children}
    </g>
  )
}

/** 印（点線と丸）つきの文字 */
function Mark1({
  color,
  x,
  y1,
  y2,
  cy,
  tx,
  ty,
  label,
  label2,
}: {
  color: string
  x: number
  y1: number
  y2: number
  cy: number
  tx: number
  ty: number
  label: string
  label2?: string
}) {
  return (
    <>
      <line x1={x} y1={y1} x2={x} y2={y2} stroke={color} strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx={x} cy={cy} r="5" />
      <text x={tx} y={ty} textAnchor="start" fontSize="13">
        {label}
      </text>
      {label2 && (
        <text x={tx} y={ty + 17} textAnchor="start" fontSize="13">
          {label2}
        </text>
      )}
    </>
  )
}

const Svg = ({ children, h = 290 }: { children: ReactNode; h?: number }) => (
  <svg viewBox={`0 0 340 ${h}`} className="block w-full h-auto">
    {children}
  </svg>
)

/** 1章：Aさんの線（約5秒、見えたら1回） */
export function LineA() {
  const { p, ref } = useMovie<HTMLDivElement>(5000, 0.5)
  return (
    <figure className="my-8" aria-label="Aさんの資産額。1,000万円が416万円まで減り、2026年11月に9,054万円">
      <div ref={ref}>
        <Svg>
          <XAxis />
          <Reveal p={p}>
            <path d={A_PATH} fill="none" stroke={BLUE} strokeWidth="3.2" strokeLinejoin="round" />
          </Reveal>
          <Fade p={p} className="t5">
            <g fill={BLUE}>
              <Mark1 color={BLUE} x={29.5} y1={245.5} y2={193} cy={251.5} tx={25.45} ty={170} label="いちばん底" label2="416万円" />
              <text x="252" y="37" fontSize="12">2026年11月</text>
              <text x="252" y="57" fontSize="16">9,054万円</text>
            </g>
          </Fade>
        </Svg>
      </div>
      <p className="sr-only">
        図の代わりの文：2007年6月に1,000万円で始めたAさん（持ち続けた人）の資産額は、いちばん底で416万円。2026年11月には9,054万円。
      </p>
    </figure>
  )
}

/** 2章：Bさんの線（売った〜買い直したの間は点線） */
export function LineB() {
  const { p, ref } = useMovie<HTMLDivElement>(5000, 0.5)
  return (
    <figure
      className="my-8"
      aria-label="Bさんの資産額。536万円で売り、4年あまり横ばいのあと買い直し、2026年11月に5,664万円"
    >
      <div ref={ref}>
        <Svg>
          <XAxis />
          <Reveal p={p}>
            <path d={B_PATH} fill="none" stroke={RED} strokeWidth="3.2" strokeLinejoin="round" />
          </Reveal>
          <path d="M29.3,248.5L72.5,248.5" stroke="#fff" strokeWidth="5" strokeDasharray="4 5" fill="none" />
          <Fade p={p} className="t5">
            <g fill={RED}>
              <Mark1 color={RED} x={24.3} y1={242.5} y2={202} cy={248.5} tx={16.34} ty={196} label="売った" />
              <Mark1 color={RED} x={77.5} y1={242.5} y2={178} cy={248.5} tx={71.46} ty={172} label="買い直した" />
              <text x="252" y="123" fontSize="12">2026年11月</text>
              <text x="252" y="143" fontSize="16">5,664万円</text>
            </g>
          </Fade>
        </Svg>
      </div>
      <p className="sr-only">
        図の代わりの文：2007年6月に1,000万円で始めたBさんの資産額。2008年10月に536万円で売り、4年あまり536万円のまま待って、2013年2月に買い直し、2026年11月に5,664万円。
      </p>
    </figure>
  )
}

/** 3章：AさんとBさん（約8秒、見えたら1回）。Bさんは降りていた帯と点線 */
export function LineAB() {
  const { p, ref } = useMovie<HTMLDivElement>(8000, 0.6)
  return (
    <figure
      className="my-8"
      aria-label="2007年6月に1,000万円で始めた2人。持ち続けたAさんは9,054万円、売って待ったBさんは5,664万円"
    >
      <div ref={ref}>
        <Svg>
          <rect x="24.3" y="22" width="53.1" height="240" fill="#f1f5f9" />
          <text x="50.9" y="44" textAnchor="middle" fontSize="12" fontWeight="700" fill={SLATE}>Bさんは</text>
          <text x="50.9" y="60" textAnchor="middle" fontSize="12" fontWeight="700" fill={SLATE}>降りていた</text>
          <XAxis />
          <Reveal p={p}>
            <path d={B_PATH} fill="none" stroke={RED} strokeWidth="3" strokeLinejoin="round" />
            <path d="M29.3,248.5L72.5,248.5" stroke="#f1f5f9" strokeWidth="5" strokeDasharray="4 5" fill="none" />
            <path d={A_PATH} fill="none" stroke={BLUE} strokeWidth="3.2" strokeLinejoin="round" />
          </Reveal>
          <Fade p={p}>
            <text x="252" y="33" fontSize="13" fill={BLUE}>Aさん</text>
            <text x="252" y="49" fontSize="12" fill={BLUE}>持ち続けた</text>
            <text x="252" y="68" fontSize="16" fill={BLUE}>9,054万円</text>
            <text x="252" y="119" fontSize="13" fill={RED}>Bさん</text>
            <text x="252" y="135" fontSize="12" fill={RED}>いったん売った</text>
            <text x="252" y="154" fontSize="16" fill={RED}>5,664万円</text>
          </Fade>
        </Svg>
      </div>
      <p className="sr-only">
        図の代わりの文：2007年6月に1,000万円で始めた2人。持ち続けたAさんは2026年11月に9,054万円。いったん売って待ったBさんは5,664万円。Bさんが降りていたのは、2008年10月から2013年2月までの4年あまり。
      </p>
    </figure>
  )
}

/** 6章：Cさんの線（当たり・外れ・外れの印。約5秒、見えたら1回） */
export function LineC() {
  const { p, ref } = useMovie<HTMLDivElement>(5000, 0.5)
  return (
    <figure
      className="my-8"
      aria-label="Cさんの資産額。2008年は安く買い戻せて当たり、2020年と2025年は外れ、2026年11月に6,612万円"
    >
      <div ref={ref}>
        <Svg>
          <XAxis />
          <Reveal p={p}>
            <path d={C_PATH} fill="none" stroke={BROWN} strokeWidth="3.2" strokeLinejoin="round" />
          </Reveal>
          <Fade p={p} className="t5">
            <g fill={BROWN}>
              <Mark1 color={BROWN} x={24.3} y1={235.6} y2={196} cy={241.6} tx={16.34} ty={190} label="当たり" />
              <Mark1 color={BROWN} x={164.3} y1={191} y2={136} cy={197} tx={148.28} ty={130} label="外れ" />
              <Mark1 color={BROWN} x={226.6} y1={123.5} y2={82} cy={129.5} tx={192.59} ty={76} label="外れ" />
              <text x="252" y="99" fontSize="12">2026年11月</text>
              <text x="252" y="119" fontSize="16">6,612万円</text>
            </g>
          </Fade>
        </Svg>
      </div>
      <p className="sr-only">
        図の代わりの文：2007年6月に1,000万円で始めたCさんの資産額。リーマンの売りは当たり、コロナと2025年の売りは外れ。2026年11月に6,612万円。
      </p>
    </figure>
  )
}

/** 6章：AさんとCさん（約8秒、見えたら1回） */
export function LineAC() {
  const { p, ref } = useMovie<HTMLDivElement>(8000, 0.6)
  return (
    <figure
      className="my-8"
      aria-label="持ち続けたAさんと、売って買い戻したCさん。リーマンのあとはCさんが上、最後はAさん9,054万円、Cさん6,612万円"
    >
      <div ref={ref}>
        <Svg>
          <XAxis />
          <Reveal p={p}>
            <path d={A_PATH} fill="none" stroke={BLUE} strokeWidth="3" strokeLinejoin="round" />
            <path d={C_PATH} fill="none" stroke={BROWN} strokeWidth="3" strokeLinejoin="round" />
          </Reveal>
          <Fade p={p} className="t6">
            <text x="252" y="24" fontSize="12" fill={BLUE}>Aさん</text>
            <text x="252" y="42" fontSize="16" fill={BLUE}>9,054万円</text>
            <text x="252" y="95" fontSize="12" fill={BROWN}>Cさん</text>
            <text x="252" y="113" fontSize="16" fill={BROWN}>6,612万円</text>
          </Fade>
        </Svg>
      </div>
      <p className="sr-only">
        図の代わりの文：持ち続けたAさんは2026年11月に9,054万円。売って買い戻したCさんは6,612万円。リーマンのあとの一時期だけ、Cさんが上。
      </p>
    </figure>
  )
}

/** 4章：最高値＝100 の線。①②③の赤い所、売った54・買い直した86。止まった図 */
export function PriceLine() {
  const ticks = [
    { x: 41.2, t: '2008年' },
    { x: 91.2, t: '2009年' },
    { x: 141.2, t: '2010年' },
    { x: 191.2, t: '2011年' },
    { x: 241.2, t: '2012年' },
    { x: 291.2, t: '2013年' },
  ]
  return (
    <figure
      className="my-8"
      aria-label="最高値を100とした株の価格。2008年10月に54で売り、2010年・2011年・2012年に3回また下がり、2013年2月に86で買い直した"
    >
      <svg viewBox="0 0 340 268" className="block w-full h-auto">
        <line x1="12" x2="328" y1="236" y2="236" stroke="#cbd5e1" />
        <line x1="12" x2="328" y1="46" y2="46" stroke="#94a3b8" strokeDasharray="4 4" />
        <text x="328" y="38" textAnchor="end" fontSize="13" fill={SLATE}>最高値＝100</text>
        <path d={P_PATH} fill="none" stroke="#94a3b8" strokeWidth="3" strokeLinejoin="round" />
        {P_DOWNS.map((d) => (
          <g key={d.n}>
            <path d={d.d} fill="none" stroke={RED} strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round" />
            <text x={d.x} y={d.y} textAnchor="middle" fontSize="13" fontWeight="700" fill={RED}>
              {d.n}
            </text>
          </g>
        ))}
        <g fill="#0f172a">
          <circle cx="78.7" cy="134.2" r="7" />
          <circle cx="295.3" cy="73.2" r="7" />
        </g>
        <text x="84.7" y="122.2" textAnchor="start" fontSize="13" fontWeight="700" fill="#0f172a">売った 54</text>
        <text x="283.3" y="71.2" textAnchor="end" fontSize="13" fontWeight="700" fill="#0f172a">買い直した 86</text>
        {ticks.map((t) => (
          <text key={t.t} x={t.x} y="257" textAnchor="middle" fontSize="12" fill={AXIS}>
            {t.t}
          </text>
        ))}
      </svg>
      <p className="sr-only">
        図の代わりの文：暴落の前の最高値を100とした株の価格。2008年10月に54まで下がって売り、2013年2月に86で買い直した。戻っていく途中で、また下がった所が3回（2010年・2011年・2012年）。
      </p>
    </figure>
  )
}

/** 4章：心の声の一覧（想像して書いたもの）。止まった図 */
export function Voices() {
  const rows = [
    { h: '2009年3月　いちばん底の42', q: '売ってよかった。まだ下がるかもしれない' },
    { h: '① 2010年　64まで戻って、54へ', q: 'そろそろ買おうかな、と思ったら、また下がった。やっぱり、まだ無理だ' },
    { h: '② 2011年　65まで戻って、53へ', q: 'ほら、また下がった。今度こそ、底が抜けるかもしれない' },
    { h: '③ 2012年　68まで戻って、63へ', q: 'もう、だまされないぞ' },
    { h: '2013年2月　86', q: '上がってきた。あれ、今度は下がらないな。行けそうだ。よし、買おう' },
  ]
  return (
    <div className="my-7">
      {rows.map((r, i) => {
        const last = i === rows.length - 1
        return (
          <div
            key={r.h}
            className={`border-l-[3px] pl-4 leading-[1.75] ${last ? 'border-[#155dfc] pb-0.5 pt-0.5' : 'border-slate-300 pt-0.5 pb-[22px]'}`}
          >
            <b className="block">{r.h}</b>
            <q className="block mt-0.5 [quotes:'「'_'」']">{r.q}</q>
          </div>
        )
      })}
    </div>
  )
}

/** 4章の折りたたみ：1974・1978・1987・2002年の小さな線4つ */
export function OtherCrashes() {
  return (
    <div className="mt-7">
      {OTHER_CRASHES.map((c) => (
        <div key={c.year} className="mb-[30px]">
          <div className="flex justify-between items-baseline">
            <b>{c.year}年に売った</b>
            <b style={{ color: c.downs > 0 ? RED : '#5b6675' }}>また下がった {c.downs}回</b>
          </div>
          <div className="text-sm leading-[1.8] text-[#5b6675]">買い直すまで {c.span}</div>
          <svg viewBox="0 0 310 126" aria-hidden="true" className="block w-full h-auto">
            <line x1="10" x2="300" y1="22" y2="22" stroke="#cbd5e1" strokeDasharray="4 4" />
            <path d={c.path} fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeLinejoin="round" />
            {c.reds.map((d) => (
              <path key={d} d={d} fill="none" stroke={RED} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" />
            ))}
            <circle cx={c.sell.x} cy={c.sell.y} r="5.5" fill="#0f172a" />
            <circle cx={c.buy.x} cy={c.buy.y} r="5.5" fill="#0f172a" />
            <text x={c.sell.lx} y={c.sell.ly} textAnchor="end" fontSize="14" fontWeight="700" fill="#0f172a">
              {c.sell.v}
            </text>
            <text x={c.buy.x + 9} y={c.buy.y + 5} fontSize="14" fontWeight="700" fill="#0f172a">
              {c.buy.v}
            </text>
          </svg>
        </div>
      ))}
    </div>
  )
}

/** 5章：10年を1段にした時間の図。止まった図 */
export function TimeRows() {
  return (
    <figure
      className="my-8"
      aria-label="1971年から2026年までの時間の流れ。大きく下がっている間に、大きく上がった月が11回あった"
    >
      <svg viewBox="0 0 326 420" className="block w-full h-auto">
        {TIME_ROWS.map((r, i) => {
          const y0 = 24 + 70 * i
          return (
            <g key={r.label}>
              <text x="12" y={y0 - 6} fontSize="12" fontWeight="700" fill={SLATE}>
                {r.label}
              </text>
              <rect x="12" y={y0} width={r.width} height="40" fill="#eef2f7" />
              {r.events.map((e) => (
                <text key={e.name} x={e.x} y={y0 - 6} textAnchor="middle" fontSize="11.5" fill="#b91c1c">
                  {e.name}
                </text>
              ))}
              {r.bands.map(([x, w]) => (
                <rect key={x} x={x} y={y0} width={w} height="40" fill="#fecaca" />
              ))}
              {r.grays.map((x) => (
                <circle key={x} cx={x} cy={y0 + 30} r="3.5" fill="#94a3b8" data-dot="gray" />
              ))}
              {r.blues.map((b) => (
                <g key={b.n} data-dot="blue">
                  <circle cx={b.x} cy={y0 + b.dy} r="11" fill={BLUE} stroke="#fff" strokeWidth="2" />
                  <text x={b.x} y={y0 + b.dy + 5} textAnchor="middle" fontSize="14" fontWeight="800" fill="#fff">
                    {b.n}
                  </text>
                </g>
              ))}
            </g>
          )
        })}
      </svg>
      <p className="sr-only">
        図の代わりの文：1971年から2026年までを10年ずつ並べた図。大きく下がっている間に、1か月で8%以上上がった月が11回あった。それ以外の時期に来た8%以上の月は16回。
      </p>
    </figure>
  )
}

/** 5章：322か月のうち10か月は約3% */
export function TenMonths() {
  return (
    <div className="my-6 mb-8" role="img" aria-label="322か月のうち10か月は約3%">
      <div className="h-[26px] bg-slate-200 rounded overflow-hidden">
        <div className="h-full" style={{ width: '3.1%', background: BLUE }} />
      </div>
      <div className="flex justify-between text-sm mt-[6px]">
        <b style={{ color: BLUE }}>10か月（約3%）</b>
        <span className="text-[#5b6675]">322か月</span>
      </div>
    </div>
  )
}

/** 5章の見方（凡例） */
export function TimeLegend() {
  return (
    <div className="leading-[2.1] my-5">
      <div>
        <span className="inline-block w-[22px] h-[14px] align-[-1px]" style={{ background: '#fecaca' }} />{' '}
        <b>大きく下がっている間</b>（最高値から15%以上）
      </div>
      <div>
        <span className="inline-block w-5 h-5 rounded-full align-[-4px]" style={{ background: BLUE }} /> その間に、
        <b>1か月で8%以上</b>上がった月
      </div>
    </div>
  )
}

/** 1・2・3 の番号つきの箇条書き */
export function NumList({ items }: { items: ReactNode[] }) {
  return (
    <ol className="pl-[1.4em] mt-2 mb-[18px] list-decimal marker:font-extrabold marker:text-[#155dfc]">
      {items.map((it, i) => (
        <li key={i} className="mb-2 leading-[1.7]">
          {it}
        </li>
      ))}
    </ol>
  )
}
