import { Link } from 'react-router-dom'
import { track } from '@vercel/analytics'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'

/**
 * データのページ5本目（FI_project #210）。
 * 数字は集客/調査/2026-12-19_円高でどれだけ変わったか_計算.md の計算済みの値（検査役が別に計算し直して全項目一致）。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/endaka-beikokukabu'
const PUBLISHED = '2026-12-19'
const UPDATED = '2026-12-19'
const TITLE =
  '円高で米国株はどれだけ減った？ 1年なら為替だけで年−47〜+37ポイント。15年持つと、円建てでも元本割れは491回中0回だった（S&P500・配当込み・1971〜2026年）'
const DESCRIPTION =
  'S&P500（配当込み）は1971年から、ドル建てで354倍、円建てで157倍。為替が効いたのは短く持った人と暴落の月で、15年・20年・30年持った場合は円建てでも元本割れが0回だった。1ドル250円→84円になった15年も円建てで2.9倍。'

type HoldRow = {
  years: string
  count: string
  worse: string
  median: string
  worst: string
  lossJpy: string
  lossUsd: string
}

const HOLD: HoldRow[] = [
  { years: '1年', count: '659', worse: '54%', median: '−1.2', worst: '−47.3', lossJpy: '29.7%', lossUsd: '20.3%' },
  { years: '5年', count: '611', worse: '60%', median: '−1.6', worst: '−14.6', lossJpy: '19.0%', lossUsd: '9.5%' },
  { years: '10年', count: '551', worse: '67%', median: '−1.5', worst: '−11.9', lossJpy: '8.2%', lossUsd: '4.2%' },
  { years: '15年', count: '491', worse: '81%', median: '−1.5', worst: '−8.1', lossJpy: '0%', lossUsd: '0%' },
  { years: '20年', count: '431', worse: '80%', median: '−2.4', worst: '−6.9', lossJpy: '0%', lossUsd: '0%' },
  { years: '30年', count: '311', worse: '83%', median: '−2.9', worst: '−4.5', lossJpy: '0%', lossUsd: '0%' },
]

const WORST15: { label: string; start: string; end: string; result: string }[] = [
  { label: 'ドル円', start: '250円', end: '84円', result: '円が約3倍に' },
  { label: 'S&P500（ドル建て）', start: '—', end: '—', result: '8.66倍（年15.5%）' },
  { label: 'S&P500（円建て）', start: '—', end: '—', result: '2.90倍（年7.3%）' },
]

const CRASH: { month: string; usd: string; fx: string; jpy: string }[] = [
  { month: '2008年10月（リーマン）', usd: '−20.2%', fx: '−6.2%（円高）', jpy: '−25.1%' },
  { month: '2020年3月（コロナ）', usd: '−18.9%', fx: '−2.1%（円高）', jpy: '−20.7%' },
  { month: '1987年11月（ブラックマンデー後）', usd: '−12.3%', fx: '−5.5%（円高）', jpy: '−17.1%' },
]

const FAQ = [
  {
    q: '円高になると米国株はどれだけ減る？',
    a: '1971〜2026年では円が2.25倍に上がり、S&P500（配当込み）はドル建て354倍に対し円建て157倍だった。',
  },
  {
    q: '長く持てば為替の影響は小さくなる？',
    a: '1年だと為替だけで年 −47〜+37ポイントの差がついた。15年では差の真ん中が年1.5ポイントで、円建てでも元本割れは491回中0回だった。',
  },
  {
    q: 'いちばん為替が効いた時期は？',
    a: '1980〜1995年の15年（1ドル250円→84円）。ドル建て8.66倍に対し円建て2.90倍だった。',
  },
  {
    q: '暴落と円高は同時に来る？',
    a: 'ドル建てで大きく下がった上位10か月のうち7か月は円高で、円建ての下落のほうが深かった（2008年10月はドル建て −20.2%、円建て −25.1%）。',
  },
]

const RISK_HREF = '/risk?utm_source=data&utm_medium=page&utm_content=endaka'

function CtaButton({ label }: { label: string }) {
  return (
    <div className="text-center py-6">
      <Link
        to={RISK_HREF}
        onClick={() => track('data_to_risk', { page: 'endaka' })}
        className="inline-block bg-blue-600 hover:bg-blue-700 text-white text-base md:text-lg font-bold px-8 py-4 rounded-lg transition-colors"
      >
        {label}
      </Link>
    </div>
  )
}

const cell = 'border border-gray-300 px-3 py-2'

export default function EndakaBeikokukabuPage() {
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
          { name: '円高で米国株はどれだけ減ったか' },
        ])}
      />
      <Layout>
        <article className="bg-white pt-12 md:pt-20 pb-12 md:pb-20">
          <div className="max-w-3xl mx-auto px-4 md:px-6 text-gray-700 leading-relaxed space-y-6 md:space-y-8">
            <header className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 leading-tight">
                為替が効くのは、短く持つ人と、暴落の月
              </h1>
              <p className="text-sm text-gray-500">更新日：{UPDATED}</p>
            </header>

            <section className="space-y-4">
              <p>
                リーマン・ショックの2008年10月、S&amp;P500 はドル建てで<strong> −20.2% </strong>でした。日本から円で見ると<strong> −25.1% </strong>
                。同じ月に円高が重なったからです。
              </p>
              <p>
                1971年から2026年までの約56年で、円は<strong> 2.25倍 </strong>に上がりました（1ドル358円→159円）。S&amp;P500（配当込み）はドル建てで354倍、円建てでは157倍。半分以下です。
              </p>
              <p>
                それでも、<strong>15年・20年・30年持った場合は、どれも円建てでも元本割れが0回</strong>
                でした（15年は毎月始めた<strong> 491通り </strong>）。1ドル250円のときに始めて、15年後に84円まで円高になった人（1980〜1995年、為替がいちばん効いた15年）でも、円建てで<strong> 2.9倍 </strong>、年7.3%です。
              </p>
              <p>為替が本当に効くのは、短く持つ人と、暴落の月です。</p>
            </section>

            <CtaButton label="あなたは安定・バランス・成長のどれか。5分で診断する（無料・登録なし）→" />

            <section className="bg-blue-50 border-l-4 border-blue-500 py-5 px-6">
              <h2 className="font-bold text-blue-900 mb-2">要点</h2>
              <ul className="list-disc pl-5 space-y-1 text-blue-900">
                <li>1年だけ持つと、為替だけで年 −47〜+37ポイントの差がついた。円建てで元本割れした1年は30%</li>
                <li>15年持つと、為替で年率は真ん中で1.5ポイント下がったが、円建てでも元本割れは0回</li>
                <li>為替がいちばん効いた15年（1980〜1995年、250円→84円）でも、円建てで2.9倍</li>
                <li>ドル建てで大きく下がった上位10か月のうち7か月は円高で、円建ての下落のほうが深かった</li>
                <li>1971年1月〜2026年11月、配当込み・月平均</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">保有年数ごとに、為替でどれだけ変わったか</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm md:text-base border-collapse">
                  <caption className="sr-only">保有年数ごとの、円建てとドル建ての差</caption>
                  <thead>
                    <tr className="bg-gray-100 text-left">
                      <th className={cell}>持った年数</th>
                      <th className={cell}>比べた期間の数</th>
                      <th className={cell}>円建てがドル建てより悪かった割合</th>
                      <th className={cell}>為替の差（年率、真ん中）</th>
                      <th className={cell}>いちばん悪かった差</th>
                      <th className={cell}>円建てで元本割れ</th>
                      <th className={cell}>ドル建てで元本割れ</th>
                    </tr>
                  </thead>
                  <tbody>
                    {HOLD.map((r) => (
                      <tr key={r.years}>
                        <td className={`${cell} font-bold`}>{r.years}</td>
                        <td className={cell}>{r.count}</td>
                        <td className={cell}>{r.worse}</td>
                        <td className={cell}>{r.median}</td>
                        <td className={cell}>{r.worst}</td>
                        <td className={`${cell} font-bold`}>{r.lossJpy}</td>
                        <td className={cell}>{r.lossUsd}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-sm text-gray-600">
                為替の差＝円建ての年率−ドル建ての年率（％ポイント）。毎月始めた場合をすべて数えた。S&amp;P500・配当込み・月平均、1971年1月〜2026年11月。
              </p>
              <p>
                長く持つほど、為替の差の真ん中は年1.5〜2.9ポイント（15〜30年）と少し広がります。それでも株そのものの伸びがそれを上回り、15年以上では円建てでも元本割れはありませんでした。短く持つほど、為替の振れが結果を左右します。
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">1ドル250円で始めて、84円になった15年</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm md:text-base border-collapse">
                  <caption className="sr-only">1980年4月から1995年4月までの15年</caption>
                  <thead>
                    <tr className="bg-gray-100 text-left">
                      <th className={cell}>1980年4月→1995年4月</th>
                      <th className={cell}>始め</th>
                      <th className={cell}>終わり</th>
                      <th className={cell}>15年で</th>
                    </tr>
                  </thead>
                  <tbody>
                    {WORST15.map((r) => (
                      <tr key={r.label}>
                        <td className={cell}>{r.label}</td>
                        <td className={cell}>{r.start}</td>
                        <td className={cell}>{r.end}</td>
                        <td className={`${cell} font-bold`}>{r.result}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>
                ドルで見た8.66倍に対して、円で見ると2.90倍。3分の1の倍率でした。それでも、円で見て減ってはいませんでした。今の1ドル159円から始めて、この先円高になったらと心配する人にとって、過去でいちばん為替が効いた15年がこの数字です。
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">暴落の月は、円高が重なりやすかった</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-sm md:text-base border-collapse">
                  <caption className="sr-only">暴落の月のドル建てと円建て</caption>
                  <thead>
                    <tr className="bg-gray-100 text-left">
                      <th className={cell}>月</th>
                      <th className={cell}>ドル建て</th>
                      <th className={cell}>ドル円</th>
                      <th className={cell}>円建て</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CRASH.map((r) => (
                      <tr key={r.month}>
                        <td className={cell}>{r.month}</td>
                        <td className={cell}>{r.usd}</td>
                        <td className={cell}>{r.fx}</td>
                        <td className={`${cell} font-bold`}>{r.jpy}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-sm text-gray-600">
                月平均の価格どうしの変化、配当込み。1971〜2026年にドル建てで大きく下がった上位10か月のうち7か月は円高で、その7か月とも円建ての下落のほうが深かった。
              </p>
              <p>
                だから、下がったときに耐えられるかは、ドル建てではなく<strong>円建ての下落</strong>で考える必要があります。
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">「これからは円安だから関係ない？」</h2>
              <p>
                1971年は1ドル360円の固定が終わる年で、1971〜2026年の約56年を通して見ると、円は2.25倍に上がった時期でした（1995年4月の84円から2026年11月の159円までで見れば円安）。この期間に円が上がっていなければ、円建ての数字はもっと良かったはずです。この先どちらに動くかは前もって分かりません。過去の数字で分かるのは、為替が効いたのは短く持ったときと暴落の月、ということです。
              </p>
              <p>
                暴落から元の高さに戻るまでの年数（円建て）は
                <Link to="/data/bouraku-kaifuku-nannen" className="text-blue-600 underline">
                  暴落から元に戻るまで何年
                </Link>
                、保有年数と元本割れは
                <Link to="/data/hoyuu-nensuu-genponware" className="text-blue-600 underline">
                  何年持てば元本割れしなかったか
                </Link>
                、暴落の最中に売って待った人は
                <Link to="/data/saikou-no-tsuki-nogasu" className="text-blue-600 underline">
                  上がった月を逃すとどうなるか
                </Link>
                にまとめました。株の割合ごとの下落は
                <Link to="/data/kabu-wariai-saiaku-geraku" className="text-blue-600 underline">
                  株の割合ごとの過去最悪の下落
                </Link>
                にあります。まとまったお金を一括で入れた人と分けて入れた人の勝ち負けは
                <Link to="/data/ikkatsu-tsumitate-dotchi" className="text-blue-600 underline">
                  一括と積立、どっちが勝った？
                </Link>
                で計算しました。
              </p>
              <CtaButton label="まだ少ししか持っていない人も。安定・バランス・成長、自分はどれかを5分で確かめる（無料・登録なし）→" />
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
                S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。税・手数料、両替の手数料は含まない。期間は1971年1月〜2026年11月。過去の結果であり、将来の成績や為替の動きを約束するものではありません。
              </p>
              <p className="text-sm text-gray-600">更新日：{UPDATED}</p>
            </section>
          </div>
        </article>
      </Layout>
    </>
  )
}
