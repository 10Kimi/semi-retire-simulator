import type { ReactNode } from 'react'
import { ACCENT_BLUE } from './DataParts'

/**
 * 2・3・6本目の「文を減らして、図で分かる形」の共通の部品（FI_project #232）。
 * #230 の DataParts に足りないものだけをここに置く。見本は 集客/下書き/データのページ{2,3,6}_見本.html
 * 余白の設定（段落の間 24px・章の間 88px・図の上下 32px・行の高さ 1.9）は、この3ページだけにかける。
 * 章の間は DataH2 の slim、図の上下は各図の my-8、段落は SP・SS。8本目とほかのページは変えない。
 */

/** 段落（行の高さ 1.9、下の余白 24px） */
export function SP({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`mb-6 leading-[1.9] ${className}`}>{children}</p>
}

/** 小さい注（14px、灰色）。余白は SP と同じ */
export function SS({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <p className={`mb-6 text-sm leading-[1.8] text-[#5b6675] ${className}`}>{children}</p>
}

/** 横の棒：名前・小さい説明・右に金額。width は最長を 100 とした % */
export type HBarRow = { name: string; sub: string; value: string; width: number; tone?: 'bad' | 'gray' | 'green' }

export function HBars({ rows }: { rows: HBarRow[] }) {
  return (
    <div className="grid gap-[26px] mt-7 mb-9">
      {rows.map((r) => {
        const color = r.tone === 'bad' ? '#c81e1e' : r.tone === 'gray' ? '#cbd5e1' : r.tone === 'green' ? '#0f7a5c' : ACCENT_BLUE
        return (
          <div key={r.name}>
            <p className="m-0 flex justify-between items-baseline gap-[10px] font-bold leading-[1.4]">
              <span>
                {r.name}
                <small className="block text-sm font-normal text-[#5b6675]">{r.sub}</small>
              </span>
              <b
                className="text-[26px] whitespace-nowrap tabular-nums"
                style={r.tone === 'bad' ? { color: '#c81e1e' } : undefined}
              >
                {r.value}
              </b>
            </p>
            {r.width > 0 && (
              <i
                aria-hidden="true"
                className="block h-[26px] rounded-r-[5px] mt-[10px]"
                style={{ width: `${r.width.toFixed(1)}%`, background: color }}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}

/** 大きい数字の2つ並び。red を付けた側が赤 */
export function BigPair({ items }: { items: { value: string; label: string; red?: boolean }[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 mt-7 mb-9 text-center">
      {items.map((it) => (
        <div key={it.label} className="bg-[#f3f6fb] rounded-xl px-2 py-5">
          <b className="block text-[38px] leading-[1.2]" style={{ color: it.red ? '#c81e1e' : ACCENT_BLUE }}>
            {it.value}
          </b>
          <span className="text-sm font-bold">{it.label}</span>
        </div>
      ))}
    </div>
  )
}

/**
 * 65歳の線つきの年齢の帯。横軸は 30〜72歳（42年）。
 * 文字は、labelRight があれば右から、なければ labelLeft（省略時は帯の始まり）から置く（帯の幅に対する %）
 */
export type AgeRow = {
  label: string
  startAge: number
  years: number
  bad?: boolean
  labelLeft?: number
  labelRight?: number
}
const AGE0 = 30
const AGE_SPAN = 42
export const agePct = (a: number) => ((a - AGE0) / AGE_SPAN) * 100

export function AgeBand({ rows }: { rows: AgeRow[] }) {
  const line = `${agePct(65).toFixed(1)}%`
  return (
    <div
      className="relative mt-[30px] mb-11 py-[26px]"
      role="img"
      aria-label={`65歳までの年数。${rows.map((r) => r.label).join('、')}`}
    >
      <em
        className="absolute -top-1 not-italic text-sm font-bold text-slate-600 whitespace-nowrap -translate-x-1/2"
        style={{ left: line }}
      >
        65歳
      </em>
      <div
        className="absolute top-[22px] bottom-[18px] border-l-2 border-dashed border-slate-500"
        style={{ left: line }}
      />
      {rows.map((r) => (
        <div key={r.label} className="relative h-[62px]">
          <span
            className="absolute top-0 text-[15px] font-bold whitespace-nowrap"
            style={
              r.labelRight !== undefined
                ? { right: `${r.labelRight}%` }
                : { left: `${(r.labelLeft ?? agePct(r.startAge)).toFixed(1)}%` }
            }
          >
            {r.label}
          </span>
          <i
            className="absolute top-[27px] h-[18px] rounded-[9px]"
            style={{
              left: `${agePct(r.startAge).toFixed(1)}%`,
              width: `${((r.years / AGE_SPAN) * 100).toFixed(1)}%`,
              background: r.bad ? '#c81e1e' : ACCENT_BLUE,
            }}
          />
        </div>
      ))}
    </div>
  )
}

/** 折りたたみ（details）。閉じていても中身は HTML に入る */
export function Fold({ summary, children }: { summary: string; children: ReactNode }) {
  return (
    <details className="mt-6 mb-8 border border-slate-200 rounded-xl px-4">
      <summary className="cursor-pointer font-bold py-[14px] min-h-12">{summary}</summary>
      {children}
    </details>
  )
}

/** 「手入れは2つ」の表（1本目・8本目で共通）。見本は 集客/下書き/データのページ8_見本.html */
export function FeeTable() {
  const th = 'py-4 px-[6px] text-left font-normal align-middle border-b border-slate-200 text-base leading-[1.5]'
  const td = 'py-4 px-[6px] text-center font-bold align-middle border-b border-slate-200 text-base leading-[1.5]'
  return (
    <table className="w-full border-collapse my-7 mb-9">
      <thead>
        <tr>
          <th className="py-4 px-[6px] text-left font-bold border-b border-slate-200 text-base">変わったもの</th>
          <th className="py-4 px-[6px] text-center font-bold border-b border-slate-200 text-base">手入れ</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th className={th}>
            市場が動いて、
            <br />
            揺れが変わった
          </th>
          <td className={td}>
            元の揺れに戻す
            <br />
            <span className="text-sm font-normal text-[#5b6675]">リバランス</span>
          </td>
        </tr>
        <tr className="bg-[#eaf1ff]">
          <th className={th}>
            暮らしが変わって、
            <br />
            自分が変わった
          </th>
          <td className={`${td} text-[#155dfc]`}>
            乗り換える
            <br />
            <span className="text-sm font-normal text-[#5b6675]">診断をやり直す</span>
          </td>
        </tr>
      </tbody>
    </table>
  )
}
