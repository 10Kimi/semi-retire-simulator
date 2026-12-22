import { useState } from 'react'
import { Link } from 'react-router-dom'
import { track } from '@vercel/analytics'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'

/**
 * データのページ6本目（FI_project #211）。
 * 数字は集客/調査/2026-12-19_株の割合ごとの最悪の下落_計算.md の計算済みの値（検査役が別に計算し直して全項目一致）。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/kabu-wariai-saiaku-geraku'
const PUBLISHED = '2026-12-19'
const UPDATED = '2026-12-19'
const TITLE =
  '株が何割なら、リーマンで何%下がった？ 株100%は−58%、半分なら−34%、2割なら−15%（S&P500・円建て・配当込み・1971〜2026年）'
const DESCRIPTION =
  'S&P500（配当込み）と現金を使い、株の割合ごとに1971〜2026年のいちばん深い下落を円建てで計算。リーマンでは株100%が−58.4%、半分が−34.2%、2割が−15.1%。ただし前の高さに戻るまでは、どの割合でも5.8〜5.9年だった。'

type Row = {
  ratio: string
  worst: string
  recover: string
  n15: string
  n20: string
  total: string
}

const JPY: Row[] = [
  { ratio: '100%', worst: '−58.4%', recover: '5.9年', n15: '12回', n20: '8回', total: '157倍' },
  { ratio: '80%', worst: '−49.8%', recover: '5.9年', n15: '8回', n20: '6回', total: '64倍' },
  { ratio: '60%', worst: '−39.8%', recover: '5.9年', n15: '6回', n20: '5回', total: '25倍' },
  { ratio: '50%', worst: '−34.2%', recover: '5.8年', n15: '5回', n20: '2回', total: '15倍' },
  { ratio: '40%', worst: '−28.3%', recover: '5.8年', n15: '5回', n20: '1回', total: '8.9倍' },
  { ratio: '20%', worst: '−15.1%', recover: '5.8年', n15: '1回', n20: '0回', total: '3.1倍' },
]

const USD: Row[] = [
  { ratio: '100%', worst: '−49.0%', recover: '4.8年', n15: '6回', n20: '4回', total: '354倍' },
  { ratio: '80%', worst: '−41.3%', recover: '4.4年', n15: '6回', n20: '4回', total: '118倍' },
  { ratio: '60%', worst: '−32.6%', recover: '4.4年', n15: '4回', n20: '3回', total: '38倍' },
  { ratio: '50%', worst: '−27.8%', recover: '4.3年', n15: '3回', n20: '3回', total: '21倍' },
  { ratio: '40%', worst: '−22.8%', recover: '4.3年', n15: '3回', n20: '1回', total: '12倍' },
  { ratio: '20%', worst: '−12.0%', recover: '4.3年', n15: '0回', n20: '0回', total: '3.5倍' },
]

const CRASH: { ratio: string; lehman: string; dotcom: string; corona: string }[] = [
  { ratio: '100%', lehman: '−58.4%', dotcom: '−36.3%', corona: '−20.7%' },
  { ratio: '80%', lehman: '−49.8%', dotcom: '−29.7%', corona: '−16.5%' },
  { ratio: '60%', lehman: '−39.8%', dotcom: '−22.7%', corona: '−12.4%' },
  { ratio: '50%', lehman: '−34.2%', dotcom: '−19.1%', corona: '−10.3%' },
  { ratio: '40%', lehman: '−28.3%', dotcom: '−15.4%', corona: '−8.3%' },
  { ratio: '20%', lehman: '−15.1%', dotcom: '−7.8%', corona: '−4.1%' },
]

const FAQ = [
  {
    q: '株の割合ごとに、リーマンで何%下がった？',
    a: '円建ての S&P500（配当込み）と現金で、株100%は−58.4%、80%は−49.8%、60%は−39.8%、50%は−34.2%、40%は−28.3%、20%は−15.1%だった。',
  },
  {
    q: '株を減らせば、戻るのも早かった？',
    a: 'ほとんど変わらなかった。リーマンの前の高さに戻るまで、どの割合でも5.8〜5.9年だった（円建て）。',
  },
  {
    q: '株と現金が半分ずつなら、暴落は何回あった？',
    a: '1971〜2026年で15%以上の下落は5回、20%以上は2回だった（株100%はそれぞれ12回・8回）。',
  },
  {
    q: '債券は入れていないの？',
    a: '入れていない。長い期間を同じ条件でそろえられる債券のデータが無いため、株以外は利息0の現金として計算した。',
  },
]

const RISK_HREF = '/risk?utm_source=data&utm_medium=page&utm_content=wariai'

function CtaButton({ label }: { label: string }) {
  return (
    <div className="text-center py-6">
      <Link
        to={RISK_HREF}
        onClick={() => track('data_to_risk', { page: 'wariai' })}
        className="inline-block bg-blue-600 hover:bg-blue-700 text-white text-base md:text-lg font-bold px-8 py-4 rounded-lg transition-colors"
      >
        {label}
      </Link>
    </div>
  )
}

const cell = 'border border-gray-300 px-3 py-2'

export default function KabuWariaiSaiakuGerakuPage() {
  const [currency, setCurrency] = useState<'jpy' | 'usd'>('jpy')
  const rows = currency === 'jpy' ? JPY : USD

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
          { name: '株の割合ごとの過去最悪の下落' },
        ])}
      />
      <Layout>
        <article className="bg-white pt-12 md:pt-20 pb-12 md:pb-20">
          <div className="max-w-3xl mx-auto px-4 md:px-6 text-gray-700 leading-relaxed space-y-6 md:space-y-8">
            <header className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 leading-tight">
                株を2割に減らしても、待つ時間は100%の人と同じ5.8年だった
              </h1>
              <p className="text-sm text-gray-500">更新日：{UPDATED}</p>
            </header>

            <section className="space-y-4">
              <p>
                1971年からの約56年で、いちばん深い下落はどの割合でもリーマン・ショックでした。円建ての S&amp;P500（配当込み）と現金で、株の割合ごとに見るとこうです。
              </p>
              <ul className="list-disc pl-5 space-y-2">
                <li>
                  <strong>株100%</strong>：2007年6月に1,000万円だった資産が、2009年3月の底で約416万円に（<strong>−58.4%</strong>）。それでも約56年で157倍
                </li>
                <li>
                  <strong>株半分</strong>：約658万円に（<strong>−34.2%</strong>）。約56年で15倍
                </li>
                <li>
                  <strong>株2割</strong>：約849万円に（<strong>−15.1%</strong>）。15%以上の下落は約56年で1回だけ。それでも3.1倍
                </li>
              </ul>
              <p>
                この約56年では、下落の深さは株の割合でほぼ決まっていました。ところが、リーマンの前の高さに戻るまでの年数は、株2割の人も100%の人も同じ<strong>5.8〜5.9年</strong>でした。割合が低い人ほど下がる幅は小さかった。でも、待つ時間は短くならなかったのです。
              </p>
              <p>だから先に知っておきたいのは、「何%までなら下がっても売らずにいられるか」です。</p>
            </section>

            <CtaButton label="あなたは安定・バランス・成長のどれか。5分で診断する（無料・登録なし）→" />

            <section className="bg-blue-50 border-l-4 border-blue-500 py-5 px-6">
              <h2 className="font-bold text-blue-900 mb-2">要点</h2>
              <ul className="list-disc pl-5 space-y-1 text-blue-900">
                <li>リーマン（円建て）：株100% −58.4%／80% −49.8%／60% −39.8%／50% −34.2%／40% −28.3%／20% −15.1%</li>
                <li>15%以上の下落は、株100%で12回、半分で5回、2割で1回</li>
                <li>株以外は現金（利息0）、毎月元の割合に戻した場合。S&amp;P500・配当込み・月平均、1971年1月〜2026年11月</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">今は株が少ない人へ</h2>
              <p>
                現金だけなら、値下がりはしません。ただ、この計算では株2割の人でも約56年で3.1倍、半分の人で15倍になりました（円建て・配当込み、株以外は利息0の現金として）。そのあいだ、株2割の人が15%以上の下落を経験したのは1回です。
              </p>
              <p>少しでも株を持てば、下がる時期はあります。それに何%まで耐えられるかが分かれば、自分に合う割合の見当がつきます。</p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">株の割合ごとの、過去最悪の下落</h2>
              <div role="tablist" className="flex gap-2">
                <button
                  type="button"
                  role="tab"
                  aria-selected={currency === 'jpy'}
                  onClick={() => setCurrency('jpy')}
                  className={`px-4 py-2 rounded border text-sm font-bold ${currency === 'jpy' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}
                >
                  円建て
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={currency === 'usd'}
                  onClick={() => setCurrency('usd')}
                  className={`px-4 py-2 rounded border text-sm font-bold ${currency === 'usd' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}
                >
                  ドル建て
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm md:text-base border-collapse">
                  <caption className="sr-only">株の割合ごとの、いちばん深い下落と戻るまでの年数（{currency === 'jpy' ? '円建て' : 'ドル建て'}）</caption>
                  <thead>
                    <tr className="bg-gray-100 text-left">
                      <th className={cell}>株の割合</th>
                      <th className={cell}>いちばん深い下落（リーマン）</th>
                      <th className={cell}>戻るまで</th>
                      <th className={cell}>15%以上の下落</th>
                      <th className={cell}>20%以上の下落</th>
                      <th className={cell}>約56年で</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.ratio}>
                        <td className={`${cell} font-bold`}>{r.ratio}</td>
                        <td className={`${cell} font-bold`}>{r.worst}</td>
                        <td className={cell}>{r.recover}</td>
                        <td className={cell}>{r.n15}</td>
                        <td className={cell}>{r.n20}</td>
                        <td className={cell}>{r.total}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-sm text-gray-600">
                S&amp;P500・{currency === 'jpy' ? '円建て' : 'ドル建て'}・配当込み・月平均、1971年1月〜2026年11月。株以外は現金（利息0）。毎月元の割合に戻した場合。
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">ほかの暴落では</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm md:text-base border-collapse">
                  <caption className="sr-only">株の割合ごとの、暴落ごとの下落（円建て）</caption>
                  <thead>
                    <tr className="bg-gray-100 text-left">
                      <th className={cell}>株の割合</th>
                      <th className={cell}>リーマン（2007〜2009年）</th>
                      <th className={cell}>ドットコム（1999〜2003年）</th>
                      <th className={cell}>コロナ（2020年）</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CRASH.map((r) => (
                      <tr key={r.ratio}>
                        <td className={`${cell} font-bold`}>{r.ratio}</td>
                        <td className={cell}>{r.lehman}</td>
                        <td className={cell}>{r.dotcom}</td>
                        <td className={cell}>{r.corona}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-sm text-gray-600">円建て。その期間に始まった下落のうち、いちばん深いもの。</p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">残高を何度も開いてしまうのは、ふつうの反応</h2>
              <p>
                株100%で1,000万円が416万円になる画面を見たら、誰でも手が止まります。それは弱さではなく、割合が自分に合っていたかどうかの問題です。割合を下げるほど、約56年で増えた倍率も小さかった（円建て・配当込み、株100%で157倍、半分で15倍。現金に利息を入れていないので、割合が低いほうは実際より低く出ている）。この約56年では、伸びと下落の深さは一緒に動いていました。
              </p>
              <p>
                暴落から元に戻るまでの年数は
                <Link to="/data/bouraku-kaifuku-nannen" className="text-blue-600 underline">
                  暴落から元に戻るまで何年
                </Link>
                、底で売った人と続けた人の差は
                <Link to="/data/bouraku-yameta-tsuzuketa" className="text-blue-600 underline">
                  暴落で積立をやめた人と続けた人
                </Link>
                、円高のときの見え方は
                <Link to="/data/endaka-beikokukabu" className="text-blue-600 underline">
                  円高で米国株はどれだけ減ったか
                </Link>
                にまとめました。一括で入れるか分けて入れるかの勝ち負けは
                <Link to="/data/ikkatsu-tsumitate-dotchi" className="text-blue-600 underline">
                  一括と積立、どっちが勝った？
                </Link>
                で計算しています。決めた割合を一度も戻さなかった場合は
                <Link to="/data/rebalance-shinai" className="text-blue-600 underline">
                  リバランスしないとどうなる？
                </Link>
                にまとめました。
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
                S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。株以外は現金（利息0）とし、毎月の終わりに元の割合に戻した。債券・預金の利息、税・手数料は含まない。月平均なので、日々の値で見るより下落が浅く出る。期間は1971年1月〜2026年11月。過去の結果であり、将来の成績を約束するものではありません。
              </p>
              <p className="text-sm text-gray-600">更新日：{UPDATED}</p>
            </section>
          </div>
        </article>
      </Layout>
    </>
  )
}
