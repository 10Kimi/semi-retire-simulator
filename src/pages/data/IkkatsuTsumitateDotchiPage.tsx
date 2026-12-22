import { useState } from 'react'
import { Link } from 'react-router-dom'
import { track } from '@vercel/analytics'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'

/**
 * データのページ7本目（FI_project #213）。
 * 数字は集客/調査/2026-12-20_一括と積立どっちが勝った_計算.md の計算済みの値。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/ikkatsu-tsumitate-dotchi'
const PUBLISHED = '2026-12-20'
const UPDATED = '2026-12-20'
const TITLE =
  '一括と積立、どっちが勝った？ S&P500を1971年から551通りで計算：一括の勝ちは64%、でも4割は途中で2割以上目減りした（円建て・配当込み）'
const DESCRIPTION =
  '1,000万円を一括で入れた人と12・24・60か月に分けた人を、1971年から551通りの始め方で10年後まで比べた。一括が勝ったのは64.4%。途中で2割以上目減りした割合は、一括39.9%、12か月に分けても38.5%。円建て・ドル建て。'

type LehmanRow = { way: string; bottom: string; back: string; after10: string }

const LEHMAN_ROWS: LehmanRow[] = [
  { way: '一括（2007年6月）', bottom: '約416万円（−58.4%）', back: '2013年5月', after10: '約1,800万円（1.80倍）' },
  { way: '12か月に分ける', bottom: '約481万円（−51.9%）', back: '2013年3月', after10: '約2,080万円（2.08倍）' },
  { way: '24か月に分ける', bottom: '約646万円（−35.4%）', back: '2012年3月', after10: '約2,740万円（2.74倍）' },
  { way: '60か月に分ける', bottom: '約859万円（−14.1%）', back: '2010年4月', after10: '約2,950万円（2.95倍）' },
]

type Row = {
  way: string
  win: string
  medFinal: string
  minFinal: string
  medDraw: string
  worstDraw: string
  over20: string
}

const JPY_ROWS: Row[] = [
  { way: '一括', win: '—', medFinal: '2.56倍', minFinal: '0.57倍', medDraw: '−13.8%', worstDraw: '−58.4%', over20: '39.9%' },
  { way: '12か月に分ける', win: '64.4%', medFinal: '2.47倍', minFinal: '0.58倍', medDraw: '−11.0%', worstDraw: '−55.5%', over20: '38.5%' },
  { way: '24か月に分ける', win: '66.4%', medFinal: '2.39倍', minFinal: '0.57倍', medDraw: '−11.1%', worstDraw: '−52.1%', over20: '35.4%' },
  { way: '60か月に分ける', win: '73.5%', medFinal: '2.16倍', minFinal: '0.64倍', medDraw: '−7.2%', worstDraw: '−43.7%', over20: '26.9%' },
]

const USD_ROWS: Row[] = [
  { way: '一括', win: '—', medFinal: '3.36倍', minFinal: '0.70倍', medDraw: '−4.4%', worstDraw: '−49.0%', over20: '26.5%' },
  { way: '12か月に分ける', win: '76.2%', medFinal: '3.20倍', minFinal: '0.66倍', medDraw: '−3.4%', worstDraw: '−46.5%', over20: '24.7%' },
  { way: '24か月に分ける', win: '82.4%', medFinal: '3.03倍', minFinal: '0.64倍', medDraw: '−2.6%', worstDraw: '−44.2%', over20: '23.0%' },
  { way: '60か月に分ける', win: '83.7%', medFinal: '2.57倍', minFinal: '0.76倍', medDraw: '−1.3%', worstDraw: '−36.0%', over20: '22.3%' },
]

const FAQ = [
  {
    q: '一括と積立、どっちが勝った？',
    a: '1971〜2016年に始めた551通りで、10年後に一括が12か月に分けた人に勝ったのは64.4%（S&P500・円建て・配当込み）。ドル建てでは76.2%でした。',
  },
  {
    q: '分けて入れれば、暴落で減らずに済んだ？',
    a: 'ほとんど変わりませんでした。途中で元本から2割以上目減りしたのは、一括で39.9%、12か月に分けて38.5%（円建て・10年）。',
  },
  {
    q: '何か月に分ければ目減りが浅くなった？',
    a: '60か月（5年）に分けると、2割以上の目減りは26.9%まで減りました。その代わり、一括に負けた始め方が73.5%ありました。',
  },
  {
    q: '目減りがいちばん深かったのは？',
    a: '円建てでは2007年6月に一括で入れた人。2009年3月に−58.4%、元本に戻ったのは2013年5月、10年後は1.80倍でした。',
  },
]

const RISK_HREF = '/risk?utm_source=data&utm_medium=page&utm_content=ikkatsu'

function CtaButton({ label }: { label: string }) {
  return (
    <div className="text-center py-6">
      <Link
        to={RISK_HREF}
        onClick={() => track('data_to_risk', { page: 'ikkatsu' })}
        className="inline-block bg-blue-600 hover:bg-blue-700 text-white text-base md:text-lg font-bold px-8 py-4 rounded-lg transition-colors"
      >
        {label}
      </Link>
    </div>
  )
}

const th = 'border border-gray-300 px-3 py-2'
const td = 'border border-gray-300 px-3 py-2'

function LehmanTable() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm md:text-base border-collapse">
        <caption className="sr-only">リーマンの前（2007年6月）に1,000万円を入れた人（円建て）</caption>
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className={th}>入れ方</th>
            <th className={th}>いちばん減ったとき（2009年3月）</th>
            <th className={th}>元本に戻った月</th>
            <th className={th}>10年後（2017年6月）</th>
          </tr>
        </thead>
        <tbody>
          {LEHMAN_ROWS.map((r) => (
            <tr key={r.way}>
              <td className={td}>{r.way}</td>
              <td className={`${td} font-bold`}>{r.bottom}</td>
              <td className={td}>{r.back}</td>
              <td className={td}>{r.after10}</td>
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
            <th className={th}>入れ方</th>
            <th className={th}>一括が勝った割合</th>
            <th className={th}>10年後の倍率（中央値）</th>
            <th className={th}>10年後の倍率（最小）</th>
            <th className={th}>目減り（中央値）</th>
            <th className={th}>目減り（最悪）</th>
            <th className={th}>2割以上目減りした割合</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.way}>
              <td className={td}>{r.way}</td>
              <td className={`${td} font-bold`}>{r.win}</td>
              <td className={td}>{r.medFinal}</td>
              <td className={td}>{r.minFinal}</td>
              <td className={td}>{r.medDraw}</td>
              <td className={td}>{r.worstDraw}</td>
              <td className={`${td} font-bold`}>{r.over20}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function IkkatsuTsumitateDotchiPage() {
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
          { name: '一括と積立、どっちが勝った？' },
        ])}
      />
      <Layout>
        <article className="bg-white pt-12 md:pt-20 pb-12 md:pb-20">
          <div className="max-w-3xl mx-auto px-4 md:px-6 text-gray-700 leading-relaxed space-y-6 md:space-y-8">
            <header className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 leading-tight">
                1971年から、12か月に分けても、途中で2割以上目減りした人は40%から39%にしか減らなかった
              </h1>
              <p className="text-sm text-gray-500">更新日：{UPDATED}</p>
            </header>

            <section className="space-y-4">
              <p>
                ボーナス、満期の定期、退職金の1,000万円。12か月に分けて入れれば安全だと思っていませんか。1971年からの
                S&amp;P500（配当込み・円建て）で、1,000万円を入れた551通りの始め方を10年後まで追うと、途中で2割以上目減りした人は、一括の
                <strong> 39.9% </strong>に対して、12か月に分けても<strong> 38.5% </strong>でした。
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong>分けても、目減りする怖さはほとんど変わらなかった</strong>
                  （2割以上の目減り：一括39.9%、12か月38.5%）
                </li>
                <li>
                  <strong>勝ち負けは、一括が64.4%で勝った</strong>（12か月に分けた人に対して、10年後）
                </li>
                <li>
                  60か月（5年）に分けると、2割以上の目減りは26.9%まで減りました。その代わり、一括に負けた始め方が73.5%ありました
                </li>
              </ul>
              <p>
                分けるかどうかで、下がる怖さはあまり変わらなかった。だから先に知っておきたいのは、どこまで下がっても売らずにいられるかです。
              </p>
              <CtaButton label="あなたは安定・バランス・成長のどれか。5分で診断する（無料・登録なし）→" />
            </section>

            <section className="bg-blue-50 border-l-4 border-blue-500 py-5 px-6">
              <h2 className="font-bold text-blue-900 mb-2">要点</h2>
              <ul className="list-disc pl-5 space-y-1 text-blue-900">
                <li>一括が勝った割合（10年後）：12か月に分けた人に64.4%、24か月に66.4%、60か月に73.5%（円建て）</li>
                <li>途中で元本から2割以上目減りした割合：一括39.9%／12か月38.5%／24か月35.4%／60か月26.9%</li>
                <li>S&amp;P500・円建て・配当込み・月平均、始めの月は1971年1月〜2016年11月の551通り。入れる前のお金は利息0の現金</li>
              </ul>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                リーマンの前に入れた人（1,000万円、円建て）
              </h2>
              <LehmanTable />
              <p className="text-sm text-gray-600">
                円建てで目減りがいちばん深かった始めの月の例。こういう月は、分けた人が勝ちました。ただし551通り全体では、一括のほうが多く勝っています。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                416万円の画面を、毎日見て持ち続けられますか
              </h2>
              <p>このサイトの運営者の体験です。</p>
              <p>
                過去に、まとまったお金を一気に入れ、毎日大きく減っていく画面を見て、長期投資と決めていたのに、売ってしまいました。知識は、あったつもりでした。でもその場では、知識より気持ちのほうが強かった。
              </p>
              <p>
                一括か分けるかより先に知っておきたいのは、自分が何%まで下がっても売らずにいられるかです。預金のままでいるかどうかも、この幅で決まります。
              </p>
              <CtaButton label="安定・バランス・成長、自分はどれかを5分で確かめる（無料・登録なし）→" />
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                入れ方ごとの、勝ち負けと目減り（10年後）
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
                <DataTable rows={JPY_ROWS} caption="入れ方ごとの勝ち負けと目減り（円建て・10年後）" />
              ) : (
                <DataTable rows={USD_ROWS} caption="入れ方ごとの勝ち負けと目減り（ドル建て・10年後）" />
              )}
              <p className="text-sm text-gray-600">
                S&amp;P500・配当込み・月平均。始めの月 1971年1月〜2016年11月の551通り。目減り＝10年の間で、残高（入れた分＋まだ入れていない現金）が1,000万円をいちばん下回ったときの割合。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">20年持った人では</h2>
              <p>
                20年後で見ても、一括が勝った割合は12か月に64.3%、60か月に71.2%（円建て、431通り）。20年後の倍率は、いちばん悪い始め方でも一括で2.55倍でした。ただし途中で2割以上目減りした割合は、一括で47.3%、12か月に分けても46.2%。長く持つほど、一度は大きな下落に出会っています。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">今は預金が多い人へ</h2>
              <p>
                預金のままなら、目減りはしません。ただ、この計算で10年後の倍率がいちばん低かった60か月に分ける入れ方でも、中央値は2.16倍でした（円建て・配当込み、過去の結果）。一括でも分けても、途中で下がる時期はあります。先に、何%までなら売らずにいられるかを知っておけば、入れ方は後から決められます。
              </p>
              <p>
                暴落から元に戻るまでの年数は
                <Link to="/data/bouraku-kaifuku-nannen" className="text-blue-600 underline">
                  暴落から元に戻るまで何年
                </Link>
                、株の割合ごとの下落は
                <Link to="/data/kabu-wariai-saiaku-geraku" className="text-blue-600 underline">
                  株の割合ごとの過去最悪の下落
                </Link>
                、底でやめた人と続けた人の差は
                <Link to="/data/bouraku-yameta-tsuzuketa" className="text-blue-600 underline">
                  暴落で積立をやめた人と続けた人
                </Link>
                にまとめました。入れたあと、株の割合を一度も戻さなかった人の結果は
                <Link to="/data/rebalance-shinai" className="text-blue-600 underline">
                  リバランスしないとどうなる？
                </Link>
                にあります。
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
                S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。分ける入れ方は毎月同じ額を入れ、入れる前のお金は利息0の現金とした。税・手数料は含まない。月平均なので、日々の値で見るより下落が浅く出る。期間は1971年1月〜2026年11月。過去の結果であり、将来の成績を約束するものではありません。特定の入れ方や商品を勧めるものではありません。
              </p>
              <p className="text-sm text-gray-600">更新日：{UPDATED}</p>
            </section>
          </div>
        </article>
      </Layout>
    </>
  )
}
