import { GROWTH } from '../../pages/data/holdYears'

/**
 * 「増えるのは、後半だった」の棒（FI_project #226）。
 * 毎月3万円の積立の真ん中の金額。灰が入れたお金、青が増えた分。
 * 棒の長さは 30年の最終金額を 100% にした割合。文字として HTML に入る。
 */

const man = (n: number) => `${n.toLocaleString('ja-JP')}万円`

export default function GrowthBars() {
  const max = Math.max(...GROWTH.map((g) => g.median))
  return (
    <div className="not-prose">
      <div className="flex gap-[18px] text-sm text-slate-600 mb-2.5" aria-hidden="true">
        <span className="flex items-center">
          <i className="inline-block w-3 h-3 mr-1.5 bg-slate-300" />
          入れたお金
        </span>
        <span className="flex items-center">
          <i className="inline-block w-3 h-3 mr-1.5 bg-blue-600" />
          増えた分
        </span>
      </div>
      <ul className="list-none m-0 mb-3.5 p-0 grid gap-3.5">
        {GROWTH.map((g) => (
          <li key={g.years} className="leading-normal">
            <b>{g.years}年</b>　{man(g.invested)} → <b>{man(g.median)}</b>
            <br />
            増えた分 {man(g.gain)}
            <span className="flex h-[30px] mt-1" aria-hidden="true">
              <i
                className="block h-full bg-slate-300"
                style={{ width: `${((g.invested / max) * 100).toFixed(1)}%` }}
              />
              <i
                className="block h-full bg-blue-600 rounded-r ml-0.5"
                style={{ width: `${((g.gain / max) * 100).toFixed(1)}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
