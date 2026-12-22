/**
 * 「伸びたのは、戻ったあとだった」の3つの並び（FI_project #225）。
 */

export type AfterRecoveryItem = {
  title: string
  /** 例：1,000万円 → 637万円 */
  drop: string
  /** 例：6.6年で戻る */
  back: string
  /** 例：今 約1億1,554万円 */
  now: string
}

export default function AfterRecovery({ items }: { items: AfterRecoveryItem[] }) {
  return (
    <div className="grid gap-[14px] min-[620px]:grid-cols-3 mb-4 not-prose">
      {items.map((it) => (
        <div key={it.title} className="border-t-[3px] border-slate-900 pt-2.5">
          <h3 className="font-bold text-gray-800 mb-1">{it.title}</h3>
          <p className="m-0 leading-[1.7]">
            {it.drop}
            <br />
            {it.back}
          </p>
          <p className="m-0 text-[26px] leading-snug font-extrabold text-blue-600">{it.now}</p>
        </div>
      ))}
    </div>
  )
}
