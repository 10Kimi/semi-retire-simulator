/**
 * 「1,000万円は、いくらまで減って、何年で戻ったか」の一覧（FI_project #225）。
 * 文字として HTML に入る（prerender で残る）。棒の長さは最長の年数を 100% にした割合。
 */

export type RecoveryItem = {
  year: string
  name?: string
  /** 谷での金額（1,000万円が → ） */
  trough: string
  /** 戻るまでの年数（数値） */
  years: number
  highlight?: boolean
}

export default function RecoveryList({ items }: { items: RecoveryItem[] }) {
  const max = Math.max(...items.map((i) => i.years))
  return (
    <ol className="list-none m-0 mb-3 p-0 not-prose">
      {items.map((it) => (
        <li
          key={it.year}
          className="border-t border-slate-200 py-[11px] grid grid-cols-[minmax(0,1fr)_auto] gap-x-[10px] gap-y-0.5 leading-normal text-[15px]"
        >
          <div>
            <b>{it.year}</b> {it.name}
          </div>
          <div className="text-right whitespace-nowrap">
            1,000万円 → <b>{it.trough}</b>
          </div>
          <div className="col-span-2 flex items-center gap-2">
            <i
              aria-hidden="true"
              className={`h-3.5 rounded-r flex-none ${it.highlight ? 'bg-blue-600' : 'bg-blue-300'}`}
              style={{ width: `${((it.years / max) * 84).toFixed(1)}%` }}
            />
            <span className={it.highlight ? 'font-extrabold' : ''}>{it.years.toFixed(1)}年</span>
          </div>
        </li>
      ))}
    </ol>
  )
}
