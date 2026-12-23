import { DataRiskCta } from './DataRiskCta'
import { DataNextReads } from './DataNextReads'
import { DATA_INDEX_NAME, DATA_INDEX_PATH } from './dataArticles'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { Conclusion, DataH2, DataHero, Mark } from '../../components/data/DataParts'
import { BigPair, Fold, HBars, SP, SS } from '../../components/data/SlimParts'
import DrawdownChart, { type DrawdownLabel } from '../../components/data/DrawdownChart'
import RecoveryList, { type RecoveryItem } from '../../components/data/RecoveryList'
import WriteGraph from '../../components/data/WriteGraph'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'
import { DRAWDOWN_JPY, DRAWDOWN_START_YEAR } from './drawdownBouraku'

/**
 * データのページ3本目（FI_project #205、作り直し #225 → 文を減らして図で分かる形に #232）。
 * 見本は 集客/下書き/データのページ3_見本.html（文・数字・色・図の動きは見本のとおり）。
 * 数字は集客/調査/2026-12-22_暴落の谷と戻ったあと_計算.md（検算一致）。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/bouraku-kaifuku-nannen'
const PUBLISHED = '2026-12-17'
const UPDATED = '2026-12-23'
const TITLE =
  '暴落したら、戻るまで何年？ S&P500 の15%以上の下落12回を全部並べた（1971〜2026年・円建て）'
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
          { name: DATA_INDEX_NAME, path: DATA_INDEX_PATH },
          { name: '暴落から元に戻るまで何年' },
        ])}
      />
      <Layout>
        <article className="bg-white pb-12 md:pb-20 overflow-x-clip text-slate-900 text-[17px] leading-[1.8]">
          <DataHero
            lead="暴落したら、"
            question="戻るまで何年？"
            sub="S&P500 の12回の下落を、全部調べました"
            note="S&P500・円建て・配当込み、1971〜2026年"
          />
          <div className="max-w-3xl mx-auto px-[18px] md:px-6 pt-9">
            <SP>
              金融資産を運用するのは、<b>波のあるジェットコースターに乗る</b>ことです。上がり下がりの大きさを、ここでは「揺れ」と呼びます。
            </SP>
            <SP>1971年からの、15%以上の下落を全部調べました。</SP>
            <Conclusion
              slim
              items={[
                <>
                  12回とも、<b>元の高さに戻った</b>
                </>,
                <>
                  半分は<b>1.8年以内</b>。長いときは<b>6.6年</b>
                </>,
                <>
                  大きく伸びたのは、<b>戻ったあと</b>
                </>,
                <>
                  <Mark>戻るまで、売らずに待てるか</Mark>が、一番のポイント
                </>,
              ]}
            />

            <DataH2 slim>1. 長いときは、戻るまで約6年</DataH2>
            <WriteGraph />
            <SS>
              1995年1月〜2026年11月。縦は、同じ高さが同じ倍率になる目盛り。「戻るまで」は、下がり始める直前の最高額から数えた年数。「？」は予想ではありません。
            </SS>

            <DataH2 slim>2. それでも、12回とも戻った</DataH2>
            <SP>青が下に伸びているほど、大きく減っていた時期です。</SP>
            <DrawdownChart
              series={DRAWDOWN_JPY}
              startYear={DRAWDOWN_START_YEAR}
              labels={LABELS}
              yearTicks={[1980, 1990, 2000, 2010, 2020]}
              ariaLabel="1971年から2026年までの、最高値からの下げのグラフ"
              svgLabel="谷が12回あり、いちばん深いのはリーマン・ショックの58.4%"
            />
            <p className="sr-only">
              図の代わりの文：1971年から2026年11月までに、最高値から15%以上下がった谷は12回あります。いちばん深いのはリーマン・ショックの−58.4%です。12回とも元の高さに戻り、戻るまでの年数は中央値1.8年、最長6.6年（ドットコムのあと）でした。
            </p>
            <BigPair
              items={[
                { value: '1.8年', label: '真ん中' },
                { value: '6.6年', label: 'いちばん長い', red: true },
              ]}
            />
            <Fold summary="12回の一覧を見る">
              <SP>暴落の直前に1,000万円を持っていた場合の、底の金額と、戻るまでの年数。</SP>
              <RecoveryList items={RECOVERY} />
            </Fold>

            <DataH2 slim>3. 途中で売ると、伸びを受け取れない</DataH2>
            <SP>リーマン・ショックで下がり始める直前（2007年6月）に、1,000万円を持っていた2人です。</SP>
            <HBars
              rows={[
                { name: 'Aさん', sub: '底で売った', value: '416万円', width: 4.6, tone: 'bad' },
                { name: 'Bさん', sub: '売らずに続けた', value: '9,054万円', width: 100 },
              ]}
            />
            <SS>2026年11月の金額。Aさんは、売ったあと現金のまま。</SS>
            <SP>
              我慢の6年を越えた先に、<Mark>複利がいちばん効く「後半」</Mark>があります。
            </SP>
            <SP>
              いつ戻るかは、選べません。選べるのは、<Mark>どこまで減ってもよいか</Mark>です。
            </SP>

            <DataH2 slim>結論：暴落で待てるか心配な人は、どうする？</DataH2>
            <div className="bg-[#eaf1ff] rounded-[10px] text-slate-900 px-5 pt-[22px] pb-[10px] mb-8">
              <b>この3つです</b>
              <ol className="mt-[14px] mb-2 pl-[1.4em] list-decimal marker:font-extrabold marker:text-[#155dfc]">
                <li className="mb-[14px] leading-[1.7]">
                  <b>いつ戻るかを、当てようとしない。</b>半分は1.8年以内でしたが、6.6年かかったこともあります
                </li>
                <li className="mb-[14px] leading-[1.7]">
                  <b>数年以内に使うお金は、入れない。</b>待てなくなる理由を、先になくしておく
                </li>
                <li className="mb-[14px] leading-[1.7]">
                  <b>待っていられる揺れにしておく。</b>値動きの違う資産を5つ以上に分け、ずれたらリバランスで戻す
                </li>
              </ol>
            </div>
            <SP>途中で売ってしまうのは、気持ちが弱いからではありません。</SP>
            <SP>
              持っている配分が、自分の<b>リスク許容度</b>（どこまで値下がりしても、売らずにいられるか）を超えているからです。
            </SP>
            <DataRiskCta page="kaifuku" />

            <DataH2 slim>ふだんも、資産額は減って見える</DataH2>
            <div
              className="flex h-11 rounded-lg overflow-hidden mt-7 mb-3 font-extrabold text-white"
              role="img"
              aria-label="671か月のうち、最高額を更新した月は27%、残りの73%は、いちばん多かったときより減っている月"
            >
              <i className="not-italic grid place-items-center text-[17px]" style={{ width: '27.3%', background: '#155dfc' }}>
                27%
              </i>
              <i className="not-italic grid place-items-center text-[17px]" style={{ width: '72.7%', background: '#64748b' }}>
                73%
              </i>
            </div>
            <SP>
              <b className="text-[#155dfc]">青</b>が、最高額を更新した月。残りの73%は、「いちばん多かったときより、減っている」月です。
            </SP>
            <SP>
              <Mark>長く持つ人の、ふつうの景色</Mark>です。
            </SP>
            <SS>1971年1月〜2026年11月の671か月。</SS>

            <DataH2 slim>「アメリカ株だから戻ったのでは？」</DataH2>
            <SP>
              そのとおりです。日本株は、1989年末の高値を超えるまで<b>約34年</b>かかりました。
            </SP>
            <SP>だから、1つの国に頼らず、分けて持つことも大事です。</SP>
            <SS>日経平均、2024年2月に更新。配当を含まない株価。</SS>
            <DataNextReads slug="bouraku-kaifuku-nannen" />
            <DataRiskCta page="kaifuku" />

            <DataH2 slim>よくある質問</DataH2>
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="text-[17px] font-bold mt-[22px] mb-1">{f.q}</h3>
                <SP>{f.a}</SP>
              </div>
            ))}

            <DataH2 slim>計算の前提</DataH2>
            <SS>
              S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。月平均なので、日々の終値で見るより下落が浅く、回数も少なく出る。税・手数料は含まない。2026年10・11月の配当は直前の値で延長。円安と米国株の好調で、最近の金額は大きく出ている。過去の結果であり、将来の成績を約束するものではありません。
            </SS>
            <SS>更新日：{UPDATED}</SS>
          </div>
        </article>
      </Layout>
    </>
  )
}
