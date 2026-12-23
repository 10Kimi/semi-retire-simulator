import type { ReactNode } from 'react'
import {
  ArrowUp,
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

import { Card, Em, Marker, TITLE } from '../../components/lp/cards'

export { CardStack } from '../../components/lp/cards'

/**
 * 販売開始のお知らせのページのカード（v0.7、2026-12-06）。共通の部品は `components/lp/cards.tsx`。
 * 文の中身は v0.6 のまま（並べ方と見せ方だけを変えた）。
 */

/* ---------- 1. つかみ ---------- */

export function HeroCard({ onSale = false }: { onSale?: boolean }) {
  return (
    <section id="preorder-hero" className="relative bg-white rounded-3xl shadow-[0_10px_30px_rgba(29,78,216,0.08)] ring-1 ring-sky-100 overflow-hidden">
      <div className="relative aspect-[4/3]">
        <img
          src="/images/preorder-couple.jpg"
          alt="リビングでノートパソコンを見ながら笑う夫婦"
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
      </div>
      {/* 写真の下の机のあたりに重ねる白い帯 */}
      <div className="relative -mt-20 md:-mt-24 mx-3 md:mx-5 mb-3 md:mb-5 rounded-2xl bg-white/95 backdrop-blur-sm shadow-[0_6px_20px_rgba(15,23,42,0.10)] px-4 md:px-7 pt-6 pb-6 [word-break:auto-phrase]">
        {/* 見出し（オーナーの回答（claude.ai 経由、2026-12-06）） */}
        <h1 className="font-black text-gray-800">
          <span className="block text-[22px] md:text-[26px] leading-snug">
            仕組みを作り、
            <br className="md:hidden" />
            回し続けた人だけが、
          </span>
          <span className="block mt-2 text-[32px] md:text-[36px] leading-tight">
            <span className="text-orange-500">複利効果</span>を
            <br className="md:hidden" />
            味方にできる。
          </span>
        </h1>
        <p className="mt-4 text-[15px] md:text-lg text-gray-700 leading-relaxed">
          相場が荒れても、状況が変わっても。
          <br />
          測り直し、整えながら回し続ける仕組みを、<Marker nowrap>自分の手で。</Marker>
        </p>
        <div className="mt-5 flex flex-wrap gap-2 text-sm font-bold">
          <span className="rounded-full bg-blue-50 text-blue-700 px-3 py-1.5">
            {onSale ? 'お申し込みを受け付けています' : '販売開始：2027年1月1日'}
          </span>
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

export function RecapCard({ onSale = false }: { onSale?: boolean }) {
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
        このページでは、その先を完成させるための「お金の仕組み化プログラム」の中身と、
        {onSale ? 'お申し込みの流れ' : '販売開始のお知らせのご案内'}をまとめています。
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
      {/* 定期的に戻したら、また測るに戻る（くり返す） */}
      <div className="relative mx-[10%] mt-2 h-6 border-x-2 border-b-2 border-dashed border-blue-300 rounded-b-2xl" aria-hidden>
        <ArrowUp className="absolute -left-[9px] -top-3 w-4 h-4 text-blue-400" />
        <span className="absolute left-1/2 -bottom-2.5 -translate-x-1/2 flex items-center gap-1 bg-sky-50 px-2 text-[11px] font-bold text-blue-700 whitespace-nowrap">
          <Repeat className="w-3 h-3" />
          くり返す
        </span>
      </div>
      <p className="sr-only">5の定期的に戻すのあとは、また1の測るに戻ってくり返します。</p>
      {/* どこまでを受け持つか */}
      <div className="mt-5 grid grid-cols-5 gap-1 text-[11px] md:text-xs font-bold">
        <div className="col-span-2 rounded-full bg-gray-200 text-gray-600 text-center py-1.5">無料の診断：一部だけ</div>
      </div>
      <div className="mt-2 grid grid-cols-5 gap-1 text-[11px] md:text-xs font-bold">
        <div className="col-span-5 rounded-full bg-blue-700 text-white text-center py-1.5">
          お金の仕組み化プログラム：1〜5の全部
        </div>
      </div>
    </div>
  )
}

export function DifferenceCard() {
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

    </Card>
  )
}

/* ---------- 3-2. くわしく比べると ---------- */

export function CompareCard({ table, cta }: { table: ReactNode; cta?: ReactNode }) {
  return (
    <Card tab="くわしく比べると">
      <h2 className={TITLE}>
        無料の診断と、
        <br />
        プログラムを<Em>比べる</Em>
      </h2>
      <div className="mt-10">{table}</div>
      {cta && <div className="mt-8">{cta}</div>}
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

/* ---------- 6. 手元に残るもの ---------- */

const KEEP = [
  '自分のリスク許容度（7つの段階のどこにいるか）',
  '自分で決めた目標の配分と、その配分で将来どう動きうるかの幅',
  '今の資産を、目標の配分へ移す手順（口座ごとのワークシート）',
  '毎月の積み立ての決め方（いつもの額に、割高・割安で倍率をかける）と、暴落の日に待機資金をいくら入れるかの決まり',
  '半年〜1年に一度の点検と、どれだけずれたら戻すかの決まり',
]

export function KeepCard({ cta }: { cta?: ReactNode }) {
  return (
    <Card
      tab="講義を終えたとき"
      image={{ src: '/images/preorder-morning.jpg', alt: '休日の朝、コーヒーを片手にスマホを見て微笑む人', position: '65% 30%' }}
    >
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
      {cta && <div className="mt-8">{cta}</div>}
    </Card>
  )
}

/* ---------- 7. 価格と販売開始（販売を始めたら、価格と申し込み） ---------- */

const PREORDER_STEPS: { when: string; what: ReactNode }[] = [
  { when: '今', what: 'メールアドレスで、販売開始のお知らせに登録する。この時点でお支払いはありません。' },
  { when: '2027年1月1日', what: '販売を始めたら、申し込みのページのご案内をメールでお送りします。' },
  { when: 'そのあと', what: '内容を見て、申し込むかどうかを決めていただけます。' },
]

const SALE_STEPS: { when: string; what: ReactNode }[] = [
  { when: '申し込む', what: '利用規約をお読みいただき、同意のうえ、お支払いの画面へ進みます（クレジットカード）。' },
  { when: 'お支払いのあとすぐ', what: '講義の動画・ツールの使い方・招待コードを、メールでお送りします。' },
  { when: 'その日から', what: '講義を見ながら、ツールでご自身の配分を設計していきます。' },
]

export function PriceCard({ terms, button, onSale = false }: { terms: ReactNode; button: ReactNode; onSale?: boolean }) {
  const steps = onSale ? SALE_STEPS : PREORDER_STEPS
  return (
    <Card tab={onSale ? '価格と申し込み' : '価格と販売開始'} id="preorder-signup">
      <h2 className={TITLE}>
        {onSale ? '価格と、申し込みの' : '価格と、販売開始の'}
        <Em>流れ</Em>
      </h2>
      <div className="mt-6 grid grid-cols-1 gap-3">
        <div className="rounded-2xl border border-gray-200 bg-gray-50 px-3 py-4 text-center">
          <p className="text-xs md:text-sm text-gray-600">
            {onSale ? '一回のお支払いで、期間を定めずにお使いいただけます' : '販売開始日　2027年1月1日'}
          </p>
          <p className="mt-2 text-2xl md:text-3xl font-black text-gray-800">49,800円</p>
          <p className="text-xs text-gray-500">（税込）</p>
        </div>
      </div>

      <ol className="mt-8">
        {steps.map(({ when, what }, i) => (
          <li key={when} className="relative flex gap-4 pb-5 last:pb-0">
            {i < steps.length - 1 && (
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
      </ul>
      <div className="mt-8">{button}</div>
      <p className="mt-4 text-center text-xs text-gray-500">
        {onSale
          ? 'デジタルの商品のため、お支払いのあとの返金はお受けしていません（利用規約 第6条）。'
          : '登録をやめたいときは、確認のメールの下の配信停止のリンクから止められます。'}
      </p>
    </Card>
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
