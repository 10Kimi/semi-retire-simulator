import { Link } from 'react-router-dom'
import { track } from '@vercel/analytics'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import DrawdownChart, { type DrawdownLabel } from '../../components/data/DrawdownChart'
import RecoveryList, { type RecoveryItem } from '../../components/data/RecoveryList'
import AfterRecovery, { type AfterRecoveryItem } from '../../components/data/AfterRecovery'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'
import { DRAWDOWN_JPY, DRAWDOWN_START_YEAR } from './drawdownBouraku'

/**
 * データのページ3本目（FI_project #205、作り直し #225）。
 * 数字は集客/調査/2026-12-22_暴落の谷と戻ったあと_計算.md（検算一致）。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/bouraku-kaifuku-nannen'
const PUBLISHED = '2026-12-17'
const UPDATED = '2026-12-22'
const TITLE =
  '暴落から元に戻るまで何年？ S&P500 の15%以上の下落12回を全部並べた（1971〜2026年・円建て）'
const DESCRIPTION =
  '円建ての S&P500（配当込み）は1971年以降、15%以上の下落が12回。12回とも元の高さに戻り、中央値1.8年、最長6.6年（ドットコム後）。1,000万円がいくらまで減って何年で戻ったかを、動くグラフと棒で並べた。'

/** 図に名前を付ける谷（月の番号は 1971年1月＝0） */
const LABELS: DrawdownLabel[] = [
  { index: 44, name: 'オイル', dx: 4 },
  { index: 203, name: '1987年' },
  { index: 385, name: 'ドットコム', dx: -22 },
  { index: 458, name: 'リーマン', emphasis: true },
  { index: 590, name: 'コロナ' },
]

const RECOVERY: RecoveryItem[] = [
  { year: '1971年', trough: '844万円', years: 1.7 },
  { year: '1973年', name: 'オイルショック', trough: '605万円', years: 3.9 },
  { year: '1976年', trough: '646万円', years: 3.2 },
  { year: '1985年', name: 'プラザ合意の円高', trough: '822万円', years: 1.8 },
  { year: '1987年', name: 'ブラックマンデー', trough: '644万円', years: 1.8 },
  { year: '1990年', name: '湾岸危機', trough: '727万円', years: 1.2 },
  { year: '1993年', name: '円高', trough: '832万円', years: 2.6 },
  { year: '1998年', name: 'ロシア危機', trough: '771万円', years: 0.8 },
  { year: '1999年', name: 'ドットコム', trough: '637万円', years: 6.6, highlight: true },
  { year: '2007年', name: 'リーマン・ショック', trough: '416万円', years: 5.9, highlight: true },
  { year: '2020年', name: 'コロナ', trough: '793万円', years: 0.5 },
  { year: '2025年', name: '関税ショック', trough: '830万円', years: 0.6 },
]

const AFTER: AfterRecoveryItem[] = [
  {
    title: 'ドットコムの直前から',
    drop: '1,000万円 → 637万円',
    back: '6.6年で戻る',
    now: '今 約1億1,554万円',
  },
  {
    title: 'リーマンの直前から',
    drop: '1,000万円 → 416万円',
    back: '5.9年で戻る',
    now: '今 約9,054万円',
  },
  {
    title: 'コロナの直前から',
    drop: '1,000万円 → 793万円',
    back: '0.5年で戻る',
    now: '今 約3,590万円',
  },
]

const TIMELINE: { when: string; text: string; tone?: 'red' | 'blue' }[] = [
  { when: '2008年12月', text: '入れた57万円が、34万円', tone: 'red' },
  { when: '2010年4月', text: '入れた105万円が、109万円。いったん元本に戻るが、また下回る' },
  { when: '2012年2月', text: 'ここからは、ずっと元本を上回る（始めてから4.7年）' },
  { when: '2026年11月', text: '入れた702万円が、約4,985万円', tone: 'blue' },
]

const FAQ = [
  {
    q: '暴落から回復まで平均何年？',
    a: '1971年以降の S&P500（円建て・配当込み）の15%以上の下落12回では、中央値1.8年、最長6.6年です。',
  },
  {
    q: 'いちばん長かった暴落は？',
    a: 'ドットコムのあと（1999年7月〜2006年2月、6.6年）です。いちばん深かったのはリーマン・ショック（−58.4%）でした。',
  },
  {
    q: 'ドル建てだとどう違う？',
    a: '15%以上の下落は6回で、最長6.2年です。株の下落に円高が重なると、円で見た下落は深くなります。',
  },
]

const RISK_HREF = '/risk?utm_source=data&utm_medium=page&utm_content=kaifuku'
const RISK_LABEL = 'あなたは安定・バランス・成長のどれか。5分で診断する（無料・登録なし）→'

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

const h2 = 'text-2xl md:text-3xl font-bold text-gray-800'
const link = 'text-blue-600 underline'

export default function BourakuKaifukuNannenPage() {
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
              <p className="text-lg text-gray-600">
                暴落から元に戻るまで何年？ S&amp;P500 の15%以上の下落12回（1971〜2026年・円建て）
              </p>
              <p className="text-sm text-gray-500">更新日：{UPDATED}</p>
            </header>

            <section className="space-y-4">
              <p>
                1971年からの約56年で、15%以上の下落は<strong>12回</strong>ありました。
                <strong>12回とも元の高さに戻り</strong>、半分は1.8年以内。いちばん長かったのは、ドットコムの
                <strong>6.6年</strong>です。
              </p>
              <p>
                リーマンの直前に1,000万円を持っていた人は、<strong>416万円</strong>
                まで減り、戻るまで5.9年かかりました。それでも持ち続けた人は、2026年11月に
                <strong>約9,054万円</strong>になっています。
              </p>
              <DrawdownChart
                series={DRAWDOWN_JPY}
                startYear={DRAWDOWN_START_YEAR}
                labels={LABELS}
                yearTicks={[1980, 1990, 2000, 2010, 2020]}
                ariaLabel="1971年から2026年までの、最高値からの下げのグラフ"
                svgLabel="谷が12回あり、いちばん深いのはリーマン・ショックの58.4%"
              />
              <p className="sr-only">
                図の読み方：1971年から2026年11月までに、最高値から15%以上下がった谷は12回あります。いちばん深いのはリーマン・ショックの−58.4%です。
              </p>
              <RiskButton label={RISK_LABEL} />
            </section>

            <section className="space-y-4">
              <h2 className={h2}>1,000万円は、いくらまで減って、何年で戻ったか</h2>
              <p>
                暴落の直前に1,000万円を持っていた場合です。青い棒は、元の1,000万円に戻るまでの年数です。
              </p>
              <RecoveryList items={RECOVERY} />
              <p className="text-sm text-gray-600">
                年は、下がり始める直前の最高値の年。「戻るまで」は、その最高値の月から同じ高さに戻った月まで。
              </p>
            </section>

            <section className="space-y-4">
              <h2 className={h2}>伸びたのは、戻ったあとだった</h2>
              <p>
                戻るまでの数年は、我慢の時間です。でも、本当の差がついたのは、そのあとでした。
                <strong>416万円で売った人に、9,054万円は来ません。</strong>
              </p>
              <AfterRecovery items={AFTER} />
              <p>
                暴落を乗り越えること自体が、目的ではありません。
                <strong>
                  複利がいちばん効く「後半」まで居続けるために、戻るまでの数年を越える必要がある
                </strong>
                のです。毎月の積立で途中でやめた人との差は、
                <Link to="/data/bouraku-yameta-tsuzuketa" className={link}>
                  暴落で積立をやめた人と続けた人
                </Link>
                にまとめました。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className={h2}>4か月のうち約3か月は、高値より下にいる</h2>
              <p>
                671か月のうち、最高値を更新した月は183か月（27.3%）だけ。残りの72.7%は、残高が「いちばん多かったとき」より減って見える月でした。
              </p>
              <p>
                残高を開いて「減っている」と感じるのは、失敗したからではありません。長く持つ人の、ふつうの景色です。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className={h2}>今から始めて、直後に暴落したら？</h2>
              <p>
                いちばん運の悪い月に始めた人の、その後です。リーマン直前の最高値、2007年6月から毎月3万円を積み立てたとします。
              </p>
              <div className="not-prose">
                {TIMELINE.map((t) => (
                  <p
                    key={t.when}
                    className="m-0 grid grid-cols-[7.2em_minmax(0,1fr)] gap-[10px] border-t border-slate-200 py-2.5 leading-normal"
                  >
                    <span className="text-[15px] text-slate-500">{t.when}</span>
                    <b
                      className={
                        t.tone === 'red' ? 'text-red-700' : t.tone === 'blue' ? 'text-blue-600' : ''
                      }
                    >
                      {t.text}
                    </b>
                  </p>
                ))}
              </div>
              <p>
                まとめて買った人は5.9年かかりました。積立は安くなった時期にも買い続けるので、それより早く戻りましたが、それでも5年近くは我慢の時間でした。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className={h2}>「アメリカ株だから戻ったのでは？」</h2>
              <p>
                そのとおりです。日本株（日経平均）は、1989年末の高値を超えるまで約34年かかりました（2024年2月。配当を含まない株価）。これまで戻ってきたことは、次も戻る約束ではありません。
              </p>
              <p>
                だから、1つの国に頼らずに分けて持つことと、戻るまで売らずにいられる配分を決めることを、セットで考えます。株の割合を下げると谷がどれだけ浅くなるかは、
                <Link to="/data/kabu-wariai-saiaku-geraku" className={link}>
                  株の割合ごとの過去最悪の下落
                </Link>
                で見られます。
              </p>
              <RiskButton label={RISK_LABEL} />
            </section>

            <section className="space-y-4">
              <h2 className={h2}>よくある質問</h2>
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
                S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。月平均なので、日々の終値で見るより下落が浅く、回数も少なく出る。税・手数料は含まない。2026年10・11月の配当は直前の値で延長。円安と米国株の好調で、最近の金額は大きく出ている。過去の結果であり、将来の成績を約束するものではありません。
              </p>
            </section>

            <p>
              関連：
              <Link to="/data/hoyuu-nensuu-genponware" className={link}>
                何年持てば元本割れしなかったか
              </Link>
              ／
              <Link to="/data/saikou-no-tsuki-nogasu" className={link}>
                上がった月を逃すとどうなるか
              </Link>
            </p>
          </div>
        </article>
      </Layout>
    </>
  )
}
