import { useState } from 'react'
import { Link } from 'react-router-dom'
import { track } from '@vercel/analytics'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'

/**
 * データのページ3本目（FI_project #205）。
 * 数字は集客/調査/2026-12-17_暴落から戻るまで何年_計算.md の計算済みの値。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/bouraku-kaifuku-nannen'
const PUBLISHED = '2026-12-17'
const UPDATED = '2026-12-17'
const TITLE =
  '暴落から元に戻るまで何年？ S&P500 の15%以上の下落12回を全部並べた（1971〜2026年・円建て）'
const DESCRIPTION =
  '円建ての S&P500（配当込み）は1971年以降、15%以上の下落が12回。元の高さに戻るまでの年数は中央値1.8年、最長6.6年（ドットコム後）。12回とも戻った。ドル建て6回、高値の月から積み立てた人の戻りも並べた。'

type Row = {
  peak: string
  trough: string
  drop: string
  years: string
}

const JPY_ROWS: Row[] = [
  { peak: '1971年4月', trough: '1971年11月', drop: '−15.6%', years: '1.7年' },
  { peak: '1973年1月（オイルショック）', trough: '1974年9月', drop: '−39.5%', years: '3.9年' },
  { peak: '1976年12月', trough: '1978年11月', drop: '−35.4%', years: '3.2年' },
  { peak: '1985年6月（プラザ合意の円高）', trough: '1986年9月', drop: '−17.8%', years: '1.8年' },
  { peak: '1987年8月（ブラックマンデー）', trough: '1987年12月', drop: '−35.6%', years: '1.8年' },
  { peak: '1990年6月（湾岸危機）', trough: '1990年10月', drop: '−27.3%', years: '1.2年' },
  { peak: '1993年1月（円高）', trough: '1995年4月', drop: '−16.8%', years: '2.6年' },
  { peak: '1998年7月（ロシア危機）', trough: '1998年10月', drop: '−22.9%', years: '0.8年' },
  { peak: '1999年7月（ドットコム）', trough: '2003年2月', drop: '−36.3%', years: '6.6年' },
  { peak: '2007年6月（リーマン・ショック）', trough: '2009年3月', drop: '−58.4%', years: '5.9年' },
  { peak: '2020年2月（コロナ）', trough: '2020年3月', drop: '−20.7%', years: '0.5年' },
  { peak: '2025年1月（関税ショック）', trough: '2025年4月', drop: '−17.0%', years: '0.6年' },
]

const USD_ROWS: Row[] = [
  { peak: '1973年1月（オイルショック）', trough: '1974年12月', drop: '−39.2%', years: '3.5年' },
  { peak: '1987年8月（ブラックマンデー）', trough: '1987年12月', drop: '−26.0%', years: '1.8年' },
  { peak: '2000年8月', trough: '2003年2月', drop: '−41.6%', years: '6.2年' },
  { peak: '2007年10月', trough: '2009年3月', drop: '−49.0%', years: '4.8年' },
  { peak: '2020年2月（コロナ）', trough: '2020年3月', drop: '−18.9%', years: '0.5年' },
  { peak: '2021年12月', trough: '2022年10月', drop: '−19.3%', years: '2.0年' },
]

const DCA_ROWS = [
  { name: 'リーマン（円建て）', start: '2007年6月', lump: '5.9年', dca: '2.9年' },
  { name: 'ドットコム（円建て）', start: '1999年7月', lump: '6.6年', dca: '5.7年' },
]

const FAQ = [
  {
    q: '暴落から回復まで平均何年？',
    a: '1971年以降の S&P500（円建て・配当込み）の15%以上の下落12回では、中央値1.8年、最長6.6年です。',
  },
  {
    q: 'いちばん長かった暴落は？',
    a: '円建てではドットコム・バブルのあと（1999年7月〜2006年2月、6.6年）です。下落が一番深かったのはリーマン・ショック（−58.4%）でした。',
  },
  {
    q: '円建てとドル建てで回数が違うのはなぜ？',
    a: '株の下落に円高が重なると、円で見た下落が深くなるためです（ドル建ては6回）。',
  },
]

const RISK_HREF = '/risk?utm_source=data&utm_medium=page&utm_content=kaifuku'

function RiskButton({ label }: { label: string }) {
  return (
    <div className="text-center py-6">
      <Link
        to={RISK_HREF}
        onClick={() => track('data_to_risk', { page: 'kaifuku' })}
        className="inline-block bg-blue-600 hover:bg-blue-700 text-white text-base md:text-lg font-bold px-8 py-4 rounded-lg transition-colors"
      >
        {label}
      </Link>
    </div>
  )
}

const cell = 'border border-gray-300 px-3 py-2'

function DropTable({ rows, caption }: { rows: Row[]; caption: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm md:text-base border-collapse">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className={cell}>始まり（最高値の月）</th>
            <th className={cell}>底</th>
            <th className={cell}>下落</th>
            <th className={cell}>戻るまで</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.peak}>
              <td className={cell}>{r.peak}</td>
              <td className={cell}>{r.trough}</td>
              <td className={cell}>{r.drop}</td>
              <td className={`${cell} font-bold`}>{r.years}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function BourakuKaifukuNannenPage() {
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
          { name: '暴落から元に戻るまで何年' },
        ])}
      />
      <Layout>
        <article className="bg-white pt-12 md:pt-20 pb-12 md:pb-20">
          <div className="max-w-3xl mx-auto px-4 md:px-6 text-gray-700 leading-relaxed space-y-6 md:space-y-8">
            <header className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 leading-tight">
                最長6.6年。そのあいだ、あなたは売らずにいられますか
              </h1>
              <p className="text-sm text-gray-500">更新日：{UPDATED}</p>
            </header>

            <section className="space-y-4">
              <p>
                円建てで見た S&amp;P500（配当込み）は、1971年からの55年で、15%以上の下落が
                <strong> 12回 </strong>
                ありました。ほぼ4〜5年に1回です。
              </p>
              <p>
                元の高さに戻るまでにかかった年数は、半分が<strong> 1.8年以内 </strong>
                、いちばん長かったのはドットコム・バブルのあとの<strong> 6.6年 </strong>
                です。そして12回とも、元の高さに戻っています。
              </p>
              <p>
                下がっている最中は、それが半年で終わるのか、6年続くのかは分かりません。大事なのは、6年続いても売らずにいられる配分で持っているかどうかです。
              </p>
              <RiskButton label="あなたは安定・バランス・成長のどれか。5分で診断する（無料・登録なし）→" />
            </section>

            <section className="bg-blue-50 border-l-4 border-blue-500 py-5 px-6">
              <h2 className="font-bold text-blue-900 mb-2">要点</h2>
              <ul className="list-disc pl-5 space-y-1 text-blue-900">
                <li>
                  15%以上の下落：円建て12回、ドル建て6回。この記事の表は、日本から投資する人の見え方に近い円建てを主にしている
                </li>
                <li>戻るまでの年数の中央値：円建て1.8年</li>
                <li>いちばん深かったのはリーマン・ショック（円建て −58.4%、戻るまで5.9年）</li>
                <li>
                  これから始める人へ：リーマンの高値の月に積み立てを始めた人でも、入れたお金を取り戻すまで2.9年だった（下の「これから始めて、すぐ暴落が来たら」）
                </li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                15%以上の下落 12回
              </h2>
              <div role="tablist" className="flex gap-2">
                <button
                  role="tab"
                  aria-selected={tab === 'jpy'}
                  onClick={() => setTab('jpy')}
                  className={`px-4 py-2 rounded-md text-sm font-bold ${tab === 'jpy' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  円建て（12回）
                </button>
                <button
                  role="tab"
                  aria-selected={tab === 'usd'}
                  onClick={() => setTab('usd')}
                  className={`px-4 py-2 rounded-md text-sm font-bold ${tab === 'usd' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  ドル建て（6回）
                </button>
              </div>
              {tab === 'jpy' ? (
                <DropTable rows={JPY_ROWS} caption="15%以上の下落と戻るまでの年数（円建て）" />
              ) : (
                <DropTable rows={USD_ROWS} caption="15%以上の下落と戻るまでの年数（ドル建て）" />
              )}
              <p className="text-sm text-gray-600">
                「戻るまで」は最高値の月から、その高さに戻った月まで。ドル建ての中央値は2.75年、最長6.2年。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                これから始めて、すぐ暴落が来たら
              </h2>
              <p>
                いちばん運の悪い始め方は、高値の月に始めてすぐ暴落が来ることです。リーマンの高値（2007年6月、円建て）から毎月積み立てた人は、一時は入れたお金の0.60倍まで減りました。それでも、入れたお金を取り戻したのは始めてから
                <strong>2.9年</strong>
                後（2010年4月）。一括で入れた人が戻るのにかかった5.9年の、半分ほどです。
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm md:text-base border-collapse">
                  <caption className="sr-only">高値の月に始めた人が元本に戻るまで</caption>
                  <thead>
                    <tr className="bg-gray-100 text-left">
                      <th className={cell}>暴落</th>
                      <th className={cell}>高値の月に始めた人</th>
                      <th className={cell}>一括で戻るまで</th>
                      <th className={cell}>毎月積み立てて元本に戻るまで</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DCA_ROWS.map((r) => (
                      <tr key={r.name}>
                        <td className={cell}>{r.name}</td>
                        <td className={cell}>{r.start}</td>
                        <td className={cell}>{r.lump}</td>
                        <td className={`${cell} font-bold`}>{r.dca}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                戻るまでのあいだ、残高はずっと高値より下にある
              </h2>
              <p>
                6年のあいだ、残高を開くたびに高値より下にあります。そこで売りたくなるのは自然なことです。ただ、売ると戻りを受け取れません。2000年1月から積み立てて、リーマンの底でやめた人と続けた人の差は、
                <Link to="/data/bouraku-yameta-tsuzuketa" className="text-blue-600 underline">
                  暴落で積立をやめた人と続けた人
                </Link>
                にまとめました。どれだけ長く持てば負けなかったかは、
                <Link to="/data/hoyuu-nensuu-genponware" className="text-blue-600 underline">
                  何年持てば元本割れしなかったか
                </Link>
                にあります。売って待っているあいだに上がる月を逃すとどうなるかは、
                <Link to="/data/saikou-no-tsuki-nogasu" className="text-blue-600 underline">
                  上がった月を逃すとどうなるか
                </Link>
                で計算しました。円高が重なったときの円建ての下落は、
                <Link to="/data/endaka-beikokukabu" className="text-blue-600 underline">
                  円高で米国株はどれだけ減ったか
                </Link>
                にあります。株の割合を下げたときの下落の深さと戻るまでの年数は、
                <Link to="/data/kabu-wariai-saiaku-geraku" className="text-blue-600 underline">
                  株の割合ごとの過去最悪の下落
                </Link>
                にあります。まとまったお金を一括で入れた人と分けて入れた人の勝ち負けは
                <Link to="/data/ikkatsu-tsumitate-dotchi" className="text-blue-600 underline">
                  一括と積立、どっちが勝った？
                </Link>
                で計算しました。割合を一度も戻さなかった人の下落は
                <Link to="/data/rebalance-shinai" className="text-blue-600 underline">
                  リバランスしないとどうなる？
                </Link>
                にあります。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                「アメリカ株だから戻ったのでは？」
              </h2>
              <p>
                そのとおりです。日本株（日経平均）は、1989年末の高値を超えるまで約34年かかりました（2024年2月。配当を含まない株価）。これまで戻ってきたことは、次も戻ることの約束ではありません。だからこのプログラムでは、1つの国に頼らずに分けて持つことと、戻るまで売らずにいられる配分を自分で決めることを、セットで考えます。自分に合うのが安定・バランス・成長のどれかは、診断で確かめられます。
              </p>
              <RiskButton label="安定・バランス・成長、自分はどれかを5分で確かめる（無料・登録なし）→" />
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
                S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。月平均なので、日々の終値で見るより下落が浅く、回数も少なく出る。税・手数料は含まない。2026年11月までのデータ。過去の結果であり、将来の成績を約束するものではありません。
              </p>
              <p className="text-sm text-gray-600">更新日：{UPDATED}</p>
            </section>
          </div>
        </article>
      </Layout>
    </>
  )
}
