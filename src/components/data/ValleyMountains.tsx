import { VALLEYS } from '../../pages/data/kabuWariai'

/**
 * 実際の上下3つ（FI_project #229）。株100%・5割・2割の、1971年からの「それまでの最高額からの下落」。
 * 線が下にあるほど減っていた時期。赤い点が、15%以上の下落の底。動かさない（図の代わりの文も付ける）。
 */

const W = 360
const H = 92

const ROWS = [
  { w: 100, label: '株100%', n: 12, worst: '58.4%', aria: '株100%。15%以上の下落は12回、いちばん深いところで58.4%減' },
  { w: 50, label: '株5割・現金5割', n: 5, worst: '34.2%', aria: '株5割。15%以上の下落は5回、いちばん深いところで34.2%減' },
  { w: 20, label: '株2割・現金8割', n: 1, worst: '15.1%', aria: '株2割。15%以上の下落は1回、15.1%減' },
] as const

const x = (i: number, n: number) => 2 + ((W - 4) * i) / (n - 1)
const y = (v: number) => 4 + ((H - 22) * -v) / 60

function Valley({ w, aria }: { w: number; aria: string }) {
  const v = VALLEYS[w]
  const n = v.d.length
  const line = v.d.map((d, i) => `L${x(i, n).toFixed(1)} ${y(d).toFixed(1)}`).join('')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="block w-full h-auto max-w-full">
      <line x1="0" x2={W} y1="4" y2="4" stroke="#94a3b8" />
      <path d={`M${x(0, n)} 4${line}L${x(n - 1, n)} 4Z`} fill="#a9c5fb" />
      {v.b.map((i) => (
        <circle key={i} cx={x(i, n)} cy={y(v.d[i])} r="4" fill="#c81e1e" stroke="#fff" strokeWidth="1.5" />
      ))}
      {(
        [
          [1980, 108],
          [2000, 348],
          [2020, 588],
        ] as const
      ).map(([yr, i]) => (
        <text key={yr} x={x(i, n)} y={H - 2} textAnchor="middle" fontSize="13" fill="#5b6675">
          {yr}年
        </text>
      ))}
    </svg>
  )
}

export default function ValleyMountains() {
  return (
    <div className="my-4 not-prose">
      {ROWS.map((r) => (
        <div key={r.w}>
          <p className="mt-3.5 mb-0 flex justify-between items-baseline font-bold text-gray-800">
            {r.label}
            <b className="text-[22px]">{r.n}回</b>
          </p>
          <Valley w={r.w} aria={r.aria} />
        </div>
      ))}
      <p className="sr-only">
        図の代わりの文：1971年1月から2026年11月までに、それまでの最高額から15%以上減った回数は、株100%で12回（いちばん深いところで58.4%減）、株5割・現金5割で5回（34.2%減）、株2割・現金8割で1回（15.1%減）。
      </p>
    </div>
  )
}
