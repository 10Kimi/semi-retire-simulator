import type { ReactNode } from 'react'

/**
 * LP の「カードを積む」見せ方の共通の部品（/preorder・/free、2026-12-06）。
 * 1つの話を1枚のカードにし、角のラベル・強調は1枚に1か所・文章を図にする。
 * 色は青（blue-700）とオレンジ（orange-500）の2色まで。数字であおらない（legal-check・brand.md）。
 */

/** 強調（オレンジ・少し大きく） */
export function Em({ children }: { children: ReactNode }) {
  return <span className="text-orange-500 text-[1.12em]">{children}</span>
}

/** 蛍光ペンの下線 */
export function Marker({ children, nowrap = false }: { children: ReactNode; nowrap?: boolean }) {
  return (
    <span className={`bg-[linear-gradient(transparent_62%,#fde68a_62%)] px-0.5${nowrap ? ' whitespace-nowrap' : ''}`}>
      {children}
    </span>
  )
}

export function Card({
  tab,
  children,
  id,
  image,
}: {
  tab: string
  children: ReactNode
  id?: string
  /** カードの上に置く写真（src・alt・見せる位置・隅に小さく出す注記） */
  image?: { src: string; alt: string; position?: string; note?: string }
}) {
  return (
    <section
      id={id}
      className="relative bg-white rounded-3xl shadow-[0_10px_30px_rgba(29,78,216,0.08)] ring-1 ring-sky-100 overflow-hidden"
    >
      {image && (
        <div className="relative">
          <img
            src={image.src}
            alt={image.alt}
            loading="lazy"
            className="w-full h-44 md:h-56 object-cover"
            style={{ objectPosition: image.position ?? 'center' }}
          />
          {image.note && (
            <span className="absolute bottom-2 right-3 text-[10px] text-white/80 bg-black/30 rounded px-1.5 py-0.5">
              {image.note}
            </span>
          )}
        </div>
      )}
      <p className="absolute top-0 left-0 bg-blue-700 text-white font-bold text-[15px] md:text-base px-5 py-2 rounded-br-3xl">
        {tab}
      </p>
      <div className={`${image ? 'pt-7' : 'pt-16'} pb-8 px-5 md:px-8 text-gray-700 leading-relaxed [word-break:auto-phrase]`}>
        {children}
      </div>
    </section>
  )
}

export const TITLE = 'text-[24px] md:text-[30px] font-black text-gray-800 leading-snug [text-wrap:balance]'

/** カードを並べる地（薄い水色に点々） */
export function CardStack({ children }: { children: ReactNode }) {
  return (
    <div
      className="bg-sky-50 py-8 md:py-12"
      style={{
        backgroundImage: 'radial-gradient(rgba(14,165,233,0.12) 1.5px, transparent 1.5px)',
        backgroundSize: '22px 22px',
      }}
    >
      <div className="max-w-xl mx-auto px-3 md:px-0 space-y-6 md:space-y-8">{children}</div>
    </div>
  )
}

/** カードの中の帯（言い切りの1文） */
export function Band({ children }: { children: ReactNode }) {
  return (
    <p className="my-6 rounded-2xl bg-blue-700 text-white text-center font-bold text-lg md:text-xl leading-relaxed px-5 py-6 [word-break:auto-phrase]">
      {children}
    </p>
  )
}
