import { Link } from 'react-router-dom'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'

/**
 * 予約・販売ページ 3案（/preorder/a /b /c）の共通部品（FI_project #179、#162）。
 * 3案は冒頭と並べ方だけを変え、中身の事実・価格・注意書きは同じにする。
 * Preview だけで見せる（noindex・どこからもリンクしない）。
 */

export function PreorderShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <>
      <SEOHead title={title} description="予約・販売ページの案（確認用）" noindex />
      <Layout>
        <main className="py-8 md:py-14">
          <div className="max-w-3xl mx-auto px-4 md:px-6 space-y-10 md:space-y-14 text-gray-800">
            {children}
          </div>
        </main>
      </Layout>
    </>
  )
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl md:text-2xl font-bold border-b border-gray-200 pb-2">{title}</h2>
      {children}
    </section>
  )
}

/** 予約ボタン（仮）。MailerLite のフォームの URL が決まるまで押しても送らない */
export function ReserveButton() {
  return (
    <div className="space-y-1">
      <button
        type="button"
        onClick={(e) => e.preventDefault()}
        className="w-full md:w-auto px-8 py-3 rounded-lg bg-blue-600 text-white font-bold"
      >
        先行予約する
      </button>
      <p className="text-xs text-gray-500">（仮：このボタンは押しても送信されません）</p>
    </div>
  )
}

/* ---------- 画面のサンプル（架空の値。本物の金額は使わない） ---------- */

function MockFrame({ name, path, children }: { name: string; path: string; children: React.ReactNode }) {
  return (
    <figure className="rounded-lg border border-gray-300 bg-white overflow-hidden">
      <div className="bg-gray-100 px-3 py-1.5 text-xs text-gray-600 flex justify-between">
        <span className="font-bold">{name}</span>
        <span>{path}</span>
      </div>
      <div className="p-3 text-sm space-y-2">{children}</div>
      <figcaption className="px-3 pb-2 text-[11px] text-gray-500">画面のイメージ（架空のサンプルの値）</figcaption>
    </figure>
  )
}

function Bar({ label, pct, color }: { label: string; pct: number; color: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="w-20 text-xs shrink-0">{label}</span>
      <div className="flex-1 h-3 bg-gray-100 rounded">
        <div className={`h-3 rounded ${color}`} style={{ width: `${pct * 2}%` }} />
      </div>
      <span className="w-10 text-right text-xs">{pct}%</span>
    </div>
  )
}

export function ToolMocks() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <MockFrame name="ポートフォリオ" path="/portfolio">
        <p className="text-xs text-gray-500">リスク許容度に合わせた配分（サンプル）</p>
        <Bar label="米国株" pct={35} color="bg-blue-500" />
        <Bar label="全世界株" pct={25} color="bg-blue-300" />
        <Bar label="債券" pct={25} color="bg-emerald-400" />
        <Bar label="ゴールド" pct={15} color="bg-amber-400" />
        <p className="text-xs">想定リターン 4.2% ／ 想定ブレ幅 9.8%</p>
      </MockFrame>
      <MockFrame name="毎月の積立" path="/ma">
        <p className="text-xs text-gray-500">今月の積立額（サンプル）</p>
        <p className="flex justify-between"><span>米国株</span><span>6.0万円</span></p>
        <p className="flex justify-between"><span>債券</span><span>3.0万円</span></p>
        <p className="flex justify-between"><span>待機資金へ</span><span>1.0万円</span></p>
        <p className="text-xs border-t pt-2">S&amp;P500 は高値比 −3%。暴落ルールは待機中</p>
      </MockFrame>
      <MockFrame name="リバランス" path="/rb">
        <p className="text-xs text-gray-500">目標とのずれ（サンプル）</p>
        <p className="flex justify-between"><span>米国株</span><span>+4.1pt</span></p>
        <p className="flex justify-between"><span>債券</span><span>−3.2pt</span></p>
        <p className="flex justify-between"><span>ゴールド</span><span>−0.9pt</span></p>
        <p className="text-xs border-t pt-2">戻すために必要な額を計算して表示</p>
      </MockFrame>
    </div>
  )
}

export function MonthFlow() {
  const rows = [
    ['最初に', '/portfolio', 'リスク許容度に合わせた配分を決める'],
    ['毎月', '/ma', 'その月の積立額を確かめる。待機資金もためる'],
    ['半年に1回', '/rb', '目標配分とのずれと、戻すために必要な額を確かめる'],
    ['暴落の日', '/ma', '高値比 −20%・−30% で基準残高の1/3、−40% で全額を、待機資金から入れる額として表示（買う商品は自分で選ぶ）'],
    ['人生の節目', '/risk', '許容度を測り直し、配分を見直す'],
  ]
  return (
    <ol className="space-y-2">
      {rows.map(([when, tool, what]) => (
        <li key={when} className="rounded-lg border border-gray-200 bg-white p-3 flex gap-3">
          <span className="shrink-0 w-20 font-bold text-blue-700 text-sm">{when}</span>
          <span className="text-sm"><b>{tool}</b>：{what}</span>
        </li>
      ))}
    </ol>
  )
}

/* ---------- 3案で同じ中身 ---------- */

export function Included() {
  return (
    <Section title="入っているもの">
      <div className="space-y-3 text-sm md:text-base leading-relaxed">
        <p><b>講義（動画）</b>：リスク許容度こそ資産運用の土台／緊急避難資金を確保する／既存のポートフォリオを診断して最適化する・ゼロから設計する／積立の設定／リバランス／逃げ切りのシミュレーション</p>
        <p><b>3つのツール</b>：/portfolio（配分を決める）・/ma（毎月の積立と暴落ルール）・/rb（半年に1回のリバランス）</p>
        <p><b>ワークシートと利用者向けガイド</b>：口座別のリバランスのワークシート、ツールの使い方とよくある質問</p>
      </div>
    </Section>
  )
}

export function FreeFirst() {
  return (
    <Section title="まずは無料で">
      <p className="leading-relaxed text-sm md:text-base">
        自分のリスク許容度を測る <b>/risk</b> と、いまの配分を見る <b>/pf</b> は無料で使えます。
        見方の動画3本は、メールアドレスの登録で受け取れます（<Link to="/free" className="text-blue-700 underline">登録のページ</Link>）。
      </p>
    </Section>
  )
}

export function Operator() {
  return (
    <Section title="運営者">
      <p className="leading-relaxed text-sm md:text-base">
        外資IT企業に20年勤め、48歳でセミリタイアしました。大きく増えたところで一度、下落の中で売ってしまった経験から、
        自分で決めた設計を持つことの大きさを知りました。このプログラムは、その設計を自分の手で組み立てるための講義とツールです。
        <Link to="/about" className="text-blue-700 underline ml-1">運営者について</Link>
      </p>
    </Section>
  )
}

export function PriceAndReserve() {
  return (
    <Section title="価格と予約">
      <div className="rounded-lg border border-gray-300 bg-white p-4 space-y-2">
        <p>正式リリース（2027年2月1日）後は <b className="text-lg">49,800円（税込）</b></p>
        <p>1月31日までの予約は <b className="text-lg">24,900円（税込）</b></p>
      </div>
      <ul className="list-disc pl-5 text-sm space-y-1 leading-relaxed">
        <li>予約は意思表明です。この時点でお金は受け取りません。</li>
        <li>2月1日に、申し込みのリンクをメールでお送りします。</li>
        <li>予約の価格で申し込めるのは、2月7日までです。</li>
        <li>申し込みのあとは、利用規約に従います。</li>
      </ul>
      <ReserveButton />
    </Section>
  )
}

export function Faq() {
  const items = [
    ['返金はできますか？', '返金の条件は利用規約に定めます。正式リリースまでに、予約の案内と同じページでお知らせします。'],
    ['どのくらいの期間、使えますか？', '提供期間は利用規約に定めます。正式リリースまでに、このページでお知らせします。'],
    ['投資助言ですか？', 'いいえ。個別の銘柄や売買の指示はしません。リスク許容度と配分の考え方、計算の道具を提供するもので、買う商品は自分で選びます。運用の成果を約束するものでもありません。'],
  ]
  return (
    <Section title="よくある質問">
      <dl className="space-y-3">
        {items.map(([q, a]) => (
          <div key={q} className="rounded-lg border border-gray-200 bg-white p-3">
            <dt className="font-bold text-sm">{q}</dt>
            <dd className="text-sm mt-1 leading-relaxed">{a}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

export function Footnote() {
  return <p className="text-xs text-gray-500">これは予約・販売ページの案の1つです（確認用・非公開）。</p>
}
