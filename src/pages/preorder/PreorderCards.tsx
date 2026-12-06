import type { ReactNode } from 'react'
import {
  CalendarDays,
  CircleCheck,
  Flag,
  PencilRuler,
  PiggyBank,
  RefreshCw,
  Repeat,
  Ruler,
  Truck,
  Zap,
} from 'lucide-react'

/**
 * 先行予約のページの「カードを積む」見せ方（v0.7 の見本、2026-12-06）。
 * 1つの話を1枚のカードにし、角のラベル・強調は1枚に1か所・文章を図にする。
 * 色は青（blue-700）とオレンジ（orange-500）の2色まで。数字であおらない（legal-check・brand.md）。
 * 文の中身は v0.6 のまま（並べ方と見せ方だけを変えた）。
 */

/** 強調（オレンジ・少し大きく） */
export function Em({ children }: { children: ReactNode }) {
  return <span className="text-orange-500 text-[1.12em]">{children}</span>
}

/** 蛍光ペンの下線 */
export function Marker({ children }: { children: ReactNode }) {
  return <span className="bg-[linear-gradient(transparent_62%,#fde68a_62%)] px-0.5">{children}</span>
}

export function Card({ tab, children, id }: { tab: string; children: ReactNode; id?: string }) {
  return (
    <section
      id={id}
      className="relative bg-white rounded-3xl shadow-[0_10px_30px_rgba(29,78,216,0.08)] ring-1 ring-sky-100 overflow-hidden"
    >
      <p className="absolute top-0 left-0 bg-blue-700 text-white font-bold text-[15px] md:text-base px-5 py-2 rounded-br-3xl">
        {tab}
      </p>
      <div className="pt-16 pb-8 px-5 md:px-8 text-gray-700 leading-relaxed [word-break:auto-phrase]">{children}</div>
    </section>
  )
}

const TITLE = 'text-[24px] md:text-[30px] font-black text-gray-800 leading-snug [text-wrap:balance]'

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

/* ---------- 1. つかみ ---------- */

export function HeroCard() {
  return (
    <section className="relative bg-white rounded-3xl shadow-[0_10px_30px_rgba(29,78,216,0.08)] ring-1 ring-sky-100 overflow-hidden">
      <div className="relative h-40 md:h-52">
        <img src="/images/hero-izu.jpeg" alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/10 to-black/40" />
        <p className="absolute top-0 left-0 bg-blue-700 text-white font-bold text-[15px] md:text-base px-5 py-2 rounded-br-3xl">
          5日間、ありがとうございました
        </p>
      </div>
      <div className="px-5 md:px-8 pt-6 pb-8 [word-break:auto-phrase]">
        <h1 className="text-[30px] md:text-[40px] font-black text-gray-800 leading-[1.35]">
          <span className="text-blue-700">堅牢な</span>資産運用の
          <br />
          仕組みを、
          <Marker>
            <Em>自分の手で</Em>
          </Marker>
          作る
        </h1>
        <p className="mt-4 text-gray-600">
          測る・設計する・引っ越す・積み立てる・戻す。ずっと続けられる仕組みを、講義と道具でそろえます。
        </p>
        <div className="mt-6 flex flex-wrap gap-2 text-sm font-bold">
          <span className="rounded-full bg-blue-50 text-blue-700 px-3 py-1.5">正式販売開始：2027年2月1日</span>
          <span className="rounded-full bg-orange-50 text-orange-600 px-3 py-1.5">先行予約：1月31日まで</span>
        </div>
      </div>
    </section>
  )
}

/* ---------- 2. ここまでのおさらい ---------- */

const RECAP: ReactNode[] = [
  <>
    長期の運用で大切なのは、災害が来たとしても<b className="text-blue-700">ずっと続けられること</b>
  </>,
  <>そのために、自分のリスク許容度を知ること</>,
  <>基準からずれていないかを確かめる方法</>,
]

export function RecapCard() {
  return (
    <Card tab="ここまでのおさらい">
      <h2 className={TITLE}>
        ここまでは、
        <br />
        仕組みづくりの<Em>前半</Em>です
      </h2>
      <ol className="mt-6 space-y-3">
        {RECAP.map((text, i) => (
          <li key={i} className="flex items-start gap-3 rounded-2xl bg-sky-50 px-4 py-3">
            <span className="shrink-0 w-7 h-7 rounded-full bg-blue-700 text-white text-sm font-bold flex items-center justify-center">
              {i + 1}
            </span>
            <span className="pt-0.5">{text}</span>
          </li>
        ))}
      </ol>

      {/* 前半・後半のバー */}
      <div className="mt-8">
        <div className="flex h-11 rounded-full overflow-hidden text-xs md:text-sm font-bold">
          <div className="w-1/2 bg-blue-700 text-white flex items-center justify-center">前半：メールと無料の診断</div>
          <div className="w-1/2 bg-[repeating-linear-gradient(135deg,#fed7aa_0_8px,#ffedd5_8px_16px)] text-orange-700 flex items-center justify-center">
            後半：このプログラム
          </div>
        </div>
      </div>
      <p className="mt-6">
        このページでは、その先を完成させるための「お金の仕組み化プログラム」の中身と、先行予約のご案内をまとめています。
      </p>
    </Card>
  )
}

/* ---------- 3. 無料の診断との違い ---------- */

const FLOW = [
  { icon: Ruler, label: '測る' },
  { icon: PencilRuler, label: '設計する' },
  { icon: Truck, label: '引っ越す' },
  { icon: PiggyBank, label: '毎月\n積み立てる' },
  { icon: RefreshCw, label: '定期的に\n戻す' },
]

function FlowDiagram() {
  return (
    <div className="mt-6 rounded-2xl bg-sky-50 px-2 py-5">
      <div className="grid grid-cols-5 gap-1">
        {FLOW.map(({ icon: Icon, label }, i) => (
          <div key={label} className="relative flex flex-col items-center text-center">
            {i < FLOW.length - 1 && (
              <span aria-hidden className="absolute top-6 left-[calc(50%+24px)] right-[calc(-50%+24px)] h-0.5 bg-blue-300" />
            )}
            <span className="relative z-10 w-12 h-12 rounded-full bg-white ring-2 ring-blue-600 text-blue-700 flex items-center justify-center">
              <Icon className="w-6 h-6" strokeWidth={2} aria-hidden />
            </span>
            <span className="mt-2 text-[12px] md:text-sm font-bold text-gray-800 leading-tight whitespace-pre-line">
              {label}
            </span>
          </div>
        ))}
      </div>
      {/* どこまでを受け持つか */}
      <div className="mt-5 grid grid-cols-5 gap-1 text-[11px] md:text-xs font-bold">
        <div className="col-span-2 rounded-full bg-gray-200 text-gray-600 text-center py-1.5">無料の診断：一部</div>
      </div>
      <div className="mt-2 grid grid-cols-5 gap-1 text-[11px] md:text-xs font-bold">
        <div className="col-span-5 rounded-full bg-blue-700 text-white text-center py-1.5">
          お金の仕組み化プログラム：1〜5の全部
        </div>
      </div>
    </div>
  )
}

export function DifferenceCard({ compare }: { compare: ReactNode }) {
  return (
    <Card tab="無料の診断との違い">
      <h2 className={TITLE}>
        診断の結果が分かっても、
        <br />
        家は<Em>1ミリも</Em>強くなりません
      </h2>
      <p className="mt-5">
        無料のリスク許容度診断とポートフォリオ診断で分かるのは、
        <b>自分の耐震基準と、今の家がそれを満たしているかどうか</b>です。ここまでは、とても大切な一歩です。
      </p>
      <p className="mt-4">
        プログラムでは、その先をやります。
        <Marker>基準に合う家を設計して、建てて、住み続けるための点検と、大地震の日の手順まで</Marker>
        を、自分の手でそろえます。
      </p>

      <h3 className="mt-8 text-lg md:text-xl font-bold text-gray-800">
        いちばん大きい違いは、<span className="text-blue-700">入口から最後までが一本につながる</span>こと
      </h3>
      <FlowDiagram />
      <p className="mt-6">
        一連の流れを講義形式の動画でご案内し、道具を使って実践できるようになっています。
      </p>

      <div className="mt-6 rounded-2xl border-2 border-orange-200 bg-orange-50 px-4 py-4">
        <p className="font-bold text-gray-800">途中のどこかが抜けると、そこで手が止まります。</p>
        <p className="mt-1">
          最初の診断から最後のリバランスまでがつながって、はじめて
          <b className="text-orange-600">ずっと続けられる仕組み</b>になります。
        </p>
      </div>

      <h3 className="mt-10 mb-4 text-lg md:text-xl font-bold text-gray-800">くわしく比べると</h3>
      {compare}
    </Card>
  )
}

/* ---------- 4. 1年の使い方 ---------- */

const YEAR_STEPS = [
  { icon: Ruler, when: '最初に一度', what: '耐震基準を7つの段階で測り、配分を決める。暴落の日に使う待機資金の額も決める', repeat: false },
  { icon: CalendarDays, when: '毎月', what: '今月どこにいくら積み立てるかを確かめる', repeat: true },
  { icon: RefreshCw, when: '半年〜1年に一度', what: 'ずれを確かめて、戻す', repeat: true },
  { icon: Zap, when: '暴落の日', what: '決めてある額を、待機資金から入れる', repeat: false },
  { icon: Flag, when: '人生の節目', what: '耐震基準を測り直して、配分を見直す', repeat: false },
]

export function YearCard() {
  return (
    <Card tab="1年の使い方">
      <h2 className={TITLE}>
        一度建てた家に、
        <br />
        <Em>点検しながら</Em>住み続ける
      </h2>
      <ol className="mt-6">
        {YEAR_STEPS.map(({ icon: Icon, when, what, repeat }, i) => (
          <li key={when} className="relative flex gap-4 pb-6 last:pb-0">
            {i < YEAR_STEPS.length - 1 && (
              <span aria-hidden className="absolute left-6 top-12 bottom-0 w-0.5 bg-blue-200" />
            )}
            <span
              className={`relative z-10 shrink-0 w-12 h-12 rounded-full flex items-center justify-center ${
                when === '暴落の日' ? 'bg-orange-500 text-white' : 'bg-blue-700 text-white'
              }`}
            >
              <Icon className="w-6 h-6" strokeWidth={2} aria-hidden />
            </span>
            <div className="pt-1">
              <p className="font-bold text-blue-700 flex items-center gap-2">
                {when}
                {repeat && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-blue-50 rounded-full px-2 py-0.5">
                    <Repeat className="w-3 h-3" aria-hidden />
                    くり返す
                  </span>
                )}
              </p>
              <p className="mt-1">{what}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-6 flex items-start gap-2 font-bold text-gray-800">
        <CircleCheck className="w-5 h-5 mt-0.5 shrink-0 text-blue-700" aria-hidden />
        そのための道具です。
      </p>
    </Card>
  )
}
