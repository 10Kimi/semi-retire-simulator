import { ACCENT_BLUE } from './DataParts'

/**
 * 2人の棒グラフ（FI_project #230）。株（青）と現金（灰）の積み上げ。上に合計、下に株の%・名前・やり方。
 * 減った額（赤）は loss を渡したときだけ出す。高さは scale（px / 万円）で決め、棒の枠は 270px。
 * 動かすのは呼び出し側（値を変えて渡す）。この部品は状態を持たない。
 */

export type Person = {
  name: string
  how: string
  stock: number
  cash: number
  /** 合計の表記。省略すると 株＋現金 を四捨五入して「N万円」 */
  total?: string
  /** 減った額の表記（2行：額と割合）。省略すると出さない */
  loss?: [string, string]
}

const man = (v: number) => `${Math.round(v).toLocaleString('ja-JP')}万円`

export default function TwoBars({
  people,
  scale,
  showLoss = false,
}: {
  people: Person[]
  /** 1万円あたりの高さ（px） */
  scale: number
  showLoss?: boolean
}) {
  return (
    <div className="grid grid-cols-2 gap-[18px] mt-2 mb-[14px] text-center">
      {people.map((p) => (
        <div key={p.name}>
          <div className="h-[270px] flex flex-col justify-end items-center border-b-2 border-slate-900">
            <b className="text-[21px] leading-[1.3] tabular-nums whitespace-nowrap">{p.total ?? man(p.stock + p.cash)}</b>
            <i
              className="grid place-items-center w-[78%] not-italic text-sm font-bold overflow-hidden whitespace-nowrap text-white rounded-t"
              style={{ height: p.stock * scale, background: ACCENT_BLUE }}
            >
              株
            </i>
            <i
              className="grid place-items-center w-[78%] not-italic text-sm font-bold overflow-hidden whitespace-nowrap text-slate-900 bg-slate-300 mt-[2px]"
              style={{ height: p.cash * scale }}
            >
              現金
            </i>
          </div>
          <p className="font-extrabold text-[17px] mt-[6px] mb-0 tabular-nums">
            株 {Math.round((p.stock / (p.stock + p.cash)) * 100)}%
          </p>
          <h3 className="m-0 text-sm leading-[1.4] font-bold">
            <b className="block text-lg">{p.name}</b>
            {p.how}
          </h3>
          {showLoss && (
            <p className="mt-[6px] mb-0 text-[#c81e1e] font-extrabold text-[19px] leading-[1.35] min-h-[2.7em]">
              {p.loss ? (
                <>
                  {p.loss[0]}
                  <br />
                  {p.loss[1]}
                </>
              ) : null}
            </p>
          )}
        </div>
      ))}
    </div>
  )
}
