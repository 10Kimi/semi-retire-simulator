import { useState } from 'react'
import { Link } from 'react-router-dom'
import { track } from '@vercel/analytics'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'

/**
 * データのページ2本目（FI_project #203）。
 * 数字は集客/調査/2026-12-17_何年持てば元本割れしなかったか_計算.md の計算済みの値。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/hoyuu-nensuu-genponware'
const PUBLISHED = '2026-12-17'
const UPDATED = '2026-12-17'
const TITLE =
  '何年持てば元本割れしなかった？ S&P500 を1971年から全部の月で計算（一括・積立、円建て・ドル建て）'
const DESCRIPTION =
  '1971年以降、S&P500 を一括で15年持った人は、どの月に始めても元本割れしていない。ただし毎月積み立てた人は、15年でも円建てで5.5%の始め方が元本割れ（最悪0.83倍）。1〜20年の保有年数ごとに、円建て・ドル建てで計算した。'

type Row = {
  years: string
  count: string
  lumpLoss: string
  lumpWorst: string
  lumpBest: string
  dcaLoss: string
  dcaWorst: string
}

const JPY_ROWS: Row[] = [
  { years: '1年', count: '659', lumpLoss: '29.7%', lumpWorst: '−50.7%（2007-12）', lumpBest: '67.0%', dcaLoss: '29.7%', dcaWorst: '0.67倍（2007-12）' },
  { years: '3年', count: '635', lumpLoss: '24.4%', lumpWorst: '−19.6%（2006-03）', lumpBest: '54.1%', dcaLoss: '21.4%', dcaWorst: '0.56倍（2006-03）' },
  { years: '5年', count: '611', lumpLoss: '19.0%', lumpWorst: '−8.8%（2007-06）', lumpBest: '32.5%', dcaLoss: '18.7%', dcaWorst: '0.58倍（2004-03）' },
  { years: '10年', count: '551', lumpLoss: '8.2%', lumpWorst: '−5.4%（1999-03）', lumpBest: '21.1%', dcaLoss: '7.4%', dcaWorst: '0.61倍（1999-04）' },
  { years: '15年', count: '491', lumpLoss: '0.0%', lumpWorst: '+1.5%（1997-12）', lumpBest: '21.0%', dcaLoss: '5.5%', dcaWorst: '0.83倍（1994-04）' },
  { years: '20年', count: '431', lumpLoss: '0.0%', lumpWorst: '+4.8%（1991-08）', lumpBest: '15.3%', dcaLoss: '0.0%', dcaWorst: '1.15倍（1989-04）' },
]

const USD_ROWS: Row[] = [
  { years: '1年', count: '659', lumpLoss: '20.3%', lumpWorst: '−40.9%（2008-03）', lumpBest: '60.2%', dcaLoss: '22.0%', dcaWorst: '0.72倍（2007-12）' },
  { years: '3年', count: '635', lumpLoss: '13.4%', lumpWorst: '−15.1%（2000-03）', lumpBest: '32.5%', dcaLoss: '11.2%', dcaWorst: '0.63倍（2006-04）' },
  { years: '5年', count: '611', lumpLoss: '9.5%', lumpWorst: '−5.8%（2004-03）', lumpBest: '29.7%', dcaLoss: '7.4%', dcaWorst: '0.65倍（2004-04）' },
  { years: '10年', count: '551', lumpLoss: '4.2%', lumpWorst: '−3.5%（1999-03）', lumpBest: '19.3%', dcaLoss: '2.2%', dcaWorst: '0.71倍（1999-04）' },
  { years: '15年', count: '491', lumpLoss: '0.0%', lumpWorst: '+3.8%（2000-09）', lumpBest: '19.3%', dcaLoss: '0.4%', dcaWorst: '0.93倍（1994-04）' },
  { years: '20年', count: '431', lumpLoss: '0.0%', lumpWorst: '+5.1%（2000-03）', lumpBest: '17.9%', dcaLoss: '0.0%', dcaWorst: '1.40倍（1989-04）' },
]

const FAQ = [
  {
    q: '何年持てば元本割れしない？',
    a: '1971年以降の S&P500 では、一括で15年持った人は全員が元本割れしていません。次も同じになるとは限りません。',
  },
  {
    q: '積立と一括、どちらが元本割れしにくい？',
    a: '15年では一括が 0%、積立は円建てで 5.5% が元本割れでした。20年ではどちらも 0% です。',
  },
  {
    q: '円建てとドル建てで違う？',
    a: '円建ての方が元本割れの割合が高く出ます（為替の動きが加わるため）。15年以上では、どちらも一括は 0% です。',
  },
]

const RISK_HREF = '/risk?utm_source=data&utm_medium=page&utm_content=hoyuu'
const FREE_HREF = '/free?utm_source=data&utm_medium=page&utm_content=hoyuu'

function CtaButton({
  to,
  event,
  label,
}: {
  to: string
  event: 'data_to_risk' | 'data_to_free'
  label: string
}) {
  return (
    <div className="text-center py-6">
      <Link
        to={to}
        onClick={() => track(event, { page: 'hoyuu' })}
        className="inline-block bg-blue-600 hover:bg-blue-700 text-white text-base md:text-lg font-bold px-8 py-4 rounded-lg transition-colors"
      >
        {label}
      </Link>
    </div>
  )
}

function DataTable({ rows, caption }: { rows: Row[]; caption: string }) {
  const th = 'border border-gray-300 px-3 py-2'
  const td = 'border border-gray-300 px-3 py-2'
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm md:text-base border-collapse">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className={th}>持った年数</th>
            <th className={th}>始めた月の数</th>
            <th className={th}>一括：元本割れした割合</th>
            <th className={th}>一括：いちばん悪かった年率（始めた月）</th>
            <th className={th}>一括：いちばん良かった年率</th>
            <th className={th}>積立：元本割れした割合</th>
            <th className={th}>積立：いちばん悪かった倍率（始めた月）</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.years}>
              <td className={td}>{r.years}</td>
              <td className={td}>{r.count}</td>
              <td className={`${td} font-bold`}>{r.lumpLoss}</td>
              <td className={td}>{r.lumpWorst}</td>
              <td className={td}>{r.lumpBest}</td>
              <td className={`${td} font-bold`}>{r.dcaLoss}</td>
              <td className={td}>{r.dcaWorst}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function HoyuuNensuuGenponwarePage() {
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
          { name: '何年持てば元本割れしなかったか' },
        ])}
      />
      <Layout>
        <article className="bg-white pt-12 md:pt-20 pb-12 md:pb-20">
          <div className="max-w-3xl mx-auto px-4 md:px-6 text-gray-700 leading-relaxed space-y-6 md:space-y-8">
            <header className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 leading-tight">
                15年持った人は、どの月に始めても負けていない
              </h1>
              <p className="text-sm text-gray-500">更新日：{UPDATED}</p>
            </header>

            <section className="space-y-4">
              <p>
                1971年以降、S&amp;P500 を一括で買って<strong> 15年 </strong>
                持った人は、どの月に始めても元本割れしていません（配当込み、円建て・ドル建てとも）。いちばん運が悪い月に始めた人でも、年率
                +1.5%（円建て）でした。
              </p>
              <p>
                ところが、<strong>毎月積み立てた人の中には、15年続けても負けた人がいます</strong>
                。1994年に始めて2009年に15年を迎えた人は、入れたお金の
                <strong> 0.83倍 </strong>
                でした。負けたのは、積立の終わりのころにリーマン・ショックが来た人です。
              </p>
              <p>
                1年だけで見ると、円建てでは10回に3回は元本割れしています。残高を何度も開いてしまうのは、あなたが弱いからではありません。短い期間で見れば、負けるのがふつうなのです。
              </p>
            </section>

            <section className="bg-blue-50 border-l-4 border-blue-500 py-5 px-6">
              <h2 className="font-bold text-blue-900 mb-2">要点</h2>
              <ul className="list-disc pl-5 space-y-1 text-blue-900">
                <li>一括で15年・20年持った人：元本割れ 0%（491通り・431通りの始め方すべて）</li>
                <li>積立は15年でも円建てで 5.5% の始め方が元本割れ。20年では 0%</li>
                <li>同じ期間を預金（利息0）で積み立てた人は、ずっと 1.00倍</li>
                <li>46歳なら15年後は61歳、51歳なら66歳。15年は、今からでも取れる人が多い長さです</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                保有年数ごとの元本割れ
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
                <DataTable rows={JPY_ROWS} caption="保有年数ごとの元本割れ（円建て）" />
              ) : (
                <DataTable rows={USD_ROWS} caption="保有年数ごとの元本割れ（ドル建て）" />
              )}
              <p className="text-sm text-gray-600">
                1971年1月〜2026年11月の毎月を始めの月にして計算（1年なら659通り、20年なら431通り）。積立は毎月同じ額を積み立てた場合の、入れたお金の合計に対する残高。
              </p>
              <CtaButton
                to={RISK_HREF}
                event="data_to_risk"
                label="あなたの残りの年数と耐えられる幅で、暴落が来たら何%下がるか。3分で診断する（無料・登録なし）→"
              />
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                15年持てなかった人に何があったか
              </h2>
              <p>
                15年のあいだに、ほぼ必ず大きな暴落が1回は来ます。持ち続けられなかった理由は、たいてい暴落の日に売ったことです。過去4回の暴落でやめた人と続けた人の差は、
                <Link to="/data/bouraku-yameta-tsuzuketa" className="text-blue-600 underline">
                  暴落で積立をやめた人と続けた人
                </Link>
                にまとめました。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">「積立なら安全」ではない</h2>
              <p>
                積立は買う時期を分けるぶん、高値で全部を買うことは避けられます。ただ、積み立てた最後のころに暴落が来ると、入れたお金がいちばん多い時期に下がります。円建てで15年の積立がいちばん悪かったのは、1994年に始めて2009年に終わった人で、0.83倍でした。同じことは『JUST
                KEEP
                BUYING』（ニック・マジューリ）も、分けて入れる方法は一括より7割ほどの期間で劣ると書いています。
              </p>
              <p>
                だから積立の人ほど、「終わりが近づいたころに暴落が来たらどうするか」を先に決めておく必要があります。使う時期が近づいたら配分をどう変えるか、暴落の日に何をするか。それを決めておくのが、続けられる設計です。
              </p>
              <CtaButton
                to={FREE_HREF}
                event="data_to_free"
                label="暴落でも売らずに済む配分と、暴落の日のルールの決め方を、無料の解説動画3本で（売り込み・電話はありません）→"
              />
            </section>

            <p>
              関連：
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
                S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。税・手数料は含まない。2026年10・11月の配当は直前の値で延長。過去の結果であり、将来の成績を約束するものではありません。
              </p>
              <p className="text-sm text-gray-600">更新日：{UPDATED}</p>
            </section>
          </div>
        </article>
      </Layout>
    </>
  )
}
