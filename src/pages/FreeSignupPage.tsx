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
const P = 'mt-6'
const BIG = 'text-2xl md:text-3xl font-bold text-center'

// 【間】：ふつうの段落の間の2〜3倍の余白
function Gap() {
  return <div className="mt-12 md:mt-16" aria-hidden="true" />
}

export default function FreeSignupPage() {
  return (
    <>
      <SEOHead
        title="無料で受け取る｜診断2つと解説動画3本 | お金の仕組み化"
        description="長く続けられる資産運用の仕組みを持っているか。リスク許容度診断・ポートフォリオ診断と、その見方を解説する動画3本で確かめます。"
        canonical="/free"
      />
      <Layout>
        <main className="bg-white py-12 md:py-20">
          <div className="max-w-3xl mx-auto px-4 md:px-6 text-gray-700 leading-loose">
            <header>
              <p className="text-sm text-gray-500">あなたに、ひとつ質問です。</p>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 leading-tight mt-3">
                「ずっと続けられる」と言い切れる仕組みを、持っていますか？
              </h1>
              <p className="mt-8">
                投資で問うべきは、
                <br />
                「どうすれば一番高いリターンを得られるか」ではありません。
              </p>
              <Gap />
              <p className={BIG}>「この先もずっと続けていられるか」です。</p>
              <Gap />
              <p>
                複利を味方にして資産を築けるのは、
                <br />
                <span className="underline decoration-blue-400 decoration-2 underline-offset-4">
                  続けた人だけ
                </span>
                だからです。
              </p>
              <div className="mt-6">
                <SignupButton />
              </div>
            </header>

            <section className="mt-16 md:mt-20">
              <h2 className={H2}>続けられなくなるのは、相場が崩れたとき</h2>
              <p>
                相場が上がっているときは、
                <br />
                多くの人が<span className="underline decoration-gray-400 decoration-dotted decoration-2 underline-offset-4">「自分は長く続けられる」</span>と思っています。
              </p>
              <p className={P}>
                資産が順調に増えていく状況では、
                <br />
                続けるのは難しくありません。
              </p>
              <p className={P}>
                ところが、ひとたび大きく下がり始めると、
                <br />
                <span className="bg-yellow-200 px-1 rounded">その自信は、どこかへ行ってしまいます。</span>
              </p>
              <Gap />
              <p>
                人は、損をした痛みを、
                <br />
                得をした喜びの約2倍の重さで感じると言われています。
              </p>
              <p className={P}>
                資産がどんどん減っていく画面を、毎日見ているうちに。
                <br />
                <span className="underline decoration-gray-400 decoration-dotted decoration-2 underline-offset-4">「これ以上減る前に」</span>と、売ってしまう。
              </p>
              <Gap />
              <p>いわゆる、狼狽売りです。</p>
              <Gap />
              <p>
                いざ売るときには、
                <br />
                こう考えて自分を納得させることが多いと思います。
              </p>
              <Gap />
              <p>
                <span className="underline decoration-gray-400 decoration-dotted decoration-2 underline-offset-4">「いったん売って、底で買い直せばいい」。</span>
              </p>
              <Gap />
              <p>
                でも、どこが底かは、
                <br />
                あとになってからしか分かりません。
              </p>
              <p className={P}>
                下がっているあいだは、怖くて買えない。
                <br />
                上がり始めると、<span className="underline decoration-gray-400 decoration-dotted decoration-2 underline-offset-4">「また下がるかも」</span>と思って買えない。
              </p>
              <p className={P}>
                気づいたときには、
                <br />
                売った値段より高くなっています。
              </p>
              <p className={P}>
                こうして多くの人が、
                <br />
                複利の効き始める前に市場から離れてしまうか、
                <br />
                思ったような成果を出せないまま、投資をやめてしまいます。
              </p>
              <p className={P}>頭で分かっていても、その場で冷静に動けない。</p>
              <Gap />
              <p>それは、意志の弱さではありません。</p>
              <p className={P}>
                <span className="underline decoration-blue-400 decoration-2 underline-offset-4">
                  人が、そういうふうにできているんです。
                </span>
              </p>
              <Gap />
            </section>

            <section>
              <h2 className={H2}>私も、そうでした</h2>
              <p>
                40代前半。
                <br />
                まとまったお金を一気に入れ、
                <br />
                毎日大きく減っていく画面を見て、
                <br />
                長期投資と決めていたのに、売ってしまいました。
              </p>
              <p className={P}>
                知識は、あったつもりでした。
                <br />
                でもその場では、<span className="bg-yellow-200 px-1 rounded">知識より気持ちのほうが強かった。</span>
              </p>
              <p className={P}>
                そこから学んで、
                <br />
                自分の運用を、仕組みにしていきました。
              </p>
              <p className={P}>
                48歳でセミリタイアしたとき、
                <br />
                よく「いくら貯まったら辞められるのか」と聞かれました。
              </p>
              <p className={P}>私の答えは、金額ではありませんでした。</p>
              <Gap />
              <p className={BIG}>自分の仕組みを、信じられるかどうか。</p>
            </section>

            <section className="mt-16 md:mt-20">
              <h2 className={H2}>長期の運用は、感情のゲーム</h2>
              <p>では、信じられる仕組みとは何か。</p>
              <p className={P}>
                多くの人は、投資を
                <br />
                「何が儲かるかを当てるゲーム」だと考えています。
              </p>
              <p className={P}>
                どの銘柄が上がるか。どの国が伸びるか。
                <br />
                分析して、正解を探すゲームです。
              </p>
              <p className={P}>でも、長期の資産運用は違います。</p>
              <p className={P}>
                勝ち負けを分けるのは、分析の上手さではありません。
                <br />
                相場が崩れたときに、感情に振り回されずにいられるかどうか。
              </p>
              <Gap />
              <p>
                長期の運用は、
                <br />
                <span className="bg-yellow-200 px-1 rounded">感情をコントロールするゲーム</span>なんです。
              </p>
              <Gap />
              <p>
                だから必要なのは、
                <br />
                もっと良い銘柄の情報ではありません。
              </p>
              <p className={P}>
                相場がどう動いても、
                <br />
                その場の気持ちで判断しなくて済む仕組みです。
              </p>
              <p className={P}>
                毎月いくら入れるか。
                <br />
                配分をどうするか。
                <br />
                下がったときに、どう動くか。
              </p>
              <p className={P}>それを、落ち着いているうちに決めておく。</p>
              <p className={P}>
                決めてあれば、相場が荒れた日も、
                <br />
                <span className="underline decoration-blue-400 decoration-2 underline-offset-4">
                  決めたとおりに続けるだけです。
                </span>
              </p>
            </section>

            <section className="mt-16 md:mt-20">
              <h2 className={H2}>それでも、市場は上下する</h2>
              <p>
                ただ、仕組みをつくっても、
                <br />
                値下がりがなくなるわけではありません。
              </p>
              <p className={P}>
                市場には、必ず上下があります。
                <br />
                これは、避けられません。
              </p>
              <p className={P}>だから、それを受け入れる。</p>
              <p className={P}>値下がりは、何か間違えたことへの罰ではありません。</p>
              <p className={P}>
                長い時間をかけて資産を育てるという、
                <br />
                このゲームに参加するための、<span className="bg-yellow-200 px-1 rounded">入場料</span>なんです。
              </p>
              <Gap />
              <p>
                払う額が、自分が受け止められる幅の内側に収まっていれば、
                <br />
                入場料は、払い続けられます。
              </p>
            </section>

            <section className="mt-16 md:mt-20">
              <h2 className={H2}>一度建てれば、ずっと住み続けられる</h2>
              <p>仕組みづくりは、家を建てるのに似ています。</p>
              <p className={P}>
                最初は、手間がかかります。
                <br />
                基礎を打ち、柱を立て、一つずつ組み上げていく間は、
                <br />
                なかなか進まないように感じます。
              </p>
              <p className={P}>
                でも一度建ててしまえば、
                <br />
                そのあとは何十年も、同じ家で暮らし続けられます。
              </p>
              <p className={P}>
                相場が荒れた月も、穏やかな月も。
                <br />
                <span className="underline decoration-blue-400 decoration-2 underline-offset-4">
                  同じ家で、いつもどおり過ごすだけです。
                </span>
              </p>
            </section>

            <section className="mt-16 md:mt-20">
              <h2 className={H2}>建てる前に、耐震基準を決める</h2>
              <p>
                家を建てるとき、
                <br />
                どこに建てるかで、満たすべき耐震基準は変わります。
              </p>
              <p className={P}>
                揺れやすい地盤なら、
                <br />
                より強い揺れに耐えられる造りにしなければなりません。
              </p>
              <Gap />
              <p className={BIG}>そして大地震（暴落）は、いつか必ず来ます。</p>
              <Gap />
              <p>
                基準を満たしていない家は、
                <br />
                そのときに、崩れてしまいます。
              </p>
              <p className={P}>運用も、同じです。</p>
              <p className={P}>
                どれくらいの揺れまでなら、安心して住み続けられるか。
                <br />
                それが分からないまま建てても、
                <br />
                あなたにとって揺るがない家にはなりません。
              </p>
              <p className={P}>
                だから、最初に、
                <br />
                あなたの状況に合った設計図を作ります。
              </p>
              <p className={P}>
                まず、リスク許容度診断で、
                <br />
                自分がどこまでの値動きを受け止められるかを知る。
              </p>
              <p className={P}>
                これが、<span className="bg-yellow-200 px-1 rounded">あなたの家の耐震基準</span>。
                <br />
                設計の、いちばん大切な基準になります。
              </p>
              <p className={P}>
                次に、ポートフォリオ診断で、
                <br />
                今の持ち方が、その基準を満たしているかを確かめる。
              </p>
              <p className={P}>
                足りないところがあれば、
                <br />
                どこをどう直せばいいかが、見えてきます。
              </p>
              <p className={P}>
                この2つは、無料で受けられます。
                <br />
                解説動画では、使い方を順番に詳しくお伝えします。
              </p>
            </section>

            <section className="mt-16 md:mt-20">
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
            </section>

            <section className="mt-16 md:mt-20">
              <h2 className={H2}>こんな方に</h2>
              <ul className="list-disc pl-6 space-y-2">
                <li>長い時間をかけて、資産を育てていきたい</li>
                <li>自分の仕組みに、自信があるとは言えない</li>
                <li>運用を始めているけれど、暴落をなんとなく恐れている</li>
              </ul>
            </section>

            <section className="mt-16 md:mt-20 bg-gray-50 rounded-lg p-6 md:p-8 text-center">
              <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-2">
                メールアドレスを登録して受け取る
              </h2>
              <p className="text-sm text-gray-600 mb-6">
                登録後に確認のメールが届きます。リンクを押すと登録が完了し、1通目が届きます。
              </p>
              <SignupButton />
            </section>

            <section className="mt-16 md:mt-20">
              <h2 className={H2}>メールアドレスの扱い</h2>
              <p>
                メールアドレスは、メルマガの配信に使います。配信には外部のサービスを使います。いつでも配信停止できます。詳しくは
                <Link to="/privacy" className="text-blue-600 underline mx-1">
                  プライバシーポリシー
                </Link>
                をご覧ください。
              </p>
            </section>

            <section className="mt-16 md:mt-20">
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
