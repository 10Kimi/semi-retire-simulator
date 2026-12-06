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

export function Card({
  tab,
  children,
  id,
  image,
}: {
  tab: string
  children: ReactNode
  id?: string
  /** カードの上に置く写真（src・alt・見せる位置） */
  image?: { src: string; alt: string; position?: string }
}) {
  return (
    <section
      id={id}
      className="relative bg-white rounded-3xl shadow-[0_10px_30px_rgba(29,78,216,0.08)] ring-1 ring-sky-100 overflow-hidden"
    >
      {image && (
        <img
          src={image.src}
          alt={image.alt}
          loading="lazy"
          className="w-full h-44 md:h-56 object-cover"
          style={{ objectPosition: image.position ?? 'center' }}
        />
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
      <div className="relative aspect-[4/3]">
        <img
          src="/images/preorder-couple.jpg"
          alt="リビングでノートパソコンを見ながら笑う夫婦"
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
      </div>
      {/* 写真の下の机のあたりに重ねる白い帯 */}
      <div className="relative -mt-20 md:-mt-24 mx-3 md:mx-5 mb-3 md:mb-5 rounded-2xl bg-white/95 backdrop-blur-sm shadow-[0_6px_20px_rgba(15,23,42,0.10)] px-4 md:px-7 pt-6 pb-6 [word-break:auto-phrase]">
        <h1 className="font-black text-gray-800">
          <span className="block text-[27px] md:text-[38px] leading-tight">
            暴落の日も、<span className="text-orange-500">迷わない。</span>
          </span>
          <span className="block mt-3 text-[19px] md:text-[24px] leading-snug">
            続けられる運用の仕組みを、
            <br />
            <Marker>自分の手で</Marker>作る
          </span>
        </h1>
        <p className="mt-4 text-sm md:text-base text-gray-600">
          測る・設計する・引っ越す・積み立てる・戻す。ずっと続けられる仕組みを、講義と道具でそろえます。
        </p>
        <div className="mt-5 flex flex-wrap gap-2 text-sm font-bold">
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
    <Card
      tab="ここまでのおさらい"
      image={{ src: '/images/preorder-train.jpg', alt: '帰りの電車でスマホを見ながら考える人', position: '70% 35%' }}
    >
      <h2 className={TITLE}>
        ここまでは、
        <br />
        仕組みづくりの<span className="text-blue-700 text-[1.12em]">序章</span>です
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

      {/* 序章・本編のバー（序章は2割。本編＝プログラムの受け持ちのほうがずっと多い） */}
      <div className="mt-8">
        <div className="flex h-11 rounded-full overflow-hidden text-xs md:text-sm font-bold">
          <div className="w-[20%] bg-blue-700 text-white flex items-center justify-center">序章</div>
          <div className="w-[80%] bg-[repeating-linear-gradient(135deg,#fed7aa_0_8px,#ffedd5_8px_16px)] text-orange-700 flex items-center justify-center">
            本編：このプログラム
          </div>
        </div>
        <ul className="mt-2 text-xs text-gray-500 space-y-0.5">
          <li>序章＝ここまでのメールと無料の診断</li>
          <li>本編＝お金の仕組み化プログラム</li>
        </ul>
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

/* ---------- 5. 細かいところの違い ---------- */

function LevelBar({ count, label, strong }: { count: number; label: string; strong?: boolean }) {
  return (
    <div>
      <p className={`text-xs font-bold ${strong ? 'text-blue-700' : 'text-gray-500'}`}>{label}</p>
      <div className="mt-1 flex gap-1">
        {Array.from({ length: count }, (_, i) => (
          <span
            key={i}
            className={`h-4 flex-1 rounded ${strong ? 'bg-blue-600' : 'bg-gray-300'}`}
            style={strong ? { opacity: 0.45 + (0.55 * (i + 1)) / count } : undefined}
          />
        ))}
      </div>
    </div>
  )
}

/** 1000通りの値動きの幅のイメージ（数字は入れない） */
function FanImage() {
  const lines = [
    'M8 92 C 60 80, 120 40, 232 10',
    'M8 92 C 60 82, 120 52, 232 28',
    'M8 92 C 60 84, 120 62, 232 44',
    'M8 92 C 60 86, 120 72, 232 60',
    'M8 92 C 60 88, 120 82, 232 76',
    'M8 92 C 60 92, 120 94, 232 92',
  ]
  return (
    <svg viewBox="0 0 240 104" className="w-full h-auto" aria-hidden>
      <path d="M8 92 C 60 80, 120 40, 232 10 L 232 92 C 120 94, 60 92, 8 92 Z" fill="#dbeafe" />
      {lines.map((d, i) => (
        <path key={i} d={d} fill="none" stroke={i === 3 ? '#1d4ed8' : '#93c5fd'} strokeWidth={i === 3 ? 2.5 : 1.2} />
      ))}
      <line x1="8" y1="100" x2="232" y2="100" stroke="#cbd5e1" strokeWidth="1" />
    </svg>
  )
}

export function DetailCard() {
  return (
    <Card tab="細かいところの違い">
      <h2 className={TITLE}>
        細かいところでも、
        <br />
        違いがあります
      </h2>

      <div className="mt-6 rounded-2xl bg-sky-50 px-4 py-5">
        <p className="text-lg font-bold text-gray-800">
          耐震基準を、3つではなく<Em>7つ</Em>の段階で測ります
        </p>
        <div className="mt-4 space-y-3">
          <LevelBar count={3} label="無料の診断：3つの目安" />
          <LevelBar count={7} label="プログラム：7つの段階" strong />
        </div>
        <p className="mt-4">
          無料の診断は「安定重視・バランス・成長重視」の3つの目安です。基準が細かいほど、自分にちょうど合う配分を設計できます。
        </p>
      </div>

      <div className="mt-4 rounded-2xl bg-sky-50 px-4 py-5">
        <p className="text-lg font-bold text-gray-800">
          その配分で、資産がこの先どう動きうるかを<Em>先に</Em>見ておけます
        </p>
        <div className="mt-4 rounded-xl bg-white px-3 pt-3 pb-1">
          <FanImage />
          <p className="text-[11px] text-gray-400 text-right pb-1">値動きの幅のイメージ</p>
        </div>
        <p className="mt-4">
          10年・20年と続けた場合の推移を、1000通りの値動きで試します（モンテカルロ・シミュレーション）。悪い年が続いた場合の幅まで見ておくと、実際に下がったときにも「想定の内側だ」と分かって、慌てずに続けられます。
        </p>
      </div>
    </Card>
  )
}

/* ---------- 6. 手元に残るもの ---------- */

const KEEP = [
  '自分のリスク許容度（7つの段階のどこにいるか）',
  '自分で決めた目標の配分と、その配分で将来どう動きうるかの幅',
  '今の資産を、目標の配分へ移す手順（口座ごとのワークシート）',
  '毎月の積み立ての決め方（いつもの額に、割高・割安で倍率をかける）と、暴落の日に待機資金をいくら入れるかの決まり',
  '半年〜1年に一度の点検と、どれだけずれたら戻すかの決まり',
]

export function KeepCard() {
  return (
    <Card tab="講義を終えたとき">
      <h2 className={TITLE}>
        手元に、
        <br />
        <Em>自分の運用の設計図</Em>が残ります
      </h2>
      <div
        className="mt-6 rounded-2xl border-2 border-blue-200 px-4 py-5"
        style={{
          backgroundColor: '#eff6ff',
          backgroundImage:
            'linear-gradient(rgba(59,130,246,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(59,130,246,0.08) 1px, transparent 1px)',
          backgroundSize: '16px 16px',
        }}
      >
        <p className="text-sm font-bold text-blue-700 tracking-wider">わたしの運用の設計図</p>
        <ul className="mt-3 space-y-3">
          {KEEP.map((text) => (
            <li key={text} className="flex items-start gap-2">
              <CircleCheck className="w-5 h-5 mt-0.5 shrink-0 text-blue-700" aria-hidden />
              <span>{text}</span>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-6">
        相場が荒れた日も、
        <Marker>この設計図と計算の結果をもとに、決めたとおりに続けます。</Marker>
      </p>
    </Card>
  )
}

/* ---------- 7. 価格と先行予約 ---------- */

const PREORDER_STEPS: { when: string; what: ReactNode }[] = [
  { when: '今', what: 'メールアドレスで予約する。予約は意思表明で、この時点でお支払いはありません。' },
  { when: '2月1日', what: '予約してくださった方へ、24,900円で申し込めるページのご案内をメールでお送りします。' },
  { when: '2月7日まで', what: 'この価格で申し込めるのは、2月7日までです。内容を見て、申し込まないこともできます。' },
]

export function PriceCard({ terms }: { terms: ReactNode }) {
  return (
    <Card tab="価格と先行予約">
      <h2 className={TITLE}>
        価格と、
        <br />
        先行予約の<Em>流れ</Em>
      </h2>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-2xl border border-gray-200 bg-gray-50 px-3 py-4 text-center">
          <p className="text-xs md:text-sm text-gray-600">2027年2月1日からの価格</p>
          <p className="mt-2 text-2xl md:text-3xl font-black text-gray-800">49,800円</p>
          <p className="text-xs text-gray-500">（税込）</p>
        </div>
        <div className="rounded-2xl border-2 border-orange-400 bg-orange-50 px-3 py-4 text-center">
          <p className="text-xs md:text-sm text-gray-700">1月31日までに先行予約をした方</p>
          <p className="mt-2 text-2xl md:text-3xl font-black text-orange-600">24,900円</p>
          <p className="text-xs text-gray-500">（税込）</p>
        </div>
      </div>

      <ol className="mt-8">
        {PREORDER_STEPS.map(({ when, what }, i) => (
          <li key={when} className="relative flex gap-4 pb-5 last:pb-0">
            {i < PREORDER_STEPS.length - 1 && (
              <span aria-hidden className="absolute left-[22px] top-11 bottom-0 w-0.5 bg-blue-200" />
            )}
            <span className="relative z-10 shrink-0 w-11 h-11 rounded-full bg-blue-700 text-white text-sm font-bold flex items-center justify-center">
              {i + 1}
            </span>
            <div className="pt-1">
              <p className="font-bold text-blue-700">{when}</p>
              <p className="mt-1">{what}</p>
            </div>
          </li>
        ))}
      </ol>
      <ul className="mt-6 space-y-1 text-sm text-gray-600">
        <li>・お申し込みのあとは、{terms}に従います。</li>
        <li>・この価格は、最初に参加してくださる方への一度きりのものです。</li>
      </ul>
    </Card>
  )
}

/* ---------- 8. 先行予約する ---------- */

export function SignupCard({ button }: { button: ReactNode }) {
  return (
    <section
      id="preorder-signup"
      className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-blue-700 to-blue-600 text-white shadow-[0_10px_30px_rgba(29,78,216,0.25)]"
    >
      <div className="px-5 md:px-8 py-10 text-center [word-break:auto-phrase]">
        <p className="inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-bold">1月31日まで</p>
        <h2 className="mt-4 text-[26px] md:text-[32px] font-black leading-snug">先行予約する</h2>
        <p className="mt-3 text-white/90">メールアドレスを入れるだけです（お支払いは2月から）。</p>
        <div className="mt-6">
          {button}
        </div>
        <p className="text-xs text-white/75 mt-6">
          予約を取り消したいときは、予約の確認のメールの下の配信停止のリンクから止められます。
        </p>
      </div>
    </section>
  )
}

/* ---------- 9. よくある質問 ---------- */

export function FaqCard({ items }: { items: [string, ReactNode][] }) {
  return (
    <Card tab="よくある質問">
      <dl className="space-y-4">
        {items.map(([q, a]) => (
          <div key={q} className="rounded-2xl bg-sky-50 px-4 py-4">
            <dt className="flex items-start gap-3 font-bold text-gray-800">
              <span className="shrink-0 w-7 h-7 rounded-full bg-blue-700 text-white text-sm flex items-center justify-center">
                Q
              </span>
              <span className="pt-0.5">{q}</span>
            </dt>
            <dd className="mt-3 flex items-start gap-3">
              <span className="shrink-0 w-7 h-7 rounded-full bg-orange-500 text-white text-sm font-bold flex items-center justify-center">
                A
              </span>
              <span className="pt-0.5">{a}</span>
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  )
}
