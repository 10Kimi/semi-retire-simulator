import { Link } from 'react-router-dom'
import { DataRiskCta } from './DataRiskCta'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { Conclusion, DataH2, DataHero, DotList, Mark } from '../../components/data/DataParts'
import { AgeBand, BigPair, Fold, HBars, SP, SS } from '../../components/data/SlimParts'
import WariaiSlider from '../../components/data/WariaiSlider'
import EmotionWave from '../../components/data/EmotionWave'
import ValleyMountains from '../../components/data/ValleyMountains'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'
import { WARIAI } from './kabuWariai'

/**
 * データのページ6本目（FI_project #211、作り直し #229 → 文を減らして図で分かる形に #232）。
 * 見本は 集客/下書き/データのページ6_見本.html（文・数字・色・図の動きは見本のとおり）。
 * 数字は集客/調査/2026-12-22_株の割合ごとのリーマンの谷_計算.md の計算済みの値（検査役が別に計算し直して全項目一致）。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/kabu-wariai-saiaku-geraku'
const PUBLISHED = '2026-12-19'
const UPDATED = '2026-12-23'
const TITLE =
  '株は何割まで持っていい？ 株が何割なら、リーマンで何%下がった？ 株100%は−58%、半分なら−34%、2割なら−15%（S&P500・円建て・配当込み・1971〜2026年）'
const DESCRIPTION =
  'S&P500（配当込み）と現金を使い、株の割合ごとに、リーマン直前の1,000万円がいくらまで減り、今いくらになったかを円建てで計算。株100%は416万円（−58.4%）、半分は658万円（−34.2%）、2割は849万円（−15.1%）まで減った。つまみで割合を動かして見られる。'

const FAQ = [
  {
    q: '株の割合ごとに、リーマンで何%下がった？',
    a: '円建ての S&P500（配当込み）と現金で、株100%は−58.4%、80%は−49.8%、60%は−39.8%、50%は−34.2%、40%は−28.3%、20%は−15.1%でした。',
  },
  {
    q: '株と現金が半分ずつなら、大きな下落は何回あった？',
    a: '1971年からの約56年で、15%以上の下落は5回でした（株100%は12回）。',
  },
  {
    q: '債券は入れていないの？',
    a: '入れていません。長い期間を同じ条件でそろえられる債券のデータが無いため、株以外は利息0の現金として計算しました。',
  },
]

/** 見える表の4行と、折りたたみの中の全11行 */
const SHORT_RATIOS = [100, 80, 50, 20]
const ALL_RATIOS = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0]
const man = (n: number) => `${n.toLocaleString('ja-JP')}万円`

const link = 'text-[#155dfc] underline'
const cell = 'border-b border-slate-200 px-1 py-2 text-right leading-[1.4]'

function RatioTable({ ratios, highlight = false, caption }: { ratios: number[]; highlight?: boolean; caption: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm md:text-[15px] border-collapse tabular-nums">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="text-[13px] text-[#5b6675] align-bottom">
            <th scope="col" className={`${cell} text-left font-normal`}>
              株の
              <br />
              割合
            </th>
            <th scope="col" className={`${cell} font-normal`}>
              2009年3月
              <br />
              （底）
            </th>
            <th scope="col" className={`${cell} font-normal`}>
              2026年11月
              <br />
              （続けた人）
            </th>
            <th scope="col" className={`${cell} font-normal`}>
              15%以上の
              <br />
              下落の回数
            </th>
          </tr>
        </thead>
        <tbody>
          {ratios.map((r) => {
            const d = WARIAI[r]
            return (
              <tr key={r} className={highlight && r === 50 ? 'bg-[#eaf1ff]' : ''}>
                <th scope="row" className={`${cell} text-left font-bold`}>
                  {r}%
                </th>
                <td className={cell}>{man(d.low)}</td>
                <td className={cell}>{man(d.now)}</td>
                <td className={cell}>{d.n15}回</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default function KabuWariaiSaiakuGerakuPage() {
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
        <article className="bg-white pb-12 md:pb-20 overflow-x-clip text-slate-900 text-[17px] leading-[1.8]">
          <DataHero
            lead="株は何割まで"
            question="持っていい？"
            sub="いくらまで減っても、売らずにいられるか"
            note="S&P500と現金・円建て・配当込みで計算"
          />
          <div className="max-w-3xl mx-auto px-[18px] md:px-6 pt-9">
            <SP>株の割合ごとに、リーマン・ショックでいくら減ったかを計算しました。</SP>
            <Conclusion
              slim
              items={[
                <>
                  株が多いほど、<b>暴落で大きく減る</b>
                </>,
                <>
                  株が多いほど、増える。ただし、<b>売らなかった場合だけ</b>
                </>,
                <>
                  株が多いほど、<b>怖い思いをする回数も多い</b>
                </>,
                <>
                  決め方は「何割か」ではなく、<Mark>いくらまで減っても、売らずにいられるか</Mark>
                </>,
              ]}
            />

            <DataH2 slim>1. あなたの割合なら、いくら減る？</DataH2>
            <SP>
              <b>リーマン・ショックで下がり始める直前</b>（2007年6月）に、1,000万円を入れた人です。
            </SP>
            <WariaiSlider />
            <SS>うすい線は、株100%の場合。残りは利息0の現金。</SS>

            <DataH2 slim>2. 増えるのは、売らなかった場合だけ</DataH2>
            <SP>リーマンの直前に1,000万円を入れた、2人の今です。</SP>
            <HBars
              rows={[
                {
                  name: 'Aさん',
                  sub: '株100%・底で売った',
                  value: man(WARIAI[100].low),
                  width: (WARIAI[100].low / WARIAI[50].now) * 100,
                  tone: 'bad',
                },
                { name: 'Bさん', sub: '株5割・売らずに続けた', value: man(WARIAI[50].now), width: 100 },
              ]}
            />
            <SP>では、全員が売らずに続けていたら？</SP>
            <RatioTable
              ratios={SHORT_RATIOS}
              caption="株の割合ごとの、リーマンの底（2009年3月）の金額、2026年11月の金額、15%以上の下落の回数（円建て）"
            />
            <Fold summary="全部の割合を見る">
              <RatioTable
                ratios={ALL_RATIOS}
                highlight
                caption="全部の株の割合ごとの、リーマンの底（2009年3月）の金額、2026年11月の金額、15%以上の下落の回数（円建て）"
              />
              <SS className="mt-3">回数は、1971年1月〜2026年11月に、最高額から15%以上減った回数。</SS>
            </Fold>
            <SP>
              株を減らすと、減る額も、増える額も小さくなります。<Mark>両方いいとこ取りは、ありません</Mark>。
            </SP>

            <DataH2 slim>3. 暴落は、感情のジェットコースター</DataH2>
            <EmotionWave />
            <SP>
              気持ちのとおりに動くと、<Mark>高い所で買って、安い所で売る</Mark>ことになります。
            </SP>
            <SP>
              <b>これに、何回乗るか。</b>1971年からの、15%以上の下落です。
            </SP>
            <ValleyMountains />

            <DataH2 slim>4. 選べるのは、減る額だけ</DataH2>
            <SP>
              株を減らしても、早くは戻りません。リーマンのときは、どの割合でも<b>約6年</b>でした。
            </SP>
            <AgeBand
              rows={[
                { label: '35歳 → 41歳', startAge: 35, years: 6 },
                { label: '55歳 → 61歳', startAge: 55, years: 6, bad: true, labelRight: 26.2 },
              ]}
            />
            <SP>
              だから、<Mark>待っている間に、いくら減っていても平気か</Mark>を先に決めます。
            </SP>
            <SS>
              働きながら増やしている間（資産形成中）の話です。退職後の取り崩しは考え方が別なので、ここでは扱いません。
            </SS>

            <DataH2 slim>あなたは、いくらまで耐えられるか</DataH2>
            <SP>途中で売ってしまうのは、気持ちが弱いからではありません。</SP>
            <SP>
              持っている配分が、自分の<b>リスク許容度</b>（どこまで値下がりしても、売らずにいられるか）を超えているからです。
            </SP>
            <SP>資産を運用するのは、<b>波のあるジェットコースターに乗る</b>ようなものです。</SP>
            <DataRiskCta page="wariai" />

            <DataH2 slim>「現金を多めにすれば安心？」</DataH2>
            <BigPair
              items={[
                { value: '+12%', label: '5年で上がった物価', red: true },
                { value: '−11%', label: '現金で買える量', red: true },
              ]}
            />
            <SP>残高は減らなくても、買える物は減ります。守りを現金だけに任せず、債券や金なども使う考え方があります。</SP>
            <SS>2020年から2025年。債券や金を入れると、減る額はポートフォリオの構成によって変わります。</SS>
            <SP>
              <b>あわせて読む</b>
            </SP>
            <DotList
              slim
              items={[
                <Link key="a" to="/data/rebalance-shinai" className={link}>
                  リバランスって、本当に必要？
                </Link>,
                <Link key="b" to="/data/bouraku-kaifuku-nannen" className={link}>
                  暴落したら、戻るまで何年？
                </Link>,
              ]}
            />
            <DataRiskCta page="wariai" />

            <DataH2 slim>よくある質問</DataH2>
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="text-[17px] font-bold mt-[22px] mb-1">{f.q}</h3>
                <SP>{f.a}</SP>
              </div>
            ))}

            <DataH2 slim>計算の前提</DataH2>
            <SS>
              S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。株以外は現金（利息0）で、毎月の終わりに元の割合に戻した。月平均なので、日々の値で見るより下落が浅く出る。預金の利息、税・手数料は含まない。2026年10・11月の配当は直前の値で延長。最近の金額は、米国株の好調と円安で大きく出ている。物価は世界銀行の消費者物価指数（年平均、2020年と2025年）。416万円の人は、売ったあと現金のままの場合。過去の結果であり、将来の成績を約束するものではありません。
            </SS>
            <SS>更新日：{UPDATED}</SS>
          </div>
        </article>
      </Layout>
    </>
  )
}
