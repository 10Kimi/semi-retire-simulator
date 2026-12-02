import { Link } from 'react-router-dom'
import Layout from '../components/Layout'
import { SEOHead } from '../components/seo/SEOHead'
import { FREE_SIGNUP_FORM_URL, isSignupFormReady } from '../lib/freeSignup'

function SignupButton() {
  if (isSignupFormReady()) {
    return (
      <a
        href={FREE_SIGNUP_FORM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-block w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold px-10 py-5 rounded-lg transition-colors"
      >
        メールアドレスを登録する →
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
      <p className="text-sm text-gray-500 mt-3">登録の受付は、準備ができしだいはじめます。</p>
    </div>
  )
}

const H2 =
  'text-2xl md:text-3xl font-bold text-gray-800 border-b border-gray-200 pb-2 mb-6 md:mb-8'

export default function FreeSignupPage() {
  return (
    <>
      <SEOHead
        title="無料で受け取る｜診断2つと解説動画3本 | お金の仕組み化"
        description="リスク許容度診断・PF診断と、その見方を解説する動画3本を、メールで1日1本ずつお届けします。長期の資産運用を続けるための土台づくりに。"
        canonical="/free"
      />
      <Layout>
        <main className="bg-white py-12 md:py-20">
          <div className="max-w-3xl mx-auto px-4 md:px-6 text-gray-700 leading-relaxed space-y-8 md:space-y-10">
            <header>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 leading-tight">
                その運用、20年続けられる形になっていますか？
              </h1>
              <p className="text-lg md:text-xl text-gray-600 mt-4">
                続けるための「自分の許容度」と「持ち方」を、診断2つと解説動画3本（メールで3日間、1日1本）で確かめます。
              </p>
              <div className="mt-6">
                <SignupButton />
              </div>
            </header>

            <section>
              <h2 className={H2}>こんな方に</h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>運用を始めているけれど、暴落をなんとなく恐れている</li>
                <li>運用に15年以上の時間をかけられる</li>
                <li>自分のリスクの取り方が合っているか、一度確かめたい</li>
              </ul>
            </section>

            <section>
              <h2 className={H2}>長期で続けることが、いちばん大事</h2>
              <p>
                資産運用は、長期で続けることが大事です。なぜなら、時間と複利を味方にできるからです。
              </p>
              <p className="mt-4">
                ただ、続けるあいだに、どこかで暴落は必ず来ます。だから、暴落も乗り越えられる仕組みになっている必要があります。
              </p>
              <p className="mt-4">
                そのために、まず自分の許容度を知る。そのうえで、今の持ち方が合っているかを確かめる。このページでは、その2つを無料で受け取れます。
              </p>
            </section>

            <section>
              <h2 className={H2}>受け取れるもの</h2>
              <ol className="space-y-4">
                <li className="border border-gray-200 rounded-lg p-4">
                  <p className="font-bold text-gray-800">① リスク許容度診断（20問）</p>
                  <p className="mt-1">
                    自分がどこまでの値動きに耐えられるかを、計算結果として確かめます。結果は3段階で表示されます。
                  </p>
                </li>
                <li className="border border-gray-200 rounded-lg p-4">
                  <p className="font-bold text-gray-800">② PF診断</p>
                  <p className="mt-1">
                    今のポートフォリオのリスク量を計算し、①の結果とのズレを確かめます。
                  </p>
                </li>
                <li className="border border-gray-200 rounded-lg p-4">
                  <p className="font-bold text-gray-800">③ 診断の見方を解説する動画3本</p>
                  <p className="mt-1">
                    登録の確認のあと、メールで1日1本ずつ届きます。診断の結果をどう読むかを、順番に説明します。
                  </p>
                </li>
              </ol>
            </section>

            <section className="bg-gray-50 rounded-lg p-6 md:p-8 text-center">
              <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-2">
                メールアドレスを登録して受け取る
              </h2>
              <p className="text-sm text-gray-600 mb-6">
                登録後に確認のメールが届きます。リンクを押すと登録が完了し、1通目が届きます。
              </p>
              <SignupButton />
            </section>

            <section>
              <h2 className={H2}>運営者より</h2>
              <p>
                正直に言います。私自身、運用資産を大きく増やしたあと、下落で毎日大きく減っていく画面を見て、長期投資と決めていたのに売ってしまったことがあります。気持ちの強さではなく、あらかじめ設計しておくことが、続ける土台になる。その考えで、この診断と動画をつくっています。
              </p>
            </section>

            <section>
              <h2 className={H2}>メールアドレスの扱い</h2>
              <p>
                メールアドレスは、メルマガの配信に使います。配信には外部のサービスを使います。いつでも配信停止できます。詳しくは
                <Link to="/privacy" className="text-blue-600 underline mx-1">
                  プライバシーポリシー
                </Link>
                をご覧ください。
              </p>
            </section>

            <section>
              <h2 className={H2}>ご注意</h2>
              <p className="text-sm text-gray-600">
                診断と動画は、入力された内容にもとづく計算結果と一般的な説明の提供です。特定の金融商品の売買を勧めるものではなく、将来の運用成果を約束するものでもありません。投資の判断はご自身で行ってください。
              </p>
            </section>
          </div>
        </main>
      </Layout>
    </>
  )
}
