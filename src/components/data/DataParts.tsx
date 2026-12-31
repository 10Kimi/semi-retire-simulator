import type { CSSProperties, ReactNode } from 'react'

/**
 * データのページの共通の部品（FI_project #230、8本目が最初の使い手）。
 * 見本は 集客/下書き/データのページ8_見本.html。色の決まりは 集客/指示書/claude-ai-集客.md「データのページの色」
 * - タイトルの帯：画面いっぱいの青 #0f3fbf、白い h1、質問の部分だけ黄色 #ffe08a
 * - 黄色のマーカー #ffe26b は1つの章に1か所まで。いちばん伝えたい文だけに引く（数字・ボタンには引かない）
 */

export const HERO_BLUE = '#0f3fbf'
export const HERO_YELLOW = '#ffe08a'
export const MARKER_YELLOW = '#ffe26b'
export const ACCENT_BLUE = '#155dfc'

/** タイトルの帯。横スクロールを出さないよう、画面いっぱいはレイアウトの外側（article 直下）に置いて作る */
export function DataHero({
  lead,
  question,
  sub,
  note,
}: {
  lead: ReactNode
  question: ReactNode
  sub: string
  note: string
}) {
  return (
    <div className="text-white" style={{ background: HERO_BLUE }}>
      <div className="max-w-3xl mx-auto px-[18px] md:px-6 pt-9 pb-[30px]">
        <h1 className="text-[34px] md:text-[40px] font-bold leading-[1.35] mb-[14px]">
          {lead}
          <br />
          <span className="whitespace-nowrap" style={{ color: HERO_YELLOW }}>
            {question}
          </span>
        </h1>
        <p className="text-base font-bold leading-[1.6]">{sub}</p>
        <p className="text-[13px] leading-[1.6] mt-[6px]" style={{ color: '#dbe6ff' }}>
          {note}
        </p>
      </div>
    </div>
  )
}

/** 「先に結論」の枠。薄い青で、番号つき */
export function Conclusion({ items, slim = false }: { items: ReactNode[]; slim?: boolean }) {
  return (
    <div
      className={`bg-[#eaf1ff] rounded-[10px] text-slate-900 ${slim ? 'px-5 pt-[22px] pb-[10px] mb-8' : 'px-4 pt-4 pb-1 mb-5'}`}
    >
      <b>先に結論</b>
      <ol
        className={`pl-[1.4em] list-decimal marker:font-extrabold marker:text-[#155dfc] ${slim ? 'mt-[14px] mb-2' : 'my-2'}`}
      >
        {items.map((it, i) => (
          <li key={i} className={`leading-[1.7] ${slim ? 'mb-[14px]' : 'mb-[10px]'}`}>
            {it}
          </li>
        ))}
      </ol>
    </div>
  )
}

/** 章の見出し（h2）。左に青い線 */
export function DataH2({ children, slim = false }: { children: ReactNode; slim?: boolean }) {
  return (
    <h2
      className={`border-l-[6px] border-[#155dfc] pl-3 text-2xl font-bold leading-[1.45] text-slate-900 ${slim ? 'mt-[88px] mb-6' : 'mt-[52px] mb-3'}`}
    >
      {children}
    </h2>
  )
}

const markerStyle: CSSProperties = {
  background: `linear-gradient(transparent 48%, ${MARKER_YELLOW} 48%, ${MARKER_YELLOW} 94%, transparent 94%)`,
  WebkitBoxDecorationBreak: 'clone',
  boxDecorationBreak: 'clone',
}

/** 黄色のマーカー（下半分）。改行しても行ごとに付く */
export function Mark({ children }: { children: ReactNode }) {
  return (
    <b className="mk" style={markerStyle}>
      {children}
    </b>
  )
}

/** 青い丸の箇条書き */
export function DotList({
  items,
  className = '',
  slim = false,
}: {
  items: ReactNode[]
  className?: string
  slim?: boolean
}) {
  return (
    <ul className={`list-none p-0 mb-[18px] ${className}`}>
      {items.map((it, i) => (
        <li key={i} className={`relative pl-5 leading-[1.7] ${slim ? 'mb-[14px]' : 'mb-2'}`}>
          <span aria-hidden="true" className="absolute left-1 top-[0.72em] w-[7px] h-[7px] rounded-full bg-[#155dfc]" />
          {it}
        </li>
      ))}
    </ul>
  )
}
