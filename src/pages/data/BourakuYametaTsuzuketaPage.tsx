import { useState } from 'react'
import { Link } from 'react-router-dom'
import { track } from '@vercel/analytics'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'

/**
 * データのページ1本目（FI_project #202）。
 * 数字は集客/調査/2026-12-16_暴落でやめた人と続けた人_計算.md の計算済みの値。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/bouraku-yameta-tsuzuketa'
const PUBLISHED = '2026-12-17'
const UPDATED = '2026-12-17'
const TITLE = '暴落で積立をやめた人と続けた人 ― リーマン・ショックで6.5倍の差（S&P500・過去4回）'
const DESCRIPTION =
  '2007年10月の高値から毎月積み立てた人は、リーマンの底で売ると0.68倍、続けると4.41倍。ドットコム・リーマン・コロナ・2022年の過去4回を、ドル建て・円建てで計算した。'

type Row = {
  name: string
  drop: string
  back: string
  quit: string
  keep: string
}

const USD_ROWS: Row[] = [
  { name: 'ドットコム（2000年）', drop: '−41.6%', back: '6.2年', quit: '0.77倍', keep: '5.85倍' },
  { name: 'リーマン（2008年）', drop: '−49.0%', back: '4.8年', quit: '0.68倍', keep: '4.41倍' },
  { name: 'コロナ（2020年）', drop: '−18.9%', back: '0.5年', quit: '0.91倍', keep: '1.68倍' },
  { name: '2022年', drop: '−19.3%', back: '2.0年', quit: '0.90倍', keep: '1.49倍' },
]

const JPY_ROWS: Row[] = [
  { name: 'ドットコム（2000年）', drop: '−36.3%', back: '6.6年', quit: '0.74倍', keep: '8.90倍' },
  { name: 'リーマン（2008年）', drop: '−58.4%', back: '5.9年', quit: '0.61倍', keep: '7.10倍' },
  { name: 'コロナ（2020年）', drop: '−20.7%', back: '0.5年', quit: '0.90倍', keep: '2.09倍' },
  { name: '2022年', drop: '−7.5%', back: '0.8年', quit: '0.95倍', keep: '1.55倍' },
]

const FAQ = [
  {
    q: '暴落はあと何年で戻る？',
    a: '過去4回では 0.5〜6.2年（ドル建て、月平均）でした。次がどうなるかは分かりません。',
  },
  {
    q: '暴落のとき積立はやめるべき？',
    a: '過去4回では、高値の月から積み立てを続けた人は全員、入れたお金より増えました。底で売ってやめた人は全員、減って終わりました。',
  },
  {
    q: '円建てだとどう違う？',
    a: '円高の時期は下落が深く（リーマン −58.4%）、円安の時期は浅く（2022年 −7.5%）見えます。',
  },
]

const RISK_HREF = '/risk?utm_source=data&utm_medium=page&utm_content=bouraku'

function RiskButton({ label }: { label: string }) {
  return (
    <div className="text-center py-6">
      <Link
        to={RISK_HREF}
        onClick={() => track('data_to_risk', { page: 'bouraku' })}
        className="inline-block bg-blue-600 hover:bg-blue-700 text-white text-base md:text-lg font-bold px-8 py-4 rounded-lg transition-colors"
      >
        {label}
      </Link>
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
            <th className="border border-gray-300 px-3 py-2">暴落</th>
            <th className="border border-gray-300 px-3 py-2">下落</th>
            <th className="border border-gray-300 px-3 py-2">戻るまで</th>
            <th className="border border-gray-300 px-3 py-2">底でやめた人</th>
            <th className="border border-gray-300 px-3 py-2">続けた人（2026年11月）</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <td className="border border-gray-300 px-3 py-2">{r.name}</td>
              <td className="border border-gray-300 px-3 py-2">{r.drop}</td>
              <td className="border border-gray-300 px-3 py-2">{r.back}</td>
              <td className="border border-gray-300 px-3 py-2">{r.quit}</td>
              <td className="border border-gray-300 px-3 py-2 font-bold">{r.keep}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function BourakuYametaTsuzuketaPage() {
  const [tab, setTab] = useState<'usd' | 'jpy'>('usd')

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
          { name: '暴落で積立をやめた人と続けた人' },
        ])}
      />
      <Layout>
        <article className="bg-white pt-12 md:pt-20 pb-12 md:pb-20">
          <div className="max-w-3xl mx-auto px-4 md:px-6 text-gray-700 leading-relaxed space-y-6 md:space-y-8">
            <header className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 leading-tight">
                長期投資の最大のリスクは、暴落時の自分
              </h1>
              <p className="text-lg text-gray-600">
                売った人が弱かったのではなく、配分が耐えられる幅を超えていた。
              </p>
              <p className="text-sm text-gray-500">更新日：{UPDATED}</p>
            </header>

            <section className="space-y-4">
              <p>
                2007年10月、S&amp;P500 が高値をつけた月から毎月同じ額を積み立て始めた人がいたとします。リーマン・ショックの底（2009年3月）で怖くなって全部売った人は、入れたお金が
                <strong> 0.68倍 </strong>
                になって終わりました。売らずに積み立てを続けた人は、2026年11月に入れたお金の
                <strong> 4.41倍 </strong>
                になっています。
              </p>
              <p>同じ人、同じ市場。違ったのは、暴落のときに何をしたかだけです。</p>
              <p>
                売った人が弱かったのではありません。持っていた配分が、その人の耐えられる幅を超えていたのです。株を6割・残りを預金で持っていた人なら、リーマンの下落は
                −49% ではなく約 −29% で済みました（ドル建て、預金の利息は0として計算）。
              </p>
            </section>

            <section className="bg-blue-50 border-l-4 border-blue-500 py-5 px-6">
              <h2 className="font-bold text-blue-900 mb-2">要点</h2>
              <ul className="list-disc pl-5 space-y-1 text-blue-900">
                <li>
                  過去4回の暴落（ドットコム・リーマン・コロナ・2022年）で、高値の月から積み立てを続けた人は、どの回も入れたお金より増えている（1.49〜5.85倍、ドル建て）
                </li>
                <li>底で売ってやめた人は、どの回も入れたお金より減って終わった（0.68〜0.91倍）</li>
                <li>円建てだとリーマンの下落は −58.4%。元に戻すには +141% の上昇が要った</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                暴落ごとの、やめた人と続けた人
              </h2>
              <div role="tablist" className="flex gap-2">
                <button
                  role="tab"
                  aria-selected={tab === 'usd'}
                  onClick={() => setTab('usd')}
                  className={`px-4 py-2 rounded-md text-sm font-bold ${tab === 'usd' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  ドル建て
                </button>
                <button
                  role="tab"
                  aria-selected={tab === 'jpy'}
                  onClick={() => setTab('jpy')}
                  className={`px-4 py-2 rounded-md text-sm font-bold ${tab === 'jpy' ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-700'}`}
                >
                  円建て
                </button>
              </div>
              {tab === 'usd' ? (
                <DataTable rows={USD_ROWS} caption="暴落ごとの、底でやめた人と続けた人（ドル建て）" />
              ) : (
                <DataTable rows={JPY_ROWS} caption="暴落ごとの、底でやめた人と続けた人（円建て）" />
              )}
              <p className="text-sm text-gray-600">
                倍率は、入れたお金の合計に対する残高。高値の月から毎月同じ額を積み立てた場合。同じ期間を預金で積み立てた人は
                1.00倍（利息0として）。
              </p>
              <RiskButton label="あなたは安定・バランス・成長のどれか。5分で診断する（無料・登録なし）→" />
              <p className="text-sm text-gray-600">
                計算の前提：S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。日々の終値で見るより下落が浅く出る（リーマンの日次の下落は約
                −57%、ドル建て）。税・手数料は含まない。2026年10・11月の配当は直前の値で延長。過去の結果であり、将来の成績を約束するものではありません。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                下がった分を戻すには、もっと上がらないといけない
              </h2>
              <p>
                −20% なら +25%、−50% なら +100%。リーマンの円建ての −58.4% は、+141%
                上がってやっと元の値に戻りました。底で売ると、この戻りを受け取れません。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">一括で持っていた人も同じ</h2>
              <p>
                高値の月にまとめて持っていた人は、リーマンの底で売ると 0.51倍。持ち続けた人は 6.83倍です。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">「アメリカ株だからでは？」</h2>
              <p>
                そのとおりで、後から見て伸びた市場だけを選ぶと都合のいい例になります。日本株（日経平均）は、1989年末の高値を超えるまで約34年かかりました（2024年2月。配当を含まない株価）。だから「何を持つか」の前に「暴落でも持ち続けられる配分か」が大事になります。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                あなたの配分だと、この暴落でどれだけ下がったか
              </h2>
              <p>
                この表は、全部を株で持っていた場合です。株と現金を混ぜた場合の下落は
                <Link to="/data/kabu-wariai-saiaku-geraku" className="text-blue-600 underline">
                  株の割合ごとの過去最悪の下落
                </Link>
                に、自分に合うのが安定・バランス・成長のどれかは、診断で確かめられます。売らずにいられるかは、耐えられる幅と配分が合っているかで決まります。
              </p>
              <RiskButton label="5分でリスク許容度を診断する（無料・登録なし）→" />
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

            <p>
              関連：
              <Link to="/data/hoyuu-nensuu-genponware" className="text-blue-600 underline">
                何年持てば元本割れしなかったか
              </Link>
              ／
              <Link to="/data/bouraku-kaifuku-nannen" className="text-blue-600 underline">
                暴落から元に戻るまで何年
              </Link>
              ／
              <Link to="/data/saikou-no-tsuki-nogasu" className="text-blue-600 underline">
                上がった月を逃すとどうなるか
              </Link>
              ／
              <Link to="/data/endaka-beikokukabu" className="text-blue-600 underline">
                円高で米国株はどれだけ減ったか
              </Link>
              ／
              <Link to="/data/kabu-wariai-saiaku-geraku" className="text-blue-600 underline">
                株の割合ごとの過去最悪の下落
              </Link>
              ／
              <Link to="/data/ikkatsu-tsumitate-dotchi" className="text-blue-600 underline">
                一括と積立、どっちが勝った？
              </Link>
            </p>

            <section className="space-y-2 border-t border-gray-200 pt-6">
              <h2 className="text-lg font-bold text-gray-800">計算の前提</h2>
              <p className="text-sm text-gray-600">
                S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。高値・底は、暴落ごとの範囲の中で配当込みの値が最も深く下がった月（円建ては円建ての値で別に探したので、月がドル建てとずれる）。「底で売った人」は売ったあと現金のまま（利息0）。税・手数料は含まない。過去の結果であり、将来の成績を約束するものではありません。
              </p>
              <p className="text-sm text-gray-600">更新日：{UPDATED}</p>
            </section>
          </div>
        </article>
      </Layout>
    </>
  )
}
