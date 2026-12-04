import { Link } from 'react-router-dom'
import Layout from '../components/Layout'
import { SEOHead } from '../components/seo/SEOHead'
import { PREORDER_FORM_URL, isPreorderFormReady } from '../lib/preorderSignup'

/**
 * 先行予約のページ（FI_project #162、D-090・D-107・D-108）。
 * 来るのは、リードマグネットの5通目（と 1/25 の締め切りのお知らせ）の「先行予約」を押した人だけ。
 * LP・動画3本・メール5通を読み終えているので、最初から語り直さず、5通目の続きとして置く。
 * 文言の正本は claude.ai の project の `claude/予約ページ_文言_案.md`。
 */

function PreorderButton() {
  if (isPreorderFormReady()) {
    return (
      <a
        href={PREORDER_FORM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold px-10 py-5 rounded-lg transition-colors"
      >
        先行予約する（メールアドレスだけ） →
      </a>
    )
  }
  return (
    <div>
      <button
        type="button"
        disabled
        aria-disabled="true"
        className="inline-block w-full sm:w-auto bg-gray-300 text-gray-500 text-lg font-bold px-10 py-5 rounded-lg cursor-not-allowed"
      >
        準備中です
      </button>
      <p className="text-sm text-gray-500 mt-3">予約の受付は、準備ができしだいはじめます。</p>
    </div>
  )
}

const SECTION = 'bg-white pt-12 md:pt-20'
const BODY =
  '[word-break:auto-phrase] max-w-3xl mx-auto px-4 md:px-6 text-gray-700 leading-relaxed space-y-6 md:space-y-8'
const H2 = 'text-3xl md:text-4xl font-bold text-gray-800 mb-8'
const H3 = 'text-xl md:text-2xl font-bold text-gray-800 mt-12 mb-4'
const MARK = 'bg-yellow-200 px-1 rounded'
const LINE = 'underline decoration-blue-400 decoration-2 underline-offset-4'
const CARD =
  'bg-blue-50 border border-blue-100 border-l-4 border-l-blue-500 rounded-lg p-4 md:p-5 shadow-sm flex gap-4 items-start'
const NUM =
  'shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center'

/** 入口から最後までの流れ（講義の順）。free が null の段は無料の診断では扱わない */
const FLOW: { title: string; free: string | null; lecture: string; tool: string | null }[] = [
  {
    title: '自分の耐震基準を測る',
    free: '3つの段階の目安',
    lecture: 'リスク許容度とは何か、どう測るか',
    tool: 'リスク許容度診断を7つの段階で。段階ごとのモデル配分まで出る',
  },
  {
    title: '生活のお金を分けておく',
    free: null,
    lecture: '緊急避難資金（生活費6か月分）を、投資と切り離して持つ',
    tool: null,
  },
  {
    title: '自分の配分を設計する',
    free: '今の持ち方とのずれが分かる',
    lecture: '今の資産を診断して、許容度の範囲に収まる配分をつくる',
    tool: '配分を自分で動かして決める道具。10年・20年先の動きの幅も試せる',
  },
  {
    title: '今の資産を、新しい配分へ引っ越す',
    free: null,
    lecture: 'iDeCo・NISA・特定口座・現金にまたがる、最初の一度の移し方',
    tool: '口座ごとのワークシート',
  },
  {
    title: '毎月積み立てる（暴落の日も）',
    free: null,
    lecture: '毎月の額の決め方と、暴落の日に待機資金を入れる決まり',
    tool: '月次投資アドバイザー：今月、どの口座のどの商品にいくら入れるか',
  },
  {
    title: '半年〜1年に一度、配分を戻す',
    free: null,
    lecture: 'ずれをどう確かめ、どれだけずれたら戻すか',
    tool: 'リバランスツール：ずれと戻す額。マネーフォワード ME から残高を取り込める',
  },
]

function FlowSteps() {
  return (
    <ol className="relative space-y-4">
      {FLOW.map((step, i) => (
        <li key={step.title} className="relative flex gap-4">
          {i < FLOW.length - 1 && (
            <span aria-hidden className="absolute left-4 top-10 -bottom-4 w-0.5 bg-blue-200" />
          )}
          <span className={`${NUM} relative z-10 mt-3`}>{i + 1}</span>
          <div className="flex-1 rounded-lg border border-gray-200 overflow-hidden bg-white shadow-sm">
            <p className="px-4 py-3 font-bold text-gray-800 bg-gray-50">{step.title}</p>
            <div className="md:grid md:grid-cols-[11rem_1fr]">
              <div className="px-4 py-3 text-sm text-gray-500 border-b md:border-b-0 md:border-r border-gray-200">
                <span className="font-bold mr-2 md:block md:mr-0 md:mb-1">無料の診断</span>
                {step.free ?? <span className="text-gray-400">ありません</span>}
              </div>
              <div className="px-4 py-3 bg-blue-50/60 space-y-1">
                <p className="font-bold text-blue-700 text-sm">プログラム</p>
                <p>
                  <span className="inline-block text-xs font-bold text-blue-700 border border-blue-300 rounded px-1.5 mr-2 align-[2px]">
                    講義
                  </span>
                  {step.lecture}
                </p>
                {step.tool && (
                  <p>
                    <span className="inline-block text-xs font-bold text-blue-700 border border-blue-300 rounded px-1.5 mr-2 align-[2px]">
                      道具
                    </span>
                    {step.tool}
                  </p>
                )}
              </div>
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}

const YEAR: [string, string][] = [
  ['最初に一度', '耐震基準を7つの段階で測り、配分を決める。緊急避難資金と待機資金の額も決める'],
  ['毎月', '今月どこにいくら積み立てるかを確かめる'],
  ['半年〜1年に一度', 'ずれを確かめて、戻す'],
  ['暴落の日', '決めてある額を、待機資金から入れる'],
  ['人生の節目', '耐震基準を測り直して、配分を見直す'],
]

const FAQ: [string, React.ReactNode][] = [
  [
    '返金はできますか？',
    <>
      デジタルの商品のため、お支払いのあとの返金・申込みの撤回はお受けしていません（
      <Link to="/terms" className="text-blue-600 underline">
        利用規約
      </Link>
      第6条。当社の責任による場合は返金します）。2月に申し込みのページで内容を確かめてから決めてください。
    </>,
  ],
  ['いつまで使えますか？', '期間を定めずに提供します（利用規約 第5条）。一回のお支払いで、続けて使えます。'],
  [
    '投資助言ですか？',
    'いいえ。個別の銘柄や売買の指示はしません。リスク許容度と配分の考え方と、計算の道具を提供するもので、買う商品と売り買いはご自身で決めます。',
  ],
  [
    '自分の資産の金額は、運営に見えますか？',
    '見えません。ツールに入れた金額は運営のサーバーには送らず、お使いのブラウザの中にだけ残ります。',
  ],
  [
    '質問はできますか？',
    'info@largogk.jp までお送りください。個別の相談はお受けしていませんが、いただいた質問は今後のメールでお答えすることがあります（お名前は出しません）。',
  ],
]

export default function PreorderPage() {
  return (
    <>
      <SEOHead
        title="先行予約｜お金の仕組み化プログラム"
        description="リスク許容度の計測から、配分の設計、今の資産の引っ越し、毎月の積み立て、定期的なリバランスまで、一本につながる講義とツール。2027年2月1日から。1月31日まで先行予約を受け付けています。"
        canonical="/preorder"
        noindex
      />
      <Layout>
        {/* 1. ひと言で受ける */}
        <section
          className="relative flex flex-col justify-center min-h-[70vh]"
          style={{
            backgroundImage: 'url(/images/hero-izu.jpeg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative z-10 max-w-3xl mx-auto px-6 py-24 text-white">
            <p className="text-lg md:text-xl text-white/80">5日間、読んでくださってありがとうございました。</p>
            <h1 className="text-2xl md:text-4xl font-bold leading-tight mt-4 [word-break:auto-phrase] [text-wrap:balance]">
              自分の運用の設計図を、
              <wbr />
              自分の手で引く
            </h1>
            <p className="mt-6 text-white/90">お金の仕組み化プログラム（2027年2月1日から）</p>
          </div>
        </section>

        <section className={SECTION}>
          <div className={BODY}>
            <p>ここまでのメールで、こんな順にお話ししてきました。</p>
            <ul className="list-disc pl-6 space-y-2">
              <li>
                長期の運用で大切なのは、<span className={LINE}>ずっと続けられること</span>
              </li>
              <li>そのためには、自分がどこまでの揺れに耐えられるか（耐震基準）を知ること</li>
              <li>今の持ち方が、その基準からどれだけずれているかを確かめること</li>
              <li>
                そして、そのズレを自分で直そうとすると、計算・税金・続けること・暴落のとき、の4つで手が止まりやすいこと
              </li>
            </ul>
            <p>このページでは、その先を引き受ける「お金の仕組み化プログラム」の中身と、先行予約のご案内をまとめています。</p>
          </div>
        </section>

        {/* 2. 無料の診断と、プログラムの違い */}
        <section className={SECTION}>
          <div className={BODY}>
            <h2 className={H2}>無料の診断と、プログラムの違い</h2>
            <p>
              無料のリスク許容度診断とポートフォリオ診断で分かるのは、
              <b>自分の耐震基準と、今の家がそれを満たしているかどうか</b>です。
            </p>
            <p>ここまでは、とても大切な一歩です。ただ、診断の結果が分かっても、家は1ミリも強くなりません。</p>
            <p>
              プログラムでは、その先をやります。
              <span className={MARK}>
                基準に合う家を設計して、建てて、住み続けるための点検と、大地震の日の手順まで
              </span>
              を、自分の手でそろえます。
            </p>

            <h3 className={H3}>いちばん大きい違いは、入口から最後までが一本につながること</h3>
            <p>
              無料の診断は、流れのいちばん最初の部分です。プログラムでは、
              <b>測る → 設計する → 引っ越す → 毎月積み立てる → 定期的に戻す</b>
              までの全部を、講義の動画でやり方を、道具で計算を、そろえています。
            </p>
            <p>
              <span className={MARK}>入口のあとを、自分で調べて組み立てる必要はありません。</span>
            </p>
            <FlowSteps />
            <p>
              途中のどこかが抜けると、そこで手が止まります。最初の診断から最後のリバランスまでがつながって、はじめて
              <span className={LINE}>ずっと続けられる仕組み</span>になります。
            </p>

            <h3 className={H3}>細かいところでも、違いがあります</h3>
            <ul className="list-disc pl-6 space-y-3">
              <li>
                <b>耐震基準を、3つではなく7つの段階で測ります。</b>
                無料の診断は「安定重視・バランス・成長重視」の3つの目安です。基準が細かいほど、自分にちょうど合う配分を設計できます。
              </li>
              <li>
                <b>その配分で、資産がこの先どう動きうるかを先に見ておけます。</b>
                10年・20年と続けた場合の推移を、1000通りの値動きで試します（モンテカルロ・シミュレーション）。悪い年が続いた場合の幅まで見ておくと、実際に下がったときにも「想定の内側だ」と分かって、慌てずに続けられます。
              </li>
            </ul>

            <h3 className={H3}>1年の使い方</h3>
            <dl className="divide-y divide-gray-200 border-y border-gray-200">
              {YEAR.map(([when, what]) => (
                <div key={when} className="py-3 md:grid md:grid-cols-[10rem_1fr] md:gap-4">
                  <dt className="font-bold text-gray-800">{when}</dt>
                  <dd className="mt-1 md:mt-0">{what}</dd>
                </div>
              ))}
            </dl>
            <p>
              <span className={LINE}>一度建てた家に、点検しながら住み続ける。</span>そのための道具です。
            </p>

            <h3 className={H3}>なぜ有料なのか</h3>
            <ol className="space-y-4">
              <li className={CARD}>
                <span className={NUM}>1</span>
                <div>
                  <p className="font-bold text-gray-800">市場も、あなたの資産も、毎月動き続けるから</p>
                  <p className="mt-1">
                    割高・割安の指標や、資産ごとの値動きの大きさは、毎月取り直して計算に使っています。
                  </p>
                  <p className="mt-1">
                    そして、あなたの資産も、積み立てと相場の動きで毎月変わっていきます。配分は何もしなくても少しずつずれていきますし、資産が増えたり、暮らしが変わったりすれば、受け止められる揺れの大きさも変わります。
                  </p>
                  <p className="mt-1">
                    だから、一度設計して終わりではありません。毎月の計算と、定期的な点検を、同じ道具で続けていきます。そのための道具を、動かし続けています。
                  </p>
                </div>
              </li>
              <li className={CARD}>
                <span className={NUM}>2</span>
                <div>
                  <p className="font-bold text-gray-800">あなたの口座と商品に合わせて計算するから</p>
                  <p className="mt-1">
                    無料の診断は、だれにでも同じ目安を出します。プログラムでは、ご自身の口座（NISA・iDeCo・特定口座）と、実際に買っている商品の単位で、毎月の額や戻す額を計算します。
                  </p>
                </div>
              </li>
              <li className={CARD}>
                <span className={NUM}>3</span>
                <div>
                  <p className="font-bold text-gray-800">一度きりではなく、何年も使い続けるものだから</p>
                  <p className="mt-1">
                    提供の期間は定めていません（一回のお支払いで、続けて使えます）。ライフステージが変わるたびに、同じ道具で測り直し、設計し直せます。
                  </p>
                </div>
              </li>
            </ol>
            <p>無料の診断は、これからも無料で使えます。年に一度の点検には、それで足ります。</p>
            <p>
              プログラムは、
              <span className={LINE}>設計して、毎月の作業と暴落の日の手順まで仕組みにしたい人</span>
              のためのものです。
            </p>

            <h3 className={H3}>講義を終えたとき、手元に残るもの</h3>
            <p>講義を順に進めると、手元にはご自身の運用の設計図が残ります。</p>
            <ol className="list-decimal pl-6 space-y-2">
              <li>自分のリスク許容度（7つの段階のどこにいるか）</li>
              <li>緊急避難資金の額（生活費6か月分）と、その置き場所</li>
              <li>自分で決めた目標の配分と、その配分で将来どう動きうるかの幅</li>
              <li>今の資産を、目標の配分へ移す手順（口座ごとのワークシート）</li>
              <li>
                毎月の積み立ての決め方（いつもの額に、割高・割安で倍率をかける）と、暴落の日に待機資金をいくら入れるかの決まり
              </li>
              <li>半年〜1年に一度の点検と、どれだけずれたら戻すかの決まり</li>
            </ol>
            <p>相場が荒れた日も、この設計図と計算の結果をもとに、決めたとおりに続けます。</p>
          </div>
        </section>

        {/* 3. 価格と先行予約 */}
        <section className={`${SECTION} pb-12 md:pb-20`}>
          <div className={BODY}>
            <h2 className={H2}>価格と先行予約</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-lg border border-gray-200 p-5">
                <p className="text-sm text-gray-600">2027年2月1日からの価格</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">49,800円（税込）</p>
              </div>
              <div className="rounded-lg border-2 border-blue-500 p-5">
                <p className="text-sm text-gray-600">1月31日までに先行予約をした方</p>
                <p className="text-2xl font-bold text-gray-800 mt-1">24,900円（税込）</p>
              </div>
            </div>
            <ul className="list-disc pl-6 space-y-2">
              <li>予約は意思表明です。この時点でお支払いはありません。</li>
              <li>2月1日に、予約してくださった方へ、24,900円で申し込めるページのご案内をメールでお送りします。</li>
              <li>この価格で申し込めるのは、2月7日までです。内容を見て、申し込まないこともできます。</li>
              <li>
                お申し込みのあとは、
                <Link to="/terms" className="text-blue-600 underline mx-1">
                  利用規約
                </Link>
                に従います。
              </li>
              <li>この価格は、最初に参加してくださる方への一度きりのものです。</li>
            </ul>
          </div>
        </section>

        {/* 4. 先行予約する */}
        <section id="preorder-signup" className="bg-gray-50 py-12 md:py-16">
          <div className="max-w-3xl mx-auto px-4 md:px-6 text-gray-700 leading-relaxed text-center">
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-2">先行予約する</h2>
            <p className="text-sm text-gray-600 mb-6">
              メールアドレスを入れるだけです（1月31日まで・お支払いは2月から）。
            </p>
            <PreorderButton />
            <p className="text-xs text-gray-500 mt-6">
              予約を取り消したいときは、予約の確認のメールの下の配信停止のリンクから止められます。
            </p>
          </div>
        </section>

        {/* 5. よくある質問と、ご注意 */}
        <section className={SECTION}>
          <div className={BODY}>
            <h2 className={H2}>よくある質問</h2>
            <dl className="space-y-6">
              {FAQ.map(([q, a]) => (
                <div key={q}>
                  <dt className="font-bold text-gray-800">Q. {q}</dt>
                  <dd className="mt-2">{a}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className={`${SECTION} pb-12 md:pb-20`}>
          <div className={BODY}>
            <h2 className={H2}>ご注意</h2>
            <p className="text-sm text-gray-600">
              シミュレーションの結果は、過去のデータと仮定にもとづく試算で、将来の運用成果を約束するものではありません。ツールは入力された内容にもとづく計算結果を表示するもので、特定の金融商品の売買を勧めるものではありません。投資の判断はご自身で行ってください。
            </p>
          </div>
        </section>
      </Layout>
    </>
  )
}
