import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { track } from '@vercel/analytics'
import { SP, SS } from './SlimParts'

/** 10本目（S&P500やオルカンだけで、大丈夫？）の図。見本は 集客/下書き/データのページ_SP500だけで大丈夫_見本.html */

const BLUE = '#155dfc'
const RED = '#c81e1e'

/** 灰色の帯いっぱいを 100 とした割合の棒 */
export type ShareRow = { name: string; sub?: string; value: string; width: number; bad?: boolean }

export function ShareBars({ rows }: { rows: ShareRow[] }) {
  return (
    <div className="mb-9 mt-7 grid gap-[26px]">
      {rows.map((r) => (
        <div key={`${r.name}${r.sub ?? ''}`}>
          <p className="m-0 flex items-baseline justify-between gap-[10px] font-bold leading-[1.4]">
            <span>
              {r.name}
              {r.sub && <small className="block text-sm font-normal text-[#5b6675]">{r.sub}</small>}
            </span>
            <b className="whitespace-nowrap text-[26px] tabular-nums" style={r.bad ? { color: RED } : undefined}>
              {r.value}
            </b>
          </p>
          <span aria-hidden="true" className="mt-[10px] block rounded-r-[5px] bg-[#e8edf5]">
            <i
              className="block h-[26px] rounded-r-[5px]"
              style={{ width: `${r.width}%`, background: r.bad ? RED : BLUE }}
            />
          </span>
        </div>
      ))}
    </div>
  )
}

/** 1,000万円のうち、残った額（青）と減った額（赤） */
export function FallBars({ rows }: { rows: { name: string; left: number }[] }) {
  return (
    <div className="mb-4 mt-7 grid gap-[22px]">
      {rows.map((r) => (
        <div key={r.name}>
          <p className="mb-2 font-bold leading-[1.4]">{r.name}</p>
          <div className="flex h-12 overflow-hidden whitespace-nowrap rounded-lg text-center font-extrabold leading-[48px]">
            <span className="text-[18px] text-white" style={{ background: BLUE, width: `${r.left / 10}%` }}>
              {r.left}万円
            </span>
            <span className="flex-1 bg-[#fbd5d5] text-[15px] text-[#a31515]">−{1000 - r.left}万</span>
          </div>
        </div>
      ))}
    </div>
  )
}

/** 2007年6月の1,000万円：株・米国10年国債・金（円建て、月ごと）。値は見本の計算済みの線そのまま */
export function LehmanThreeLines() {
  return (
    <figure className="my-8">
      <svg
        viewBox="0 0 340 300"
        role="img"
        aria-label="2007年6月の1,000万円が、2009年3月に株は416万円、国債は約1,020万円、金は約1,120万円になった線の図"
        className="block h-auto w-full"
      >
        <line x1="6" x2="248" y1="117.7" y2="117.7" stroke="#94a3b8" strokeDasharray="4 4" />
        <text x="6" y="16" fontSize="14" fill="#5b6675">
          点線は1,000万円
        </text>
        <line x1="175.4" x2="175.4" y1="28" y2="270" stroke="#cbd5e1" />
        <polyline
          points="6.0,117.7 14.1,117.0 22.1,126.0 30.2,113.2 38.3,97.4 46.3,91.4 54.4,89.2 62.5,72.7 70.5,64.7 78.6,68.1 86.7,80.0 94.7,81.9 102.8,75.3 110.9,59.6 118.9,84.9 127.0,94.5 135.1,117.2 143.1,137.2 151.2,135.2 159.3,126.6 167.3,96.9 175.4,88.8 183.5,95.7 191.5,90.7 199.6,85.9 207.7,95.4 215.7,89.8 223.8,87.1 231.9,77.6 239.9,59.1 248.0,54.8"
          fill="none"
          stroke="#b7791f"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <polyline
          points="6.0,117.7 14.1,117.4 22.1,119.6 30.2,119.4 38.3,117.0 46.3,119.0 54.4,114.4 62.5,116.6 70.5,117.6 78.6,126.5 86.7,124.7 94.7,124.1 102.8,121.9 110.9,119.6 118.9,111.0 127.0,112.5 135.1,128.9 143.1,129.9 151.2,121.9 159.3,126.4 167.3,125.9 175.4,112.3 183.5,111.4 191.5,123.5 199.6,131.0 207.7,132.6 215.7,131.3 223.8,135.7 231.9,137.0 239.9,139.2 248.0,140.4"
          fill="none"
          stroke="#155dfc"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <polyline
          points="6.0,117.7 14.1,118.8 22.1,137.2 30.2,133.8 38.3,125.7 46.3,145.5 54.4,140.3 62.5,162.5 70.5,166.8 78.6,182.3 86.7,171.7 94.7,164.0 102.8,167.6 110.9,178.9 118.9,171.1 127.0,184.3 135.1,226.4 143.1,240.7 151.2,247.6 159.3,250.0 167.3,253.9 175.4,254.6 183.5,241.4 191.5,236.8 199.6,233.5 207.7,234.8 215.7,224.5 223.8,224.9 231.9,223.2 239.9,222.1 248.0,218.2"
          fill="none"
          stroke="#c81e1e"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />
        <circle cx="175.4" cy="254.6" r="6" fill="#c81e1e" stroke="#fff" strokeWidth="2" />
        <text x="185" y="271" fontSize="17" fontWeight="800" fill="#c81e1e">
          416万円
        </text>
        <text x="254" y="60" fontSize="15" fontWeight="700" fill="#8a5a12">
          金
        </text>
        <text x="254" y="145" fontSize="15" fontWeight="700" fill="#155dfc">
          米国の国債
        </text>
        <text x="254" y="223" fontSize="15" fontWeight="700" fill="#c81e1e">
          S&amp;P500
        </text>
        <text x="62" y="292" fontSize="14" fill="#5b6675" textAnchor="middle">
          2008年
        </text>
        <text x="159" y="292" fontSize="14" fill="#5b6675" textAnchor="middle">
          2009年
        </text>
      </svg>
    </figure>
  )
}

const ANSWERS: { label: string; reply: ReactNode }[] = [
  {
    label: '416万円でも、持っていられる',
    reply:
      '揺れには、かなり強いほうかもしれません。ただ、近いうちに使うお金が入っていると、持っていたくても売ることになります。',
  },
  {
    label: '650万円くらいまで',
    reply:
      '2007年からの例では、株5割の人がいちばん減ったときと同じくらいです。今の持ち方は、その範囲に入っていますか？',
  },
  {
    label: '800万円くらいまで',
    reply:
      '2007年からの例では、株3割の人がいちばん減ったときと同じくらいです。S&P500だけだと、揺れが大きすぎるかもしれません。',
  },
  {
    label: '分からない',
    reply: '実際に減ってみないと、なかなか分からないものです。だから、暴落が来る前に確かめておきます。',
  },
]

/** 1問の質問。答えはこの画面の中だけで使い、どこにも送らない・残さない */
export function HowLowQuiz() {
  const [picked, setPicked] = useState<number | null>(null)
  return (
    <section aria-labelledby="how-low" className="mb-10 rounded-[14px] border-2 border-[#155dfc] px-[18px] pb-1 pt-6">
      <p id="how-low" className="mb-[14px] text-[21px] font-extrabold leading-[1.5]">
        1,000万円がいくらになるまで、売らずにいられますか？
      </p>
      <div className="mb-5 grid gap-[10px]">
        {ANSWERS.map((a, i) => (
          <button
            key={a.label}
            type="button"
            aria-pressed={picked === i}
            onClick={() => setPicked(i)}
            className={`min-h-[52px] rounded-[10px] border-[1.5px] px-3 py-2 text-[17px] font-bold leading-[1.4] ${
              picked === i ? 'border-[#155dfc] bg-[#eaf1ff] text-[#0f3fbf]' : 'border-slate-400 bg-white'
            }`}
          >
            {a.label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {picked !== null && (
          <>
            <SP>{ANSWERS[picked].reply}</SP>
            <SP>
              どこまで値下がりしても、売らずにいられるか。これを<b>リスク許容度</b>
              と呼びます。気持ちだけでなく、資産や年収でも変わります。
            </SP>
            <Link
              to="/risk?utm_source=data&utm_medium=page&utm_content=sp500-quiz"
              onClick={() => track('data_to_risk', { page: 'sp500-quiz' })}
              className="mb-2 block rounded-[10px] bg-[#155dfc] px-4 py-[15px] text-center text-lg font-bold leading-[1.55] text-white no-underline"
            >
              <span className="block whitespace-nowrap">自分のリスク許容度を</span>
              <span className="block whitespace-nowrap">確かめる（5分）→</span>
            </Link>
            <SS className="text-center">無料・登録なし</SS>
          </>
        )}
      </div>
    </section>
  )
}
