import { useState } from 'react'
import { Link } from 'react-router-dom'
import { track } from '@vercel/analytics'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'

/**
 * データのページ4本目（FI_project #207）。
 * 数字は集客/調査/2026-12-19_最良の月を逃すと_計算.md の計算済みの値（検査役が別に計算し直して全項目一致）。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/saikou-no-tsuki-nogasu'
const PUBLISHED = '2026-12-19'
const UPDATED = '2026-12-19'
const TITLE =
  '上がった月を逃すとどうなる？ 670か月のうち10か月を逃しただけで、資産は3分の1になった（S&P500・1971〜2026年・円建て・配当込み）'
const DESCRIPTION =
  'S&P500（円建て・配当込み）を1971年1月から持ち続けた資産は157倍。いちばん上がった10か月だけ逃すと53倍。上がった月は下落の最中に偏って来ていた。下がった月を避けた側、現金で待った側も並べて計算した。'

type Row = { label: string; multiple: string; rate: string }

const JPY_MISS: Row[] = [
  { label: '670か月すべて持っていた', multiple: '157倍', rate: '9.5%' },
  { label: 'いちばん上がった月を1回逃した', multiple: '138倍', rate: '9.2%' },
  { label: '上位3か月を逃した', multiple: '107倍', rate: '8.7%' },
  { label: '上位5か月を逃した', multiple: '86倍', rate: '8.3%' },
  { label: '上位10か月を逃した', multiple: '53倍', rate: '7.4%' },
  { label: '上位20か月を逃した', multiple: '23倍', rate: '5.8%' },
]

const USD_MISS: Row[] = [
  { label: '670か月すべて持っていた', multiple: '354倍', rate: '11.1%' },
  { label: 'いちばん上がった月を1回逃した', multiple: '315倍', rate: '10.9%' },
  { label: '上位3か月を逃した', multiple: '252倍', rate: '10.4%' },
  { label: '上位5か月を逃した', multiple: '205倍', rate: '10.0%' },
  { label: '上位10か月を逃した', multiple: '133倍', rate: '9.1%' },
  { label: '上位20か月を逃した', multiple: '66倍', rate: '7.8%' },
]

const AVOID: Row[] = [
  { label: 'すべて持っていた', multiple: '157倍', rate: '9.5%' },
  { label: '下位10か月を避けた', multiple: '806倍', rate: '12.7%' },
  { label: '上位10か月を逃した', multiple: '53倍', rate: '7.4%' },
  { label: '上位10か月と下位10か月を両方外した', multiple: '274倍', rate: '10.6%' },
]

const WAIT: Row[] = [
  { label: 'すべて持っていた', multiple: '157倍', rate: '9.5%' },
  { label: '高値から15%以上下にいる間だけ現金で待った', multiple: '63倍', rate: '7.7%' },
]

const FAQ = [
  {
    q: '上昇率が高かった日（月）を逃すとどうなる？',
    a: '1971〜2026年の S&P500（円建て・配当込み・月次）では、670か月のうち上位10か月を逃すと、資産は157倍から53倍になった。',
  },
  {
    q: 'いちばん上がった月はいつ来た？',
    a: '下落の最中に偏っている。高値から15%以上下にいた月は全体の28%だが、上位20か月の40%がその中に来た。',
  },
  {
    q: '下がった月だけ避ければいいのでは？',
    a: '下位10か月を避けられれば806倍だったが、上がる月と下がる月は同じ時期に固まり、両方を前もって当てる必要がある。',
  },
  {
    q: '暴落中は現金で待つのはどう？',
    a: '高値から15%以上下にいる間だけ現金で待った人は63倍で、持ち続けた人（157倍）の4割だった。',
  },
  {
    q: '日ではなく月で計算しているのはなぜ？',
    a: '長い期間を配当込み・円建てでそろえられるデータが月次のため。日次で見るとふれ幅はもっと大きく出る。',
  },
]

const RISK_HREF = '/risk?utm_source=data&utm_medium=page&utm_content=nogasu'

function CtaButton({ label }: { label: string }) {
  return (
    <div className="text-center py-6">
      <Link
        to={RISK_HREF}
        onClick={() => track('data_to_risk', { page: 'nogasu' })}
        className="inline-block bg-blue-600 hover:bg-blue-700 text-white text-base md:text-lg font-bold px-8 py-4 rounded-lg transition-colors"
      >
        {label}
      </Link>
    </div>
  )
}

function DataTable({ rows, caption, head }: { rows: Row[]; caption: string; head: string }) {
  const cell = 'border border-gray-300 px-3 py-2'
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm md:text-base border-collapse">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className={cell}>{head}</th>
            <th className={cell}>2026年11月の資産</th>
            <th className={cell}>年率</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.label}>
              <td className={cell}>{r.label}</td>
              <td className={`${cell} font-bold`}>{r.multiple}</td>
              <td className={cell}>{r.rate}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function SaikouNoTsukiNogasuPage() {
  const [tab, setTab] = useState<'jpy' | 'usd'>('jpy')
  const tabCls = (on: boolean) =>
    `px-4 py-2 rounded-md text-sm font-bold ${on ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-700'}`

  return (
    <>
      <SEOHead title={TITLE} description={DESCRIPTION} canonical={PATH} />
      <JsonLd
        data={articleSchema({
          headline: TITLE,
          description: DESCRIPTION,
          path: PATH,
          datePublished: PUBLISHED,
          dateModified: UPDATED,
        })}
      />
      <JsonLd data={faqPageSchema(FAQ)} />
      <JsonLd
        data={breadcrumbListSchema([
          { name: 'ツール', path: '/tools' },
          { name: '上がった月を逃すとどうなるか' },
        ])}
      />
      <Layout>
        <article className="bg-white pt-12 md:pt-20 pb-12 md:pb-20">
          <div className="max-w-3xl mx-auto px-4 md:px-6 text-gray-700 leading-relaxed space-y-6 md:space-y-8">
            <header className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 leading-tight">
                上がった月は、いちばん怖い時期に偏って来ていた
              </h1>
              <p className="text-sm text-gray-500">更新日：{UPDATED}</p>
            </header>

            <section className="space-y-4">
              <p>約56年、670か月のうち、たった10か月。その10か月を逃しただけで、資産は3分の1になりました。</p>
              <p>
                円建てで見た S&amp;P500（配当込み）を1971年1月から持ち続けた人の資産は<strong> 157倍 </strong>
                。そのうち、いちばん上がった<strong> 10か月 </strong>だけ持っていなかった人は<strong> 53倍 </strong>です。
              </p>
              <p>
                そして、その上がった月は<strong>下落の最中に偏って</strong>
                来ていました。高値から15%以上下にいた月は全体の28%なのに、上がった上位20か月のうち
                <strong> 8か月（40%） </strong>
                はその最中です。いちばん怖い時期に売って様子を見ていた人ほど、上がる月を取りこぼしやすかったということです。
              </p>
            </section>

            <CtaButton label="あなたは安定・バランス・成長のどれか。5分で診断する（無料・登録なし）→" />

            <section className="bg-blue-50 border-l-4 border-blue-500 py-5 px-6">
              <h2 className="font-bold text-blue-900 mb-2">要点</h2>
              <ul className="list-disc pl-5 space-y-1 text-blue-900">
                <li>全部持っていた：157倍（年9.5%）。上位10か月を逃すと53倍（年7.4%）、上位20か月なら23倍（年5.8%）</li>
                <li>高値から15%以上下がっている間だけ現金で待った人：63倍。待っていた189か月だけで、株は2.5倍になっていた</li>
                <li>いちばん下がった10か月を避けられた人は806倍。ただし、どの月がそうなるかは前もって分からない</li>
                <li>1971年1月〜2026年11月、円建て・配当込み・月平均。ドル建ても同じ傾向（下の表）</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">上がった月を逃すと</h2>
              <div role="tablist" className="flex gap-2">
                <button role="tab" aria-selected={tab === 'jpy'} onClick={() => setTab('jpy')} className={tabCls(tab === 'jpy')}>
                  円建て
                </button>
                <button role="tab" aria-selected={tab === 'usd'} onClick={() => setTab('usd')} className={tabCls(tab === 'usd')}>
                  ドル建て
                </button>
              </div>
              {tab === 'jpy' ? (
                <DataTable rows={JPY_MISS} head="持ち方" caption="上がった月を逃すと（円建て）" />
              ) : (
                <DataTable rows={USD_MISS} head="持ち方" caption="上がった月を逃すと（ドル建て）" />
              )}
              <p className="text-sm text-gray-600">逃した月は現金（利息0）で持ち、ほかの月は持っていた場合。</p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">「下がった月を避ければいい」のでは？</h2>
              <p>
                そのとおりで、いちばん下がった10か月だけ避けられた人は<strong>806倍</strong>
                、上がった10か月と下がった10か月を両方外した人でも<strong>274倍</strong>
                でした。よく見る「最良の日を逃すと」の図は、この反対側を見せていません。
              </p>
              <DataTable rows={AVOID} head="持ち方（円建て）" caption="下がった月を避けた場合（円建て）" />
              <p>
                ただ、どちらの月も同じ時期に固まっています。下位10か月のうち6か月も、高値から15%以上下にいる最中でした。リーマン・ショックでは、いちばん下がった2008年10月（−25.1%）の半年後、2009年4月に3番目に上がった月（+13.5%）が来ました。下がる月だけを外して上がる月にだけ戻るには、両方を前もって当てる必要があります。
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">「下がっている間は現金で待つ」とどうなったか</h2>
              <p>
                当てなくてもできる待ち方もあります。高値から15%以上下がっている間だけ現金で待ち、それ以外は持っていた人です。この人の資産は<strong>63倍</strong>
                で、持ち続けた人の157倍の4割でした。待っていた189か月のあいだに、株は<strong>2.5倍</strong>
                になっていたからです（その月だけをつないだ伸び）。
              </p>
              <DataTable rows={WAIT} head="持ち方（円建て）" caption="下落の間だけ現金で待った場合（円建て）" />
              <p className="text-sm text-gray-600">ドル建て：354倍と168倍</p>
              <p>
                「下がっているから、落ち着くまで待とう」は慎重に見えます。けれど過去の数字では、待っていた時期に上がる月がまとまって来ていました。まだ始めていない人が「次の暴落を待ってから」と考えるときも、同じことが言えます。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">だから、当てにいくより「売らずにいられる配分」</h2>
              <p>
                下落の最中は、ニュースも残高も、いちばん売りたくなる時期です。その時期に、上がる月が偏って来ていました。逃さないいちばん確かな方法は、下落の最中でも持っていられる配分を、落ち着いているうちに決めておくことです。
              </p>
              <p>
                暴落から元の高さに戻るまでの年数は
                <Link to="/data/bouraku-kaifuku-nannen" className="text-blue-600 underline">
                  暴落から元に戻るまで何年
                </Link>
                、底で売った人と続けた人の差は
                <Link to="/data/bouraku-yameta-tsuzuketa" className="text-blue-600 underline">
                  暴落で積立をやめた人と続けた人
                </Link>
                、どれだけ持てば負けなかったかは
                <Link to="/data/hoyuu-nensuu-genponware" className="text-blue-600 underline">
                  何年持てば元本割れしなかったか
                </Link>
                にまとめました。円高が重なったときの円建ての下落は
                <Link to="/data/endaka-beikokukabu" className="text-blue-600 underline">
                  円高で米国株はどれだけ減ったか
                </Link>
                にあります。株の割合ごとの下落の深さは
                <Link to="/data/kabu-wariai-saiaku-geraku" className="text-blue-600 underline">
                  株の割合ごとの過去最悪の下落
                </Link>
                にまとめました。まとまったお金を一括で入れた人と分けて入れた人の勝ち負けは
                <Link to="/data/ikkatsu-tsumitate-dotchi" className="text-blue-600 underline">
                  一括と積立、どっちが勝った？
                </Link>
                で計算しました。
              </p>
              <CtaButton label="安定・バランス・成長、自分はどれかを5分で確かめる（無料・登録なし）→" />
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">よくある質問</h2>
              {FAQ.map((f) => (
                <div key={f.q}>
                  <h3 className="font-bold text-gray-800">{f.q}</h3>
                  <p>{f.a}</p>
                </div>
              ))}
            </section>

            <section className="space-y-2 border-t border-gray-200 pt-6">
              <h2 className="text-lg font-bold text-gray-800">計算の前提</h2>
              <p className="text-sm text-gray-600">
                S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。逃した月・避けた月・待った月は現金（利息0）とした。「高値から15%以上下」は、その月の前の月の値で判定。税・手数料は含まない。期間は1971年1月〜2026年11月。過去の結果であり、将来の成績を約束するものではありません。
              </p>
              <p className="text-sm text-gray-600">更新日：{UPDATED}</p>
            </section>
          </div>
        </article>
      </Layout>
    </>
  )
}
