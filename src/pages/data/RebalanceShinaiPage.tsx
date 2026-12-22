import { useState } from 'react'
import { Link } from 'react-router-dom'
import { track } from '@vercel/analytics'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'

/**
 * データのページ8本目（FI_project #221）。
 * 数字は集客/調査/2026-12-22_リバランスをしなかったら_計算.md の計算済みの値。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/rebalance-shinai'
const PUBLISHED = '2026-12-22'
const UPDATED = '2026-12-22'
const TITLE =
  'リバランスしないとどうなる？ 株6割で始めて20年放置すると株は88%に。リーマンの下落は−37.5%が−53.1%になった（S&P500・円建て・1971〜2026年）'
const DESCRIPTION =
  '株6割で始めて一度も戻さなかった場合を、1971年から始める月をずらして全部計算した。株の割合は10年で79.4%、20年で88.3%（真ん中の値）。20年の間の最悪の下落は、放置−53.4%、年1回戻すと−38.5%。円建て・ドル建て。'

type NowRow = { start: string; share: string; hold: string; yearly: string }

const NOW_ROWS: NowRow[] = [
  { start: '2023年11月（3年前）', share: '73.3%', hold: '1.50倍', yearly: '1.46倍' },
  { start: '2021年11月（5年前）', share: '78.0%', hold: '1.82倍', yearly: '1.71倍' },
  { start: '2016年11月（10年前）', share: '89.8%', hold: '3.92倍', yearly: '3.04倍' },
  { start: '2011年11月（15年前）', share: '96.0%', hold: '10.02倍', yearly: '5.79倍' },
]

type LehmanRow = { item: string; hold: string; yearly: string }

const LEHMAN_ROWS: LehmanRow[] = [
  { item: 'リーマン直前（2007年6月）の資産', hold: '約4,390万円', yearly: '約3,460万円' },
  { item: 'そのときの株の割合', hold: '90.9%', yearly: '60%' },
  { item: '底（2009年3月）の資産', hold: '約2,060万円', yearly: '約2,160万円' },
  { item: '下落', hold: '−53.1%', yearly: '−37.5%' },
  { item: '10年後（2017年6月）の資産', hold: '約7,570万円', yearly: '約5,330万円' },
]

type Row = { start: string; way: string; share: string; medFinal: string; medDraw: string; worstDraw: string }

const JPY_ROWS: Row[] = [
  { start: '80%', way: '放置', share: '95.3%', medFinal: '4.24倍', medDraw: '−48.1%', worstDraw: '−56.5%' },
  { start: '80%', way: '年1回戻す', share: '—', medFinal: '3.92倍', medDraw: '−45.2%', worstDraw: '−49.0%' },
  { start: '60%', way: '放置', share: '88.3%', medFinal: '3.43倍', medDraw: '−37.8%', worstDraw: '−53.4%' },
  { start: '60%', way: '年1回戻す', share: '—', medFinal: '2.95倍', medDraw: '−34.6%', worstDraw: '−38.5%' },
  { start: '50%', way: '放置', share: '83.5%', medFinal: '3.02倍', medDraw: '−32.2%', worstDraw: '−51.3%' },
  { start: '50%', way: '年1回戻す', share: '—', medFinal: '2.52倍', medDraw: '−29.2%', worstDraw: '−32.8%' },
]

const USD_ROWS: Row[] = [
  { start: '80%', way: '放置', share: '96.9%', medFinal: '6.46倍', medDraw: '−40.8%', worstDraw: '−47.5%' },
  { start: '80%', way: '年1回戻す', share: '—', medFinal: '5.44倍', medDraw: '−34.5%', worstDraw: '−40.6%' },
  { start: '60%', way: '放置', share: '92.2%', medFinal: '5.10倍', medDraw: '−34.4%', worstDraw: '−45.2%' },
  { start: '60%', way: '年1回戻す', share: '—', medFinal: '3.73倍', medDraw: '−26.9%', worstDraw: '−31.6%' },
  { start: '50%', way: '放置', share: '88.7%', medFinal: '4.42倍', medDraw: '−29.9%', worstDraw: '−43.5%' },
  { start: '50%', way: '年1回戻す', share: '—', medFinal: '3.04倍', medDraw: '−22.8%', worstDraw: '−26.8%' },
]

const FAQ = [
  {
    q: 'リバランスしないとどうなる？',
    a: '株6割で始めて放置すると、株の割合は10年後に79.4%、20年後に88.3%になりました（真ん中の値、S&P500・円建て・配当込み、1971〜2026年）。いちばん深い下落も、戻した場合より深くなりました。',
  },
  {
    q: 'リバランスをすると、お金は増えた？',
    a: '増えなかったことが多いです。20年後の倍率は、95.4%の始め方で放置のほうが上でした。下落は、99.1%の始め方で年1回戻したほうが浅く済みました。',
  },
  {
    q: '年1回と半年に1回、どちらが下落が浅かった？',
    a: 'ほとんど同じでした。いちばん深い下落の真ん中の値は、年1回−34.6%、半年に1回−35.7%（株6割・20年・円建て）。',
  },
  {
    q: '10年前に株6割で始めて放っておいたら、今は何割？',
    a: '89.8%です（2016年11月〜2026年11月、円建て・配当込み、株以外は利息0の現金）。',
  },
]

const RISK_HREF = '/risk?utm_source=data&utm_medium=page&utm_content=rebalance'

function CtaButton({ label }: { label: string }) {
  return (
    <div className="text-center py-6">
      <Link
        to={RISK_HREF}
        onClick={() => track('data_to_risk', { page: 'rebalance' })}
        className="inline-block bg-blue-600 hover:bg-blue-700 text-white text-base md:text-lg font-bold px-8 py-4 rounded-lg transition-colors"
      >
        {label}
      </Link>
    </div>
  )
}

const th = 'border border-gray-300 px-3 py-2'
const td = 'border border-gray-300 px-3 py-2'

function NowTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm md:text-base border-collapse">
        <caption className="sr-only">株6割で始めて2026年11月まで一度も戻さなかった人の、今の株の割合（円建て）</caption>
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className={th}>始めた月</th>
            <th className={th}>今の株の割合（一度も戻していない）</th>
            <th className={th}>倍率（放置）</th>
            <th className={th}>倍率（年1回戻す）</th>
          </tr>
        </thead>
        <tbody>
          {NOW_ROWS.map((r) => (
            <tr key={r.start}>
              <td className={td}>{r.start}</td>
              <td className={`${td} font-bold`}>{r.share}</td>
              <td className={td}>{r.hold}</td>
              <td className={td}>{r.yearly}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function LehmanTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm md:text-base border-collapse">
        <caption className="sr-only">1987年6月に1,000万円で始めた人の、リーマンの前後（円建て）</caption>
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className={th}></th>
            <th className={th}>一度も戻さなかった人</th>
            <th className={th}>年に1回6割に戻した人</th>
          </tr>
        </thead>
        <tbody>
          {LEHMAN_ROWS.map((r) => (
            <tr key={r.item}>
              <td className={td}>{r.item}</td>
              <td className={`${td} font-bold`}>{r.hold}</td>
              <td className={td}>{r.yearly}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function DataTable({ rows, caption }: { rows: Row[]; caption: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm md:text-base border-collapse">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className={th}>始めの株の割合</th>
            <th className={th}>やり方</th>
            <th className={th}>20年後の株の割合</th>
            <th className={th}>20年後の倍率（真ん中）</th>
            <th className={th}>いちばん深い下落（真ん中）</th>
            <th className={th}>いちばん深い下落（最悪）</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={`${r.start}${r.way}`}>
              <td className={td}>{r.start}</td>
              <td className={`${td} whitespace-nowrap`}>{r.way}</td>
              <td className={`${td} font-bold`}>{r.share}</td>
              <td className={td}>{r.medFinal}</td>
              <td className={td}>{r.medDraw}</td>
              <td className={`${td} font-bold`}>{r.worstDraw}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function RebalanceShinaiPage() {
  const [tab, setTab] = useState<'jpy' | 'usd'>('jpy')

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
          { name: 'リバランスしないとどうなる？' },
        ])}
      />
      <Layout>
        <article className="bg-white pt-12 md:pt-20 pb-12 md:pb-20">
          <div className="max-w-3xl mx-auto px-4 md:px-6 text-gray-700 leading-relaxed space-y-6 md:space-y-8">
            <header className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 leading-tight">
                株6割のつもりが、20年で9割近くになっていた
              </h1>
              <p className="text-sm text-gray-500">更新日：{UPDATED}</p>
            </header>

            <section className="space-y-4">
              <p>
                自分では「株は6割」のつもり。でも、それは始めた日の数字ではありませんか。1971年からの
                S&amp;P500（配当込み・円建て）と現金で、株6割で始めて一度も戻さなかった場合を、始める月をずらして全部計算しました。
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong>10年放っておくと、株は79%に</strong>（551通りの真ん中の値）。20年で88%、30年で95%
                </li>
                <li>
                  <strong>1987年6月に1,000万円で始めて一度も戻さなかった人は、リーマンの直前に株が9割</strong>
                  。約4,390万円が約2,060万円になりました（−53.1%）。年に1回6割に戻した人は、約3,460万円が約2,160万円（−37.5%）
                </li>
                <li>
                  <strong>ただし、増えた額は放っておいた人のほうが多かった</strong>
                  。20年後の倍率は、95.4%の始め方で放置が上でした
                </li>
              </ul>
              <p>
                リバランスは、増やすための作業ではありませんでした。暴落の日に、自分で決めた割合のままでいるための作業でした。
              </p>
              <CtaButton label="あなたは安定・バランス・成長のどれか。5分で診断する（無料・登録なし）→" />
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                10年前に株6割で始めた人は、今、株が約9割
              </h2>
              <p>
                割合のずれは、続けてきた人にだけ起きることです。過去の真ん中の値では、10年で79%でした。2016年11月からの10年は株が大きく伸びたので、89.8%まで動いています。
              </p>
              <NowTable />
              <p className="text-sm text-gray-600">
                円建て・配当込み、2026年11月まで。割合が大きく動いた人ほど、資産も増えていました。
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                リーマンの直前に、割合はどうなっていたか（1,000万円で始めた場合）
              </h2>
              <p>1987年6月に、株600万円・現金400万円で始めた人です（円建て・配当込み）。</p>
              <LehmanTable />
              <p>
                20年で930万円ほどついていた差が、21か月で逆転しました。そのあと持ち続けられた人は、放っておいたほうが大きく増えています。分かれ目は、約4,390万円が約2,060万円になる画面を見て、売らずにいられたかどうかです。
              </p>
              <CtaButton label="安定・バランス・成長、自分はどれかを5分で確かめる（無料・登録なし）→" />
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                株は半分だけ、と決めた人にも起きていた
              </h2>
              <p>
                株を半分にして始め、一度も戻さなかった人の、20年の間のいちばん深い下落は、最悪の始め方で−51.3%でした。8割で始めて年に1回戻した人の最悪（−49.0%）より、深い下落です（円建て・配当込み、431通り）。
              </p>
              <p>
                今は現金が多く、株が2割、3割という人でも、過去には同じことが起きていました。20年放置したあとの株の割合は、2割で始めて56%、3割で始めて68%（真ん中の値）。慎重に始めた人の割合も、決めた日のままではありませんでした。
              </p>
              <p>
                先に「何%の下落までなら売らずにいられるか」が分かっていれば、始める割合にも、あとで戻す割合にも、自分の基準ができます。
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                始めの割合ごとの、放置と戻した場合（20年）
              </h2>
              <div role="tablist" className="flex gap-2">
                <button
                  role="tab"
                  aria-selected={tab === 'jpy'}
                  onClick={() => setTab('jpy')}
                  className={`px-4 py-2 rounded-md text-sm font-bold ${tab === 'jpy' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  円建て
                </button>
                <button
                  role="tab"
                  aria-selected={tab === 'usd'}
                  onClick={() => setTab('usd')}
                  className={`px-4 py-2 rounded-md text-sm font-bold ${tab === 'usd' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  ドル建て
                </button>
              </div>
              {tab === 'jpy' ? (
                <DataTable rows={JPY_ROWS} caption="始めの株の割合ごとの、放置と年1回戻した場合（円建て・20年）" />
              ) : (
                <DataTable rows={USD_ROWS} caption="始めの株の割合ごとの、放置と年1回戻した場合（ドル建て・20年）" />
              )}
              <p className="text-sm text-gray-600">
                S&amp;P500・配当込み・月平均、株以外は利息0の現金。始めの月 1971年1月〜2006年11月の431通り。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                年1回と半年に1回では、ほとんど変わらなかった
              </h2>
              <p>
                株6割で始めた20年では、いちばん深い下落の真ん中の値が年1回−34.6%、半年に1回−35.7%。20年後の倍率はどちらも2.95倍でした（円建て）。差がついたのは、回数ではなく、戻したか一度も戻さなかったかです。
              </p>
              <p>
                株の割合ごとの過去最悪の下落は
                <Link to="/data/kabu-wariai-saiaku-geraku" className="text-blue-600 underline">
                  株の割合ごとの過去最悪の下落
                </Link>
                、底でやめた人と続けた人の差は
                <Link to="/data/bouraku-yameta-tsuzuketa" className="text-blue-600 underline">
                  暴落で積立をやめた人と続けた人
                </Link>
                、入れ方の違いは
                <Link to="/data/ikkatsu-tsumitate-dotchi" className="text-blue-600 underline">
                  一括と積立、どっちが勝った？
                </Link>
                にまとめました。
              </p>
              <CtaButton label="安定・バランス・成長、自分はどれかを5分で確かめる（無料・登録なし）→" />
            </section>

            <section className="bg-blue-50 border-l-4 border-blue-500 py-5 px-6">
              <h2 className="font-bold text-blue-900 mb-2">要点</h2>
              <ul className="list-disc pl-5 space-y-1 text-blue-900">
                <li>株6割で始めて放置した人の株の割合（真ん中の値）：10年後79.4%、20年後88.3%、30年後95.0%</li>
                <li>20年の間のいちばん深い下落（最悪の始め方）：放置−53.4%、年1回戻す−38.5%、半年に1回戻す−39.2%</li>
                <li>20年後の倍率（真ん中の値）：放置3.43倍、年1回2.95倍、半年に1回2.95倍</li>
                <li>S&amp;P500・円建て・配当込み・月平均、株以外は利息0の現金、1971年1月〜2026年11月</li>
              </ul>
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
                S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。株以外は利息0の現金とした。利息があれば、放置したときの株の割合はこれより低くなる。税・手数料は含まない（課税の口座で売って戻すと税がかかる）。月平均なので、日々の値で見るより下落が浅く出る。
                <Link to="/data/kabu-wariai-saiaku-geraku" className="text-blue-600 underline">
                  株の割合ごとの過去最悪の下落
                </Link>
                のページは毎月戻した場合なので、数字が少し違う。期間は1971年1月〜2026年11月。過去の結果であり、将来の成績を約束するものではありません。特定の割合や商品を勧めるものではありません。
              </p>
              <p className="text-sm text-gray-600">更新日：{UPDATED}</p>
            </section>
          </div>
        </article>
      </Layout>
    </>
  )
}
