import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import Layout from '../components/Layout'
import { SEOHead } from '../components/seo/SEOHead'
import { PREORDER_FORM_URL, isPreorderFormReady } from '../lib/preorderSignup'
import { isOnSale } from '../lib/salesPhase'
import { trackEvent } from '../lib/siteEvents'
import {
  CardStack,
  CompareCard,
  DifferenceCard,
  FaqCard,
  HeroCard,
  KeepCard,
  PriceCard,
  RecapCard,
  YearCard,
} from './preorder/PreorderCards'

/**
 * 販売ページ（/program、§13-54、FI_project #184）と、販売開始のお知らせの登録ページ（/preorder、#162・#179・#188、D-113）。
 * 中身は同じカード（`preorder/PreorderCards.tsx`）。2027-01-01 0:00（日本時間、`lib/salesPhase.ts`）から、ボタンが
 * 「お知らせ登録」から「申し込む → /apply」に変わり、/preorder は /program に転送する。
 * 紹介の割引（44,800円、D-113）はこのページには書かない（オーナーの回答（claude.ai 経由、2026-12-09）「販売ページには書かない」）。
 * LP・動画・メールを読んだ人に向けて、最初から語り直さない。
 * 文言の正本は claude.ai の project の `claude/予約ページ_文言_案.md`。
 */

const APPLY_CLASS =
  'signup-shake block w-full text-center bg-orange-500 hover:bg-orange-600 text-white text-lg font-bold px-6 py-5 rounded-full shadow-lg transition-colors'

/** 販売を始めたあとの申し込みボタン。同意のページ（/apply）へ */
function ApplyButton() {
  return (
    <Link to="/apply" className={APPLY_CLASS} onClick={() => trackEvent('program_apply_click')}>
      申し込む →
    </Link>
  )
}

function PreorderButton({ onSale }: { onSale: boolean }) {
  if (onSale) return <ApplyButton />
  if (isPreorderFormReady()) {
    return (
      <a
        href={PREORDER_FORM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="signup-shake block w-full text-center bg-orange-500 hover:bg-orange-600 text-white text-lg font-bold px-6 py-5 rounded-full shadow-lg transition-colors"
      >
        販売開始のお知らせを受け取る →
      </a>
    )
  }
  return (
    <div>
      <button
        type="button"
        disabled
        aria-disabled="true"
        className="block w-full bg-gray-300 text-gray-500 text-lg font-bold px-6 py-5 rounded-full cursor-not-allowed"
      >
        準備中です
      </button>
      <p className="text-sm text-gray-500 mt-3 text-center">登録の受付は、準備ができしだいはじめます。</p>
    </div>
  )
}

const MID_LABEL = '販売開始のお知らせを受け取る'
const MID_CLASS =
  'block w-full text-center bg-orange-500 hover:bg-orange-600 text-white text-lg font-bold px-6 py-4 rounded-full shadow-md transition-colors'

/**
 * 途中のカードの下に置く予約ボタン（FI_project #182）。押したらフォームを直接開く。
 * 震えるのは価格のカードのボタンだけにする（どこでも震えると急かす見え方になる）。
 */
function MidPreorderButton({ onSale }: { onSale: boolean }) {
  if (onSale) {
    return (
      <div>
        <Link to="/apply" className={MID_CLASS} onClick={() => trackEvent('program_apply_click')}>
          申し込む
        </Link>
        <p className="mt-2 text-center text-xs text-gray-500">お支払いの前に、利用規約をご確認いただきます</p>
      </div>
    )
  }
  if (!isPreorderFormReady()) return null
  return (
    <div>
      <a href={PREORDER_FORM_URL} target="_blank" rel="noopener noreferrer" className={MID_CLASS}>
        {MID_LABEL}
      </a>
      <p className="mt-2 text-center text-xs text-gray-500">登録の時点でお支払いはありません</p>
    </div>
  )
}

/**
 * スマホの画面の下に固定の予約ボタン（FI_project #182）。
 * ヒーローと、価格と販売開始のカード（#preorder-signup）が見えている間は隠す。見え隠れの作りは /free の FollowingSignup と同じ。
 */
function StickyPreorderButton({ onSale }: { onSale: boolean }) {
  const [heroVisible, setHeroVisible] = useState(true)
  const [priceVisible, setPriceVisible] = useState(false)

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return
    const watch = (id: string, set: (v: boolean) => void) => {
      const el = document.getElementById(id)
      if (!el) return null
      const io = new IntersectionObserver(([e]) => set(e.isIntersecting))
      io.observe(el)
      return io
    }
    const ios = [watch('preorder-hero', setHeroVisible), watch('preorder-signup', setPriceVisible)]
    return () => ios.forEach((io) => io?.disconnect())
  }, [])

  if (!onSale && !isPreorderFormReady()) return null
  const show = !heroVisible && !priceVisible
  return (
    <>
      <div
        data-testid="preorder-sticky-sp"
        aria-hidden={!show}
        className={`md:hidden fixed inset-x-0 bottom-0 z-40 bg-white/95 backdrop-blur-sm border-t border-gray-200 px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] transition-opacity motion-reduce:transition-none duration-300 ${
          show ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {onSale ? (
          <Link
            to="/apply"
            tabIndex={show ? 0 : -1}
            className={MID_CLASS}
            onClick={() => trackEvent('program_apply_click')}
          >
            申し込む
          </Link>
        ) : (
          <a
            href={PREORDER_FORM_URL}
            target="_blank"
            rel="noopener noreferrer"
            tabIndex={show ? 0 : -1}
            className={MID_CLASS}
          >
            {MID_LABEL}
          </a>
        )}
      </div>
      <div className="h-24 md:hidden" aria-hidden="true" />
    </>
  )
}

/** 無料の診断とプログラムの比較（料金表の形。行は講義の順の5段） */
type Cover = 'part' | 'none'
/** benefit＝何が手に入るか（太字）、paid＝どうやって（小さく）。オーナーの回答（claude.ai 経由、2026-12-06） */
const STEPS: {
  title: string
  free: Cover
  freeText: string
  benefit: string
  paid: string
  lecture: string
  tool: string
}[] = [
  {
    title: '自分の耐震基準を測る',
    free: 'part',
    freeText: '3つの段階の目安',
    benefit: '自分にぴったりのリスク許容度が分かる',
    paid: '7つの段階で測り、段階ごとのモデル配分まで出す',
    lecture: 'リスク許容度とは何か、どう測るか',
    tool: 'リスク許容度診断（7段階）',
  },
  {
    title: '自分の配分を設計する',
    free: 'part',
    freeText: '現在のポートフォリオとのズレを可視化',
    benefit: '「この配分なら続けられる」と納得して決められる',
    paid: '配分を自分で決めて、10年・20年先の動きの幅まで試す',
    lecture: '許容度の範囲に収まる配分のつくり方',
    tool: 'ポートフォリオ設計ツール',
  },
  {
    title: '今の資産を、新しい配分へ引っ越す',
    free: 'none',
    freeText: 'なし',
    benefit: '何を売って何を買うかで迷わない',
    paid: '口座ごとに、何をどれだけ移すかを決める',
    lecture: 'iDeCo・NISA・特定口座・現金の移し方',
    tool: '口座ごとのワークシート',
  },
  {
    title: '毎月積み立てる（暴落の日も）',
    free: 'none',
    freeText: 'なし',
    benefit: '常に感情を挟まずに、決めたとおりに動ける',
    paid: '今月どの口座のどの商品にいくら入れるか。暴落に向けて仕込む金額も計算',
    lecture: '毎月の額と、暴落の日の決まり',
    tool: '月次投資アドバイザー',
  },
  {
    title: '半年〜1年に一度、配分を戻す',
    free: 'none',
    freeText: 'なし',
    benefit: 'リスクの取りすぎも、取らなすぎも防げる',
    paid: '目標とのずれと、戻すのに必要な額を出す',
    lecture: 'どれだけずれたら戻すか',
    tool: 'リバランスツール',
  },
]

function Check() {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="w-5 h-5 shrink-0 text-blue-600" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.7-9.3a1 1 0 00-1.4-1.4L9 10.6 7.7 9.3a1 1 0 00-1.4 1.4l2 2a1 1 0 001.4 0l4-4z"
        clipRule="evenodd"
      />
    </svg>
  )
}

function FreeMark({ cover }: { cover: Cover }) {
  return cover === 'part' ? (
    <span className="text-[11px] font-bold text-amber-700 bg-amber-100 rounded px-1.5 py-0.5">一部だけ</span>
  ) : (
    <span className="text-lg md:text-xl font-bold text-gray-300">なし</span>
  )
}

/** 列の幅（minmax(0,…) で、中身の長さで線がずれないようにする） */
const GRID =
  'grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)_minmax(0,1.5fr)]'

const TAG =
  'inline-block text-[11px] font-bold text-blue-700 border border-blue-300 rounded px-1 mr-1.5 align-[1px]'

function PlanCompare() {
  return (
    <div className="text-sm md:text-base">
      {/* 見出し（プランの名前） */}
      <div className={`${GRID} items-end`}>
        <div className="hidden md:block" />
        <div className="rounded-t-lg bg-gray-100 border border-gray-200 border-b-0 px-3 py-4 text-center">
          <p className="font-bold text-gray-700">無料の診断</p>
        </div>
        <div className="relative rounded-t-lg bg-blue-600 text-white px-3 pt-6 pb-4 text-center">
          <span className="absolute -top-3 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] md:text-xs font-bold bg-yellow-300 text-gray-800 rounded-full px-3 py-1">
            入口から最後まで
          </span>
          <p className="font-bold">お金の仕組み化プログラム</p>
          <p className="mt-1 text-xs md:text-sm text-white/85">講義の動画8本＋道具</p>
        </div>
      </div>

      {/* 行（5段） */}
      {STEPS.map((step, i) => (
        <div key={step.title} className={`${GRID} border-t border-gray-200`}>
          <div className="col-span-2 md:col-span-1 flex items-center gap-2 px-3 pt-4 pb-2 md:py-4 font-bold text-gray-800">
            <span className="shrink-0 w-6 h-6 rounded-full bg-gray-800 text-white text-xs flex items-center justify-center">
              {i + 1}
            </span>
            {step.title}
          </div>
          <div className="flex flex-col items-center justify-center gap-1.5 text-center px-3 py-3 md:py-4 bg-gray-50 border-x border-gray-200 text-gray-600">
            <FreeMark cover={step.free} />
            {step.free === 'part' && <span>{step.freeText}</span>}
          </div>
          <div className="px-3 py-3 md:py-4 bg-blue-50 border-x-2 border-blue-600 text-gray-800">
            <div className="flex items-start gap-2">
              <Check />
              <span className="font-bold">{step.benefit}</span>
            </div>
            <p className="mt-1.5 pl-7 text-xs md:text-sm text-gray-500">{step.paid}</p>
            <div className="hidden md:block mt-2 pl-7 text-sm text-gray-600 space-y-1">
              <p>
                <span className={TAG}>講義</span>
                {step.lecture}
              </p>
              <p>
                <span className={TAG}>道具</span>
                {step.tool}
              </p>
            </div>
          </div>
        </div>
      ))}

      {/* 最後の行（講義の動画） */}
      <div className={`${GRID} border-t border-gray-200`}>
        <div className="col-span-2 md:col-span-1 px-3 pt-4 pb-2 md:py-4 font-bold text-gray-800">講義の動画</div>
        <div className="px-3 py-3 md:py-4 bg-gray-50 border-x border-b border-gray-200 rounded-b-lg text-gray-500">
          先に決めておく6つのことの6本
        </div>
        <div className="px-3 py-3 md:py-4 bg-blue-50 border-x-2 border-b-2 border-blue-600 rounded-b-lg text-gray-800 font-bold">
          8本で、1〜5の全部
        </div>
      </div>
    </div>
  )
}

const FAQ: [string, React.ReactNode][] = [
  [
    '資産がまだ少なくても、意味はありますか？',
    'あります。資産を育てる力の中心は複利で、続けた時間が長いほど大きく働きます。毎月とても大きな額を入れられる人でなければ、なおさら、この力を早くから長く借りる必要があります。途中で崩さずに続けられる土台を、早いうちに作ることが最も大切です。',
  ],
  [
    '忙しくても続けられますか？',
    '毎月の作業は、慣れれば5分ほどです。点検は半年〜1年に一度で、ずれが無ければ何もせずに閉じます。最初の土台づくりも、1日30分ほどずつ、1週間ほどで形になります（目安です）。',
  ],
  [
    '投資の初心者でも大丈夫ですか？',
    '金融の専門家でない人が、自分の力で設計できるように作っています。配分は、測った段階のモデル配分から始めて、そのまま使うことも、自分で動かすこともできます。',
  ],
  [
    '返金はできますか？',
    <>
      デジタルの商品のため、お支払いのあとの返金・申込みの撤回はお受けしていません（
      <Link to="/terms" className="text-blue-600 underline">
        利用規約
      </Link>
      第6条。当社の責任による場合は返金します）。このページと利用規約で内容を確かめてから決めてください。
    </>,
  ],
  ['いつまで使えますか？', '期間を定めずに提供します（利用規約 第5条）。一回のお支払いで、続けて使えます。'],
  [
    '投資助言ですか？',
    'いいえ。個別の銘柄や売買の指示はしません。リスク許容度と配分の考え方と、計算の道具を提供するもので、買う商品と売り買いはご自身で決めます。',
  ],
  [
    '自分の資産の金額は、運営に見えますか？',
    '見えません。ツールに入れた金額は運営のサーバーには送りません。リバランスの保有額は開いているタブの中だけに置き、閉じると消えます。それ以外の金額はお使いのブラウザの中に残ります。',
  ],
  [
    '質問はできますか？',
    'info@largogk.jp までお送りください。個別の相談はお受けしていませんが、いただいた質問は今後のメールでお答えすることがあります（お名前は出しません）。',
  ],
]

const SEO_PRESALE = {
  title: '販売開始のお知らせ｜お金の仕組み化プログラム',
  description:
    'リスク許容度の計測から、配分の設計、今の資産の引っ越し、毎月の積み立て、定期的なリバランスまで、一本につながる講義とツール。2027年1月1日から販売を始めます。始まったら、メールでお知らせします。',
}
const SEO_ON_SALE = {
  title: 'お金の仕組み化プログラム｜リスク許容度から配分・積み立て・リバランスまで',
  description:
    'リスク許容度の計測から、配分の設計、今の資産の引っ越し、毎月の積み立て、定期的なリバランスまで、一本につながる講義とツール。49,800円（税込）、一回のお支払いで期間を定めずにお使いいただけます。',
}

function SalesContent({ canonical, noindex }: { canonical: string; noindex?: boolean }) {
  const onSale = isOnSale()
  const seo = onSale ? SEO_ON_SALE : SEO_PRESALE
  return (
    <>
      <SEOHead title={seo.title} description={seo.description} canonical={canonical} noindex={noindex} />
      <Layout>
        <CardStack>
          <HeroCard onSale={onSale} />
          <RecapCard onSale={onSale} />
          <DifferenceCard />
          <CompareCard table={<PlanCompare />} cta={<MidPreorderButton onSale={onSale} />} />
          <YearCard />
          <KeepCard cta={<MidPreorderButton onSale={onSale} />} />
          <PriceCard
            onSale={onSale}
            button={<PreorderButton onSale={onSale} />}
            terms={
              <Link to="/terms" className="text-blue-600 underline mx-1">
                利用規約
              </Link>
            }
          />
          <FaqCard items={FAQ} />
          <section className="px-2 text-xs text-gray-500 leading-relaxed">
            <h2 className="font-bold text-gray-600 mb-1">ご注意</h2>
            <p>
              シミュレーションの結果は、過去のデータと仮定にもとづく試算で、将来の運用成果を約束するものではありません。ツールは入力された内容にもとづく計算結果を表示するもので、特定の金融商品の売買を勧めるものではありません。投資の判断はご自身で行ってください。
            </p>
          </section>
        </CardStack>
        <StickyPreorderButton onSale={onSale} />
      </Layout>
    </>
  )
}

/** 販売ページ（§13-54）。検索に載せる */
export function ProgramPage() {
  return <SalesContent canonical="/program" />
}

/** 販売開始のお知らせの登録ページ。販売を始めたら /program に転送する（メールのリンクを生かすため） */
export default function PreorderPage() {
  if (isOnSale()) return <Navigate to="/program" replace />
  return <SalesContent canonical="/preorder" noindex />
}
