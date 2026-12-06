import { useEffect, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../components/Layout'
import { SEOHead } from '../components/seo/SEOHead'
import {
  ArrowRight,
  CircleCheck,
  Gauge,
  House,
  PieChart,
  PlayCircle,
  ShieldCheck,
  Ticket,
  TrendingDown,
} from 'lucide-react'
import { FREE_SIGNUP_FORM_URL, isSignupFormReady } from '../lib/freeSignup'
import { Band, Card, CardStack, Em, Marker, TITLE } from '../components/lp/cards'

function SignupButton({ compact = false, shake = false }: { compact?: boolean; shake?: boolean }) {
  if (isSignupFormReady()) {
    return (
      <a
        href={FREE_SIGNUP_FORM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`block w-full text-center bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-full shadow-lg transition-colors ${
          compact ? 'text-base px-6 py-3 whitespace-nowrap' : 'text-lg px-6 py-5'
        }${shake ? ' signup-shake' : ''}`}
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
        className="block w-full bg-gray-300 text-gray-500 text-lg font-bold px-6 py-5 rounded-full cursor-not-allowed"
      >
        準備中です
      </button>
      <p className="text-sm text-gray-500 mt-3">登録の受付は、準備ができしだいはじめます。</p>
    </div>
  )
}

// 読んでいる間ついてくる登録の枠（ページの半分から。一番下の登録の枠が見えている間は隠す）
function FollowingSignup() {
  const [past, setPast] = useState(false)
  const [bottomVisible, setBottomVisible] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  useEffect(() => {
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight
      setPast(total > 0 && window.scrollY / total >= 0.5)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const el = document.getElementById('free-signup-bottom')
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setBottomVisible(e.isIntersecting))
    io.observe(el)
    return () => io.disconnect()
  }, [])

  if (!isSignupFormReady() || dismissed) return null
  const show = past && !bottomVisible
  const base = `transition-opacity motion-reduce:transition-none duration-300 ${
    show ? 'opacity-100' : 'opacity-0 pointer-events-none'
  }`
  const close = (
    <button
      type="button"
      onClick={() => setDismissed(true)}
      aria-label="閉じる"
      className="absolute top-2 right-3 text-gray-400 hover:text-gray-600 text-lg"
    >
      ✕
    </button>
  )
  return (
    <>
      <div
        data-testid="follow-signup-pc"
        aria-hidden={!show}
        className={`${base} hidden md:block fixed bottom-6 right-6 z-40 w-80 bg-white shadow-lg rounded-xl p-5 border border-gray-100`}
      >
        {close}
        <p className="font-bold text-gray-800 mb-4 pr-6">診断2つと解説動画3本を無料で</p>
        <SignupButton compact />
      </div>
      <div
        data-testid="follow-signup-sp"
        aria-hidden={!show}
        className={`${base} md:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t border-gray-200 px-4 pt-6 pb-3`}
      >
        {close}
        <SignupButton />
      </div>
      <div className="h-24 md:hidden" aria-hidden="true" />
    </>
  )
}

/* ---------- カードの中の図（/free、2026-12-06。文の中身は v0.6 のまま） ---------- */

function Hero() {
  return (
    <section className="relative bg-white rounded-3xl shadow-[0_10px_30px_rgba(29,78,216,0.08)] ring-1 ring-sky-100 overflow-hidden">
      <div className="relative aspect-[4/3]">
        <img
          src="/images/preorder-train.jpg"
          alt="帰りの電車でスマホを見ながら考える人"
          className="absolute inset-0 w-full h-full object-cover"
          style={{ objectPosition: '70% 30%' }}
        />
      </div>
      <div className="relative -mt-16 md:-mt-20 mx-3 md:mx-5 mb-3 md:mb-5 rounded-2xl bg-white/95 backdrop-blur-sm shadow-[0_6px_20px_rgba(15,23,42,0.10)] px-4 md:px-7 pt-6 pb-6 [word-break:auto-phrase]">
        <p className="text-base md:text-lg text-gray-600">あなたに、ひとつ質問です。</p>
        <h1 className="mt-3 font-black text-gray-800 text-[20px] md:text-[32px] leading-snug">
          <span className="text-blue-700 underline decoration-blue-300 decoration-[3px] md:decoration-4 underline-offset-[6px] md:underline-offset-8">
            ずっと続けられる
          </span>
          と
          <br />
          言い切れる「投資の仕組み」を、
          <br />
          持っていますか？
        </h1>
        <div className="mt-6">
          <SignupButton />
        </div>
        <p className="mt-3 text-center text-sm text-gray-500">診断2つと解説動画3本を、無料で受け取れます</p>
      </div>
    </section>
  )
}

/** 損の痛みは、得の喜びの約2倍（本文の「と言われています」の図） */
function LossBars() {
  return (
    <div className="my-6 rounded-2xl bg-sky-50 px-4 py-5 space-y-3">
      <div>
        <p className="text-xs font-bold text-gray-500">得をした喜び</p>
        <div className="mt-1 h-5 w-1/2 rounded-full bg-blue-300" />
      </div>
      <div>
        <p className="text-xs font-bold text-orange-600">損をした痛み（約2倍）</p>
        <div className="mt-1 h-5 w-full rounded-full bg-orange-500" />
      </div>
    </div>
  )
}

const PANIC = ['大きく下がり始める', '「これ以上減る前に」と売る', '怖くて買い直せない', '売った値段より高くなっている']

function PanicFlow() {
  return (
    <ol className="my-6 space-y-2">
      {PANIC.map((text, i) => (
        <li key={text}>
          <div className="flex items-center gap-3 rounded-2xl bg-orange-50 px-4 py-3">
            <span className="shrink-0 w-7 h-7 rounded-full bg-orange-500 text-white text-sm font-bold flex items-center justify-center">
              {i + 1}
            </span>
            <span className="font-bold text-gray-800">{text}</span>
          </div>
          {i < PANIC.length - 1 && (
            <div className="flex justify-center text-orange-300 py-0.5" aria-hidden>
              <TrendingDown className="w-4 h-4" />
            </div>
          )}
        </li>
      ))}
    </ol>
  )
}

function GameCompare() {
  return (
    <div className="my-6 grid grid-cols-2 gap-3 text-sm md:text-base">
      <div className="rounded-2xl bg-gray-100 px-3 py-4">
        <p className="text-xs font-bold text-gray-500">多くの人の考え</p>
        <p className="mt-1 font-bold text-gray-700">何が儲かるかを当てるゲーム</p>
        <p className="mt-2 text-gray-500">どの銘柄が上がるか。どの国が伸びるか。</p>
      </div>
      <div className="rounded-2xl bg-blue-700 text-white px-3 py-4">
        <p className="text-xs font-bold text-white/80">長期の資産運用</p>
        <p className="mt-1 font-bold">感情をコントロールするゲーム</p>
        <p className="mt-2 text-white/85">相場が荒れたときでも、振り回されずにいられるか。</p>
      </div>
    </div>
  )
}

const DECIDE = ['毎月いくら入れるか', '配分をどうするか', '下がったときに、どう動くか']

function TwoChecks() {
  const steps: { icon: typeof Gauge; title: string; text: ReactNode }[] = [
    {
      icon: Gauge,
      title: 'リスク許容度診断',
      text: (
        <>
          自分がどこまでの値動きを受け止められるかを知る。これが、<b className="text-blue-700">あなたの家の耐震基準</b>。
        </>
      ),
    },
    {
      icon: PieChart,
      title: 'ポートフォリオ診断',
      text: '今の持ち方が、その基準を満たしているかを確かめる。足りないところがあれば、どこをどう直せばいいかが見えてきます。',
    },
  ]
  return (
    <div className="my-6 space-y-2">
      {steps.map(({ icon: Icon, title, text }, i) => (
        <div key={title}>
          <div className="flex items-start gap-3 rounded-2xl bg-sky-50 px-4 py-4">
            <span className="shrink-0 w-11 h-11 rounded-full bg-blue-700 text-white flex items-center justify-center">
              <Icon className="w-6 h-6" aria-hidden />
            </span>
            <div>
              <p className="font-bold text-gray-800">
                {i === 0 ? 'まず' : '次に'}、{title}
              </p>
              <p className="mt-1">{text}</p>
            </div>
          </div>
          {i === 0 && (
            <div className="flex justify-center text-blue-300 py-1" aria-hidden>
              <ArrowRight className="w-5 h-5 rotate-90" />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

const RECEIVE = [
  {
    icon: Gauge,
    title: 'リスク許容度診断（20問）',
    text: '自分がどこまでの値動きを受け止められるかを、計算で確かめます。結果は3段階で表示されます。',
  },
  {
    icon: PieChart,
    title: 'ポートフォリオ診断（PF診断）',
    text: '今のポートフォリオのリスク量を計算し、①とのズレを確かめます。',
  },
  { icon: PlayCircle, title: '診断の見方を解説する動画3本', text: '登録の確認のあと、メールで1日1本ずつ届きます。' },
]

export default function FreeSignupPage() {
  return (
    <>
      <SEOHead
        title="無料で受け取る｜診断2つと解説動画3本 | お金の仕組み化"
        description="長く続けられる資産運用の仕組みを持っているか。リスク許容度診断・ポートフォリオ診断と、その見方を解説する動画3本で確かめます。"
        canonical="/free"
      />
      <Layout>
        <CardStack>
          <Hero />

          <Card tab="投資で問うべきこと">
            <p>投資で問うべきは、「どうすれば一番高いリターンを得られるか」ではありません。</p>
            <Band>「この先もずっと続けていられるか」です。</Band>
            <p>
              複利を味方にして資産を築けるのは、<Marker>続けた人だけ</Marker>だからです。
            </p>
            <div className="mt-8">
              <SignupButton />
            </div>
          </Card>

          <Card tab="続けられなくなるとき">
            <h2 className={TITLE}>
              続けられなくなるのは、
              <br />
              <Em>相場が崩れたとき</Em>
            </h2>
            <div className="mt-6 space-y-4">
              <p>相場が上がっているときは、多くの人が「自分は長く続けられる」と思っています。</p>
              <p>資産が順調に増えていく状況では、続けるのは難しくありません。</p>
              <p>
                ところが、ひとたび大きく下がり始めると、<Marker>その自信は、どこかへ行ってしまいます。</Marker>
              </p>
              <p>人は、損をした痛みを、得をした喜びの約2倍の重さで感じると言われています。</p>
            </div>
            <LossBars />
            <div className="space-y-4">
              <p>資産がどんどん減っていく画面を、毎日見ているうちに。「これ以上減る前に」と、売ってしまう。</p>
              <p>いわゆる、狼狽売りです。</p>
              <p>いざ売るときには、こう考えて自分を納得させることが多いと思います。</p>
              <p>「いったん売って、底で買い直せばいい」。</p>
              <p>でも、どこが底かは、あとになってからしか分かりません。</p>
              <p>下がっているあいだは、怖くて買えない。上がり始めると、「また下がるかも」と思って買えない。</p>
              <p>気づいたときには、売った値段より高くなっています。</p>
            </div>
            <PanicFlow />
            <p>
              こうして多くの人が、複利の効き始める前に市場から離れてしまうか、思ったような成果を出せないまま、投資をやめてしまいます。
            </p>
            <div className="mt-6 rounded-2xl border-2 border-blue-200 bg-blue-50 px-4 py-4">
              <p>頭で分かっていても、その場で冷静に動けない。</p>
              <p className="mt-1">それは、意志の弱さではありません。</p>
              <p className="mt-1 font-bold text-blue-700">人が、そういうふうにできているんです。</p>
            </div>
          </Card>

          <Card tab="私の話">
            <h2 className={TITLE}>
              私も、<Em>そうでした</Em>
            </h2>
            <div className="mt-6 space-y-4">
              <p>
                40代前半。まとまったお金を一気に入れ、毎日大きく減っていく画面を見て、長期投資と決めていたのに、売ってしまいました。
              </p>
              <p>
                知識は、あったつもりでした。でもその場では、<Marker>知識より気持ちのほうが強かった。</Marker>
              </p>
              <p>そこから学んで、自分の運用を、仕組みにしていきました。</p>
              <p>48歳でセミリタイアしたとき、よく「いくら貯まったら辞められるのか」と聞かれました。</p>
              <p>私の答えは、金額ではありませんでした。</p>
            </div>
            <Band>自分の仕組みを、信じられるかどうか。</Band>
          </Card>

          <Card tab="感情のゲーム">
            <h2 className={TITLE}>
              長期の運用は、
              <br />
              <Em>感情のゲーム</Em>
            </h2>
            <div className="mt-6 space-y-4">
              <p>では、信じられる仕組みとは何か。</p>
              <p>多くの人は、投資を「何が儲かるかを当てるゲーム」だと考えています。</p>
              <p>どの銘柄が上がるか。どの国が伸びるか。分析して、正解を探すゲームです。</p>
              <p>でも、長期の資産運用は違います。</p>
            </div>
            <GameCompare />
            <div className="space-y-4">
              <p>
                勝ち負けを分けるのは、分析の上手さではありません。相場が荒れたときでも、感情に振り回されずにいられるかどうか。
              </p>
              <p>
                長期の運用は、<Marker>感情をコントロールするゲーム</Marker>なんです。
              </p>
              <p>だから必要なのは、もっと良い銘柄の情報ではありません。</p>
              <p>相場がどう動いても、その場の気持ちで判断しなくて済む仕組みです。</p>
            </div>
            <div className="mt-6 rounded-2xl bg-sky-50 px-4 py-5">
              <p className="font-bold text-gray-800">落ち着いているうちに、決めておくこと</p>
              <ul className="mt-3 space-y-2">
                {DECIDE.map((text) => (
                  <li key={text} className="flex items-start gap-2">
                    <CircleCheck className="w-5 h-5 mt-0.5 shrink-0 text-blue-700" aria-hidden />
                    <span>{text}</span>
                  </li>
                ))}
              </ul>
            </div>
            <p className="mt-6">決めてあれば、相場が荒れた日も、決めたとおりに続けるだけです。</p>
          </Card>

          <Card tab="市場は上下する">
            <h2 className={TITLE}>
              それでも、
              <br />
              市場は<Em>上下する</Em>
            </h2>
            <div className="mt-6 space-y-4">
              <p>ただ、仕組みをつくっても、値下がりがなくなるわけではありません。</p>
              <p>市場には、必ず上下があります。これは、避けられません。</p>
              <p>だから、それを受け入れる。</p>
              <p>値下がりは、何か間違えたことへの罰ではありません。</p>
            </div>
            <div className="mt-6 flex items-center gap-4 rounded-2xl border-2 border-dashed border-orange-300 bg-orange-50 px-4 py-5">
              <Ticket className="w-10 h-10 shrink-0 text-orange-500" aria-hidden />
              <p>
                長い時間をかけて資産を育てるという、このゲームに参加するための、
                <b className="text-orange-600 text-lg">入場料</b>なんです。
              </p>
            </div>
            <p className="mt-6">払う額が、自分が受け止められる幅の内側に収まっていれば、入場料は、払い続けられます。</p>
          </Card>

          <Card tab="仕組みは家に似ている">
            <h2 className={TITLE}>
              一度建てれば、
              <br />
              <Em>ずっと住み続けられる</Em>
            </h2>
            <div className="mt-6 flex items-start gap-4">
              <span className="shrink-0 w-14 h-14 rounded-2xl bg-blue-700 text-white flex items-center justify-center">
                <House className="w-8 h-8" aria-hidden />
              </span>
              <div className="space-y-4">
                <p>仕組みづくりは、家を建てるのに似ています。</p>
                <p>
                  最初は、手間がかかります。基礎を打ち、柱を立て、一つずつ組み上げていく間は、なかなか進まないように感じます。
                </p>
                <p>でも一度建ててしまえば、そのあとは何十年も、同じ家で暮らし続けられます。</p>
                <p>相場が荒れた月も、穏やかな月も。同じ家で、いつもどおり過ごすだけです。</p>
              </div>
            </div>
          </Card>

          <Card tab="耐震基準">
            <h2 className={TITLE}>
              建てる前に、
              <br />
              <Em>耐震基準</Em>を決める
            </h2>
            <div className="mt-6 space-y-4">
              <p>家を建てるとき、どこに建てるかで、満たすべき耐震基準は変わります。</p>
              <p>揺れやすい地盤なら、より強い揺れに耐えられる造りにしなければなりません。</p>
            </div>
            <Band>そして大地震（暴落）は、いつか必ず来ます。</Band>
            <div className="space-y-4">
              <p>基準を満たしていない家は、そのときに、崩れてしまいます。</p>
              <p>運用も、同じです。</p>
              <p>
                どれくらいの揺れまでなら、安心して住み続けられるか。それが分からないまま建てても、あなたにとって揺るがない家にはなりません。
              </p>
              <p>だから、最初に、あなたの状況に合った設計図を作ります。</p>
            </div>
            <TwoChecks />
            <p className="flex items-start gap-2 font-bold text-gray-800">
              <ShieldCheck className="w-5 h-5 mt-0.5 shrink-0 text-blue-700" aria-hidden />
              この2つは、無料で受けられます。解説動画では、使い方を順番に詳しくお伝えします。
            </p>
          </Card>

          <Card tab="受け取れるもの">
            <h2 className={TITLE}>
              <Em>無料で</Em>受け取れるもの
            </h2>
            <ol className="mt-6 space-y-3">
              {RECEIVE.map(({ icon: Icon, title, text }, i) => (
                <li key={title} className="flex items-start gap-3 rounded-2xl bg-sky-50 px-4 py-4">
                  <span className="relative shrink-0 w-12 h-12 rounded-full bg-blue-700 text-white flex items-center justify-center">
                    <Icon className="w-6 h-6" aria-hidden />
                    <span className="absolute -top-1 -left-1 w-5 h-5 rounded-full bg-orange-500 text-white text-[11px] font-bold flex items-center justify-center">
                      {i + 1}
                    </span>
                  </span>
                  <div>
                    <p className="font-bold text-gray-800">{title}</p>
                    <p className="mt-1">{text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Card tab="こんな方に">
            <ul className="space-y-3">
              {[
                '長い時間をかけて、資産を育てていきたい',
                '自分の仕組みに、自信があるとは言えない',
                '運用を始めているけれど、暴落をなんとなく恐れている',
              ].map((text) => (
                <li key={text} className="flex items-start gap-3 rounded-2xl bg-sky-50 px-4 py-3">
                  <CircleCheck className="w-6 h-6 shrink-0 text-blue-700" aria-hidden />
                  <span className="font-bold text-gray-800 pt-0.5">{text}</span>
                </li>
              ))}
            </ul>
          </Card>

          <section
            id="free-signup-bottom"
            className="rounded-3xl overflow-hidden bg-gradient-to-br from-blue-700 to-blue-600 text-white shadow-[0_10px_30px_rgba(29,78,216,0.25)]"
          >
            <div className="px-5 md:px-8 py-10 text-center [word-break:auto-phrase]">
              <p className="inline-block rounded-full bg-white/15 px-3 py-1 text-sm font-bold">無料</p>
              <h2 className="mt-4 text-[24px] md:text-[30px] font-black leading-snug">
                メールアドレスを登録して
                <br />
                受け取る
              </h2>
              <p className="mt-3 text-white/90">
                登録後に確認のメールが届きます。リンクを押すと登録が完了し、1通目が届きます。
              </p>
              {/* 最後の登録ボタンだけ、数秒おきに小さく震える（オーナーの回答、2026-12-04） */}
              <div className="mt-6">
                <SignupButton shake />
              </div>
            </div>
          </section>

          <section className="px-2 text-xs text-gray-500 leading-relaxed space-y-4">
            <div>
              <h2 className="font-bold text-gray-600 mb-1">メールアドレスの扱い</h2>
              <p>
                メールアドレスは、メルマガの配信に使います。配信には外部のサービスを使います。いつでも配信停止できます。詳しくは
                <Link to="/privacy" className="text-blue-600 underline mx-1">
                  プライバシーポリシー
                </Link>
                をご覧ください。
              </p>
            </div>
            <div>
              <h2 className="font-bold text-gray-600 mb-1">ご注意</h2>
              <p>
                診断と動画は、入力された内容にもとづく計算結果と一般的な説明の提供です。特定の金融商品の売買を勧めるものではなく、将来の運用成果を約束するものでもありません。投資の判断はご自身で行ってください。
              </p>
            </div>
          </section>
        </CardStack>
      </Layout>
      <FollowingSignup />
    </>
  )
}
