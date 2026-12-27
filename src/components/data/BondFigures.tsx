import { useState } from 'react'
import { HBars } from './SlimParts'

/** 9本目（債券って、そもそも何？）の図。見本は claude.ai の「見本：債券って、そもそも何？」 */

/** 100円を年2%で10年貸したときの、お金の出入り */
export function CashFlow() {
  return (
    <figure className="my-8">
      <svg
        viewBox="0 0 340 190"
        role="img"
        aria-label="最初に100円を貸し、毎年2円の利息を10回受け取り、10年後に100円が戻る図"
        className="block w-full h-auto"
      >
        <line x1="14" x2="326" y1="120" y2="120" stroke="#94a3b8" strokeWidth="2" />
        <rect x="14" y="120" width="26" height="44" rx="3" fill="#94a3b8" />
        <text x="48" y="150" fontSize="15" fontWeight="700" fill="#5b6675">
          100円を貸す
        </text>
        <g fill="#155dfc">
          <rect x="52" y="108" width="16" height="12" />
          <rect x="79" y="108" width="16" height="12" />
          <rect x="106" y="108" width="16" height="12" />
          <rect x="133" y="108" width="16" height="12" />
          <rect x="160" y="108" width="16" height="12" />
          <rect x="187" y="108" width="16" height="12" />
          <rect x="214" y="108" width="16" height="12" />
          <rect x="241" y="108" width="16" height="12" />
          <rect x="268" y="108" width="16" height="12" />
          <rect x="298" y="108" width="28" height="12" />
          <rect x="298" y="50" width="28" height="55" rx="3" />
        </g>
        <text x="52" y="96" fontSize="15" fontWeight="700" fill="#155dfc">
          毎年2円の利息（10回）
        </text>
        <text x="326" y="40" fontSize="15" fontWeight="700" fill="#155dfc" textAnchor="end">
          10年後、100円が戻る
        </text>
        <text x="326" y="150" fontSize="14" fill="#5b6675" textAnchor="end">
          10年後（満期）
        </text>
      </svg>
    </figure>
  )
}

/** 値段と利回りのシーソー */
export function Seesaw() {
  return (
    <figure className="my-8">
      <svg
        viewBox="0 0 340 200"
        role="img"
        aria-label="債券の値段が下がると利回りが上がり、値段が上がると利回りが下がるシーソーの図"
        className="block w-full h-auto"
      >
        <path d="M170 118 L146 170 L194 170 Z" fill="#94a3b8" />
        <line x1="40" y1="146" x2="300" y2="90" stroke="#0f172a" strokeWidth="7" strokeLinecap="round" />
        <circle cx="62" cy="116" r="24" fill="#c81e1e" />
        <circle cx="278" cy="70" r="24" fill="#155dfc" />
        <text x="62" y="124" fontSize="24" fontWeight="800" fill="#fff" textAnchor="middle">
          ↓
        </text>
        <text x="278" y="78" fontSize="24" fontWeight="800" fill="#fff" textAnchor="middle">
          ↑
        </text>
        <text x="62" y="82" fontSize="16" fontWeight="800" fill="#c81e1e" textAnchor="middle">
          値段が下がる
        </text>
        <text x="278" y="36" fontSize="16" fontWeight="800" fill="#155dfc" textAnchor="middle">
          利回りが上がる
        </text>
        <text x="62" y="182" fontSize="14" fill="#5b6675" textAnchor="middle">
          100円→約91円
        </text>
        <text x="278" y="130" fontSize="14" fill="#5b6675" textAnchor="middle">
          2%→3%
        </text>
      </svg>
    </figure>
  )
}

export type TableCell = { t: string; tone?: 'ok' | 'ng' }

/** 1列目が見出しの表。wide は1列目を広くする */
export function Table({ head, rows, wide = false }: { head: string[]; rows: TableCell[][]; wide?: boolean }) {
  const cell = 'py-3 px-1 border-b border-slate-200 leading-[1.5]'
  return (
    <table className="w-full border-collapse text-[15px] mt-7 mb-8">
      <thead>
        <tr>
          {head.map((t, i) => (
            <th
              key={i}
              className={`${cell} text-sm text-[#5b6675] ${i ? 'text-center' : `text-left ${wide ? 'w-[45%]' : ''}`}`}
            >
              {t}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r[0].t}>
            {r.map((c, i) =>
              i === 0 ? (
                <th key={i} scope="row" className={`${cell} text-left font-bold`}>
                  {c.t}
                </th>
              ) : (
                <td
                  key={i}
                  className={`${cell} text-center font-bold ${c.tone === 'ng' ? 'text-[#c81e1e]' : c.tone === 'ok' ? 'text-[#155dfc]' : ''}`}
                >
                  {c.t}
                </td>
              ),
            )}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** 年2%・残り n 年の債券（額面100円、利息は年1回）を、市場の金利 r% で値付けした値段 */
export function bondPrice(r: number, years: number, coupon = 2): number {
  const y = r / 100
  let v = 0
  for (let t = 1; t <= years; t++) v += coupon / (1 + y) ** t
  return v + 100 / (1 + y) ** years
}

const ANSWERS = [
  { label: '約99円', reply: '正解は、約91円。思ったより大きく下がります。' },
  { label: '約91円', reply: '正解です。約91円になります。' },
  { label: '約70円', reply: '正解は、約91円。そこまでは下がりません。' },
]

/** 3択：金利が2%から3%に上がったら、いくらで売れる？ 解説は選ぶまで隠す（HTML には入る） */
export function PriceQuiz() {
  const [picked, setPicked] = useState<number | null>(null)
  return (
    <section aria-labelledby="bond-quiz" className="border-2 border-[#155dfc] rounded-[14px] px-[18px] pt-6 pb-1 mb-10">
      <p className="mb-[14px] leading-[1.75]">
        あなたは、毎年2円もらえる債券を100円で買いました。満期まで、あと10年あります。
      </p>
      <p className="mb-[14px] leading-[1.75]">
        そのあと、世の中の金利が<b>2%から3%に上がりました</b>。新しい債券なら、同じ100円で毎年3円もらえます。
      </p>
      <p id="bond-quiz" className="mb-[14px] text-[21px] font-extrabold leading-[1.5]">
        あなたの債券は、今いくらで売れるでしょう？
      </p>
      <div className="grid gap-[10px] mb-5">
        {ANSWERS.map((a, i) => (
          <button
            key={a.label}
            type="button"
            aria-pressed={picked === i}
            onClick={() => setPicked(i)}
            className={`min-h-[52px] px-3 py-2 rounded-[10px] border-[1.5px] text-[17px] font-bold cursor-pointer focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-slate-900 ${picked === i ? 'bg-[#eaf1ff] border-[#155dfc] text-[#0f3fbf]' : 'bg-white border-slate-400 text-slate-900'}`}
          >
            {a.label}
          </button>
        ))}
      </div>
      <div aria-live="polite" hidden={picked === null}>
        <p className="mb-[14px] leading-[1.75]">
          <b>{picked === null ? '' : ANSWERS[picked].reply}</b>
        </p>
        <p className="mb-[14px] leading-[1.75]">
          新しい債券より、毎年1円ずつ少ない。それが10年続くので、差は10円ほどになります。先の1円は今の1円より少し軽く数えるので、値下がりは約9円です。
        </p>
        <p className="mb-[14px] font-bold">金利がほかの数字に変わったら</p>
        <HBars
          rows={[
            { name: '1%に下がる', sub: '', value: '約109円', width: 100 },
            { name: '2%のまま', sub: '', value: '100円', width: 91.4 },
            { name: '3%に上がる', sub: '', value: '約91円', width: 83.6, tone: 'bad' },
            { name: '4%に上がる', sub: '', value: '約84円', width: 76.5, tone: 'bad' },
          ]}
        />
      </div>
    </section>
  )
}
