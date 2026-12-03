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

// /tools/risk の InlineCTA と同じ置き方（中央の枠）
function InlineCTA() {
  return (
    <div className="text-center py-12">
      <SignupButton />
    </div>
  )
}

const SECTION = 'bg-white pt-12 md:pt-20'
const BODY = '[word-break:auto-phrase] max-w-3xl mx-auto px-4 md:px-6 text-gray-700 leading-relaxed space-y-6 md:space-y-8'
const H2 = 'text-3xl md:text-4xl font-bold text-gray-800 mb-8'
const BAND = 'bg-gray-900 text-white text-center py-8 px-6 rounded-lg text-lg md:text-2xl my-10 [word-break:auto-phrase]'
const MARK = 'bg-yellow-200 px-1 rounded'

export default function FreeSignupPage() {
  return (
    <>
      <SEOHead
        title="無料で受け取る｜診断2つと解説動画3本 | お金の仕組み化"
        description="長く続けられる資産運用の仕組みを持っているか。リスク許容度診断・ポートフォリオ診断と、その見方を解説する動画3本で確かめます。"
        canonical="/free"
      />
      <Layout>
        {/* 1画面目（/tools/risk の Hero と同じ作り） */}
        <section
          className="relative min-h-screen flex flex-col justify-center"
          style={{
            backgroundImage: 'url(/images/hero-izu.jpeg)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative z-10 max-w-3xl mx-auto px-6 py-32 text-white">
            <p className="text-xl md:text-2xl text-white/80">あなたに、ひとつ質問です。</p>
            <h1 className="text-2xl md:text-4xl font-bold leading-tight mt-4 [word-break:auto-phrase] [text-wrap:balance]">
              「ずっと続けられる」と<wbr />言い切れる
              <br />
              仕組みを、持っていますか？
            </h1>
          </div>
        </section>

        <section className={SECTION}>
          <div className={BODY}>
            <p>投資で問うべきは、「どうすれば一番高いリターンを得られるか」ではありません。</p>
            <div className={BAND}>「この先もずっと続けていられるか」です。</div>
            <p>複利を味方にして資産を築けるのは、続けた人だけだからです。</p>
            <InlineCTA />
          </div>
        </section>

        <section className={SECTION}>
          <div className={BODY}>
            <h2 className={H2}>続けられなくなるのは、相場が崩れたとき</h2>
            <p>
              相場が上がっているときは、多くの人が「自分は長く続けられる」と思っています。
            </p>
            <p>資産が順調に増えていく状況では、続けるのは難しくありません。</p>
            <p>
              ところが、ひとたび大きく下がり始めると、
              <span className={MARK}>その自信は、どこかへ行ってしまいます。</span>
            </p>
            <p>人は、損をした痛みを、得をした喜びの約2倍の重さで感じると言われています。</p>
            <p>
              資産がどんどん減っていく画面を、毎日見ているうちに。「これ以上減る前に」と、売ってしまう。
            </p>
            <p>いわゆる、狼狽売りです。</p>
            <p>いざ売るときには、こう考えて自分を納得させることが多いと思います。</p>
            <p>「いったん売って、底で買い直せばいい」。</p>
            <p>でも、どこが底かは、あとになってからしか分かりません。</p>
            <p>
              下がっているあいだは、怖くて買えない。上がり始めると、「また下がるかも」と思って買えない。
            </p>
            <p>気づいたときには、売った値段より高くなっています。</p>
            <p>
              こうして多くの人が、複利の効き始める前に市場から離れてしまうか、思ったような成果を出せないまま、投資をやめてしまいます。
            </p>
            <p>頭で分かっていても、その場で冷静に動けない。</p>
            <p>それは、意志の弱さではありません。</p>
            <p>人が、そういうふうにできているんです。</p>
          </div>
        </section>

        <section className={SECTION}>
          <div className={BODY}>
            <h2 className={H2}>私も、そうでした</h2>
            <p>
              40代前半。まとまったお金を一気に入れ、毎日大きく減っていく画面を見て、長期投資と決めていたのに、売ってしまいました。
            </p>
            <p>
              知識は、あったつもりでした。でもその場では、
              <span className={MARK}>知識より気持ちのほうが強かった。</span>
            </p>
            <p>そこから学んで、自分の運用を、仕組みにしていきました。</p>
            <p>
              48歳でセミリタイアしたとき、よく「いくら貯まったら辞められるのか」と聞かれました。
            </p>
            <p>私の答えは、金額ではありませんでした。</p>
            <div className={BAND}>自分の仕組みを、信じられるかどうか。</div>
          </div>
        </section>

        <section className={SECTION}>
          <div className={BODY}>
            <h2 className={H2}>長期の運用は、感情のゲーム</h2>
            <p>では、信じられる仕組みとは何か。</p>
            <p>多くの人は、投資を「何が儲かるかを当てるゲーム」だと考えています。</p>
            <p>どの銘柄が上がるか。どの国が伸びるか。分析して、正解を探すゲームです。</p>
            <p>でも、長期の資産運用は違います。</p>
            <p>
              勝ち負けを分けるのは、分析の上手さではありません。相場が崩れたときに、感情に振り回されずにいられるかどうか。
            </p>
            <p>
              長期の運用は、<span className={MARK}>感情をコントロールするゲーム</span>なんです。
            </p>
            <p>だから必要なのは、もっと良い銘柄の情報ではありません。</p>
            <p>相場がどう動いても、その場の気持ちで判断しなくて済む仕組みです。</p>
            <p>毎月いくら入れるか。配分をどうするか。下がったときに、どう動くか。</p>
            <p>それを、落ち着いているうちに決めておく。</p>
            <p>決めてあれば、相場が荒れた日も、決めたとおりに続けるだけです。</p>
          </div>
        </section>

        <section className={SECTION}>
          <div className={BODY}>
            <h2 className={H2}>それでも、市場は上下する</h2>
            <p>ただ、仕組みをつくっても、値下がりがなくなるわけではありません。</p>
            <p>市場には、必ず上下があります。これは、避けられません。</p>
            <p>だから、それを受け入れる。</p>
            <p>値下がりは、何か間違えたことへの罰ではありません。</p>
            <p>
              長い時間をかけて資産を育てるという、このゲームに参加するための、
              <span className={MARK}>入場料</span>なんです。
            </p>
            <p>
              払う額が、自分が受け止められる幅の内側に収まっていれば、入場料は、払い続けられます。
            </p>
          </div>
        </section>

        <section className={SECTION}>
          <div className={BODY}>
            <h2 className={H2}>一度建てれば、ずっと住み続けられる</h2>
            <p>仕組みづくりは、家を建てるのに似ています。</p>
            <p>
              最初は、手間がかかります。基礎を打ち、柱を立て、一つずつ組み上げていく間は、なかなか進まないように感じます。
            </p>
            <p>
              でも一度建ててしまえば、そのあとは何十年も、同じ家で暮らし続けられます。
            </p>
            <p>相場が荒れた月も、穏やかな月も。同じ家で、いつもどおり過ごすだけです。</p>
          </div>
        </section>

        <section className={SECTION}>
          <div className={BODY}>
            <h2 className={H2}>建てる前に、耐震基準を決める</h2>
            <p>家を建てるとき、どこに建てるかで、満たすべき耐震基準は変わります。</p>
            <p>揺れやすい地盤なら、より強い揺れに耐えられる造りにしなければなりません。</p>
            <div className={BAND}>そして大地震（暴落）は、いつか必ず来ます。</div>
            <p>基準を満たしていない家は、そのときに、崩れてしまいます。</p>
            <p>運用も、同じです。</p>
            <p>
              どれくらいの揺れまでなら、安心して住み続けられるか。それが分からないまま建てても、あなたにとって揺るがない家にはなりません。
            </p>
            <p>だから、最初に、あなたの状況に合った設計図を作ります。</p>
            <p>まず、リスク許容度診断で、自分がどこまでの値動きを受け止められるかを知る。</p>
            <p>
              これが、<span className={MARK}>あなたの家の耐震基準</span>。設計の、いちばん大切な基準になります。
            </p>
            <p>次に、ポートフォリオ診断で、今の持ち方が、その基準を満たしているかを確かめる。</p>
            <p>足りないところがあれば、どこをどう直せばいいかが、見えてきます。</p>
            <p>
              この2つは、無料で受けられます。解説動画では、使い方を順番に詳しくお伝えします。
            </p>
          </div>
        </section>

        <section className={SECTION}>
          <div className={BODY}>
            <h2 className={H2}>受け取れるもの</h2>
            <ol className="space-y-4">
              <li className="border border-gray-200 rounded-lg p-4">
                <p className="font-bold text-gray-800">① リスク許容度診断（20問）</p>
                <p className="mt-1">
                  自分がどこまでの値動きを受け止められるかを、計算で確かめます。結果は3段階で表示されます。
                </p>
              </li>
              <li className="border border-gray-200 rounded-lg p-4">
                <p className="font-bold text-gray-800">② ポートフォリオ診断（PF診断）</p>
                <p className="mt-1">今のポートフォリオのリスク量を計算し、①とのズレを確かめます。</p>
              </li>
              <li className="border border-gray-200 rounded-lg p-4">
                <p className="font-bold text-gray-800">③ 診断の見方を解説する動画3本</p>
                <p className="mt-1">登録の確認のあと、メールで1日1本ずつ届きます。</p>
              </li>
            </ol>
          </div>
        </section>

        <section className={SECTION}>
          <div className={BODY}>
            <h2 className={H2}>こんな方に</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>長い時間をかけて、資産を育てていきたい</li>
              <li>自分の仕組みに、自信があるとは言えない</li>
              <li>運用を始めているけれど、暴落をなんとなく恐れている</li>
            </ul>
          </div>
        </section>

        <section className="bg-gray-50 mt-12 md:mt-20 py-12 md:py-16">
          <div className="max-w-3xl mx-auto px-4 md:px-6 text-gray-700 leading-relaxed text-center">
            <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-2">
              メールアドレスを登録して受け取る
            </h2>
            <p className="text-sm text-gray-600 mb-6">
              登録後に確認のメールが届きます。リンクを押すと登録が完了し、1通目が届きます。
            </p>
            <SignupButton />
          </div>
        </section>

        <section className={SECTION}>
          <div className={BODY}>
            <h2 className={H2}>メールアドレスの扱い</h2>
            <p>
              メールアドレスは、メルマガの配信に使います。配信には外部のサービスを使います。いつでも配信停止できます。詳しくは
              <Link to="/privacy" className="text-blue-600 underline mx-1">
                プライバシーポリシー
              </Link>
              をご覧ください。
            </p>
          </div>
        </section>

        <section className={`${SECTION} pb-12 md:pb-20`}>
          <div className={BODY}>
            <h2 className={H2}>ご注意</h2>
            <p className="text-sm text-gray-600">
              診断と動画は、入力された内容にもとづく計算結果と一般的な説明の提供です。特定の金融商品の売買を勧めるものではなく、将来の運用成果を約束するものでもありません。投資の判断はご自身で行ってください。
            </p>
          </div>
        </section>
      </Layout>
    </>
  )
}
