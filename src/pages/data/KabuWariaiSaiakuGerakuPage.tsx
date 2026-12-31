import { Link } from 'react-router-dom'
import { track } from '@vercel/analytics'
import { trackEvent } from '../../lib/siteEvents'
import { DataRiskCta } from './DataRiskCta'
import { DataNextReads } from './DataNextReads'
import { DATA_INDEX_NAME, DATA_INDEX_PATH } from './dataArticles'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { Conclusion, DataH2, DataHero, Mark } from '../../components/data/DataParts'
import { Fold, HBars, SP, SS } from '../../components/data/SlimParts'
import WariaiSlider from '../../components/data/WariaiSlider'
import EmotionWave from '../../components/data/EmotionWave'
import { AtoB, BtoC, Frontier, KeepB, SellA } from '../../components/data/WariaiFigures'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'
import { WARIAI } from './kabuWariai'

/**
 * データのページ6本目（FI_project #211、作り直し #229 → #232 → 降りた人・続けた人・残りを分けた人をくらべる形に #240）。
 * 見本は 集客/下書き/データのページ6_見本.html（文・数字・色・余白・図の動きは見本のとおり）。
 * 数字は 集客/調査/2026-12-23_株は何割まで_残りを分けた場合_計算.md（検査役が計算し直して一致。7章の図の22点も一致）。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/kabu-wariai-saiaku-geraku'
const PUBLISHED = '2026-12-19'
const UPDATED = '2026-12-23'
const TITLE =
  '株は何割まで持っていい？ いくらまで減っても、売らずにいられるか。リーマン直前の1,000万円で、降りた人・続けた人・残りを分けた人をくらべる（S&P500・円建て・配当込み・1971〜2026年）'
const DESCRIPTION =
  'リーマン直前（2007年6月）に1,000万円を株100%にして、底の416万円で売った人は、416万円のまま。株5割で続けた人は3,237万円、残りを債券と金に分けた人は約5,500万円（2026年11月）。株の割合ごとの下落と、同じ減り方でも組み合わせで増え方が変わることを、S&P500・円建て・配当込みで計算。つまみで割合を動かして見られる。'

const FAQ = [
  {
    q: '株の割合ごとに、リーマンで何%下がった？',
    a: '円建ての S&P500（配当込み）と現金で、株100%は−58.4%、80%は−49.8%、60%は−39.8%、50%は−34.2%、40%は−28.3%、20%は−15.1%でした。',
  },
  {
    q: '株を減らせば、早く元に戻る？',
    a: '早くは戻りません。株と現金だけの場合、リーマンのときは、どの割合でも約6年でした。変えられるのは、待っている間に減っている額です。',
  },
  {
    q: '100から年齢を引いた割合が、いいの？',
    a: '年齢だけでは決まりません。同じ年齢でも、収入の安定、備えのお金、値下がりしたときの気持ちは、人によって違うからです。まず、リスク許容度の診断で、自分に合う揺れを確かめてみてください。',
  },
]

const ALL_RATIOS = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0]
const man = (n: number) => `${n.toLocaleString('ja-JP')}万円`

const cell = 'border-b border-slate-200 px-1 py-2 text-right leading-[1.4]'

function RatioTable({ ratios, caption }: { ratios: number[]; caption: string }) {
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
              <tr key={r} className={r === 50 ? 'bg-[#eaf1ff]' : ''}>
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
          { name: DATA_INDEX_NAME, path: DATA_INDEX_PATH },
          { name: '株は何割まで持っていい？' },
        ])}
      />
      <Layout>
        <article className="bg-white pb-12 md:pb-20 overflow-x-clip text-slate-900 text-[17px] leading-[1.8]">
          <DataHero
            lead="株は何割まで"
            question="持っていい？"
            sub="いくらまで減っても、売らずにいられるか"
            note="S&P500・円建て・配当込みで計算"
          />
          <div className="max-w-3xl mx-auto px-[18px] md:px-6 pt-9">
            <SP>
              <b>金融資産を運用するのは、波のあるジェットコースターに乗る</b>
              ことです。上がり下がりの大きさを、ここでは「揺れ」と呼びます。
            </SP>
            <SP>株が多いほど、揺れは大きくなります。では、何割までなら乗っていられるでしょうか。</SP>
            <Conclusion
              slim
              items={[
                <>
                  みんなに合う「何割」はない。決め方は、<Mark>いくらまで減っても、売らずにいられるか</Mark>
                </>,
                <>
                  株が多いほど増える。でも、<b>途中で売ると、戻りに乗れない</b>
                </>,
                <>
                  残りは、現金だけにしない。<b>値動きの違う資産に分ける</b>
                </>,
                <>
                  割合は、あとからずれていく。<b>リバランスで戻す</b>
                </>,
              ]}
            />

            <DataH2 slim>1. あなたの割合なら、いくら減る？</DataH2>
            <SP>リーマン・ショックで下がり始める直前（2007年6月）に、1,000万円を入れた場合です。つまみを動かしてみてください。</SP>
            <WariaiSlider />
            <SS>
              うすい線は、株100%の場合。残りは利息0の現金。株と現金だけの2つにしたのは、計算を簡単にするためで、おすすめの持ち方ではありません。
            </SS>
            <Fold summary="全部の割合を見る">
              <RatioTable
                ratios={ALL_RATIOS}
                caption="全部の株の割合ごとの、リーマンの底（2009年3月）の金額、2026年11月の金額、15%以上の下落の回数（円建て）"
              />
              <SS className="mt-3">回数は、1971年1月〜2026年11月に、最高額から15%以上減った回数。</SS>
            </Fold>

            <DataH2 slim>2. Aさん：株100%で、途中で降りた人</DataH2>
            <SP>
              Aさんは、「いちばん増える」と聞いて、1,000万円を<b>全部、株</b>にしました。
            </SP>
            <SellA />
            <SP>
              2009年3月、資産額は<b>416万円</b>。「もう、見ていられない」。怖くなって、全部売りました。
            </SP>
            <SS>「かっこ」の中の気持ちは、想像して書いたもの。売ったあとは、現金のまま。</SS>

            <DataH2 slim>3. Bさん：株5割で、乗り続けた人</DataH2>
            <SP>
              Bさんは、「半分になったら、耐えられない」と思いました。それで、株は<b>5割</b>。残りは現金にしました。
            </SP>
            <KeepB />
            <SP>
              Bさんも、<b>658万円</b>まで目減りしました。怖かったのは、同じです。でも、Bさんには、<Mark>耐えられる揺れ</Mark>
              でした。売らずに続けました。
            </SP>

            <DataH2 slim>4. 差がついたのは、売ったか、続けたか</DataH2>
            <SP>そのまま、2026年11月まで伸ばします。</SP>
            <AtoB />
            <SP>
              株が半分だったBさんが、<b>3,237万円</b>。全部株だったAさんは、買い戻せず、416万円のままです。
            </SP>
            <SP>
              Aさんも、売らずにいられたら<b>9,054万円</b>でした。株100%が悪いのではありません。<Mark>降りずにいられるなら</Mark>
              の話です。
            </SP>

            <DataH2 slim>5. 怖い思いは、何回も来る</DataH2>
            <EmotionWave />
            <SP>
              下がると、「もう売りたい」と思います。気持ちのとおりに動くと、<Mark>安い所で売る</Mark>ことになります。
            </SP>
            <SP>1971年からの、15%以上の下落の回数です。</SP>
            <HBars
              rows={[
                { name: '株100%', sub: 'いちばん深いところで −58%', value: '12回', width: 100 },
                { name: '株5割', sub: '−34%', value: '5回', width: 41.7 },
                { name: '株2割', sub: '−15%', value: '1回', width: 8.3 },
              ]}
            />

            <DataH2 slim>6. 残りは、現金でいい？</DataH2>
            <SP>「では、怖い人は、現金を増やせばいい？」。見落としやすいことが、1つあります。</SP>
            <SP>
              現金は、減らない代わりに、増えません。物価が上がれば、買える量は減っていきます。この5年で、物価は<b>12%</b>
              上がりました。
            </SP>
            <SP>
              そこで、Cさんです。株はBさんと同じ<b>5割</b>。残りを、現金ではなく、<b>債券4割・金1割</b>にしました。
            </SP>
            <BtoC />
            <p className="m-0 -mb-2 font-bold">リーマンのとき、いちばん減ったところ</p>
            <HBars
              rows={[
                { name: 'Bさん', sub: '株5割・現金5割', value: '658万円', width: 65.8 },
                { name: 'Cさん', sub: '株5割・債券4割・金1割', value: '約650万円', width: 65.4, tone: 'green' },
              ]}
            />
            <SP>
              いちばん減ったときは、<b>ほとんど同じ</b>。それでも、2026年11月は、Bさん3,237万円、Cさん<b>約5,500万円</b>
              でした（円安と、金の値上がりも入った額です）。
            </SP>
            <SP>
              債券には利息があり、金は株と違う時期に上がったからです。<Mark>現金は、下げを止めてくれた。でも、増やす役はしなかった</Mark>
              のです。
            </SP>
            <SP>
              債券がどういうものかは、
              <Link to="/data/saiken-towa" className="text-[#155dfc] underline">
                債券って、そもそも何？
              </Link>
              で説明しています。
            </SP>
            <SP>すぐ使うお金や、もしもの備えは、現金のままで大丈夫です。ここで話しているのは、運用に回すお金のことです。</SP>
            <SP>
              都合のいい時期だけの話ではないか、1971年から、始める月をずらして調べました。昔の預金には金利が付いていたので、それも入れて計算すると、15年後は<b>約4回に3回</b>
              、Cさんの持ち方のほうが増えていました。いつも勝つ、ではありません。
            </SP>
            <SP>
              ただし、揺れが小さくなったわけではありません。15%以上の下落は、Bさん5回に対して、Cさんは<b>7回</b>
              。分けることは、暴落を防ぐ盾ではありません。
            </SP>
            <SS>
              Cさんの割合は、説明のための例です。債券は米国10年国債、金は金の価格で、どちらも円建て。15年後の比較は491通りで、Cさんのほうが多かったのは約75%（預金の金利を、目安として1990年まで年5%、1991〜95年は年3%、そのあとは0%とした場合）。上のグラフは、現金を利息0で計算。どちらも、毎月、元の割合に戻した場合。物価は2020年から2025年。
            </SS>

            <DataH2 slim>7. 同じ揺れなら、増えるほうを選ぶ</DataH2>
            <SP>
              株の割合を、0割から10割まで変えて、全部並べました。<b>右に行くほど大きく減り、上に行くほど増えています。</b>
            </SP>
            <Frontier />
            <SP>BさんとCさんは、減り方が同じなので、横の位置が同じです。でも、Cさんのほうが上にいます。</SP>
            <SP>
              <Mark>同じ揺れでも、組み合わせで増え方が変わる</Mark>のです。
            </SP>
            <SP>
              これは、「<b>現代ポートフォリオ理論</b>
              」の考え方です。考えたハリー・マーコウィッツさんは、1990年にノーベル経済学賞を受けました。同じ揺れの中で、いちばん増える組み合わせをつないだ線を、「<b>効率的フロンティア</b>」と呼びます。
            </SP>
            <SP>
              大事なのは、順番です。まず、<b>自分に合う揺れ（横の位置）</b>を決める。それから、その中で<b>上に行ける組み合わせ</b>
              を探す。逆ではありません。
            </SP>
            <SP>
              Cさんは、話を簡単にした3種類の例です。どれが次に上がるかは、誰にも当てられません。だから実際には、株も債券も国を分け、金や不動産（リート）も入れて、<b>5つ以上</b>
              に分けるのが基本です。
            </SP>
            <SS>
              2007年6月から2026年11月。緑は、株以外を債券と金に4対1で分けた場合で、効率的フロンティアそのものではない。理論では、横に「値動きのばらつき（標準偏差）」を使うが、ここでは分かりやすく、いちばん減った割合にした。過去にいちばん良かった組み合わせが、これからも一番とは限らない。
            </SS>

            <DataH2 slim>結論：株の割合で迷う人は、どうする？</DataH2>
            <div className="bg-[#eaf1ff] rounded-[10px] text-slate-900 px-5 pt-[22px] pb-[10px] mb-8">
              <b>この順番で決めます</b>
              <ol className="mt-[14px] mb-2 pl-[1.4em] list-decimal marker:font-extrabold marker:text-[#155dfc]">
                <li className="mb-[14px] leading-[1.7]">
                  <b>いくらまで減っても売らずにいられるかを、先に決める。</b>「何割か」は、そのあとに決まる
                </li>
                <li className="mb-[14px] leading-[1.7]">
                  <b>株だけにも、現金だけにも、しない。</b>
                  株・債券・金など、値動きの違う資産を、5つ以上に分ける。同じ揺れでも、増え方が変わる
                </li>
                <li className="mb-[14px] leading-[1.7]">
                  <b>ずれたら、戻す。</b>
                  株が上がると、株の割合は勝手に増える。半年〜1年に1回、元の割合に戻す（リバランス）。暮らしが変わったら、1つ目からやり直す
                </li>
              </ol>
            </div>
            <SP>途中で売ってしまうのは、気持ちが弱いからではありません。</SP>
            <SP>
              持っている配分が、自分の<b>リスク許容度</b>（どこまで値下がりしても、売らずにいられるか）を超えているからです。
            </SP>
            <DataRiskCta page="wariai" />

            <DataNextReads slug="kabu-wariai-saiaku-geraku" />

            <DataH2 slim>よくある質問</DataH2>
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="text-[17px] font-bold mt-[22px] mb-1">{f.q}</h3>
                {f.q.startsWith('100から') ? (
                  <SP>
                    年齢だけでは決まりません。同じ年齢でも、収入の安定、備えのお金、値下がりしたときの気持ちは、人によって違うからです。まず、
                    <Link
                      to="/risk?utm_source=data&utm_medium=page&utm_content=wariai-faq"
                      onClick={() => {
                        track('data_to_risk', { page: 'wariai-faq' })
                        trackEvent('article_to_risk')
                      }}
                      className="text-[#155dfc] underline"
                    >
                      リスク許容度の診断
                    </Link>
                    で、自分に合う揺れを確かめてみてください。
                  </SP>
                ) : (
                  <SP>{f.a}</SP>
                )}
              </div>
            ))}

            <DataH2 slim>計算の前提</DataH2>
            <SS>
              S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）、米国10年国債の利回り、ドル円（どちらも FRB）、金の価格から計算。1971年1月〜2026年11月。債券は、10年国債を毎月買い替えた場合の値動きを、利回りから計算した。毎月、元の割合に戻した。株と現金の計算では、株以外は利息0の現金。月平均なので、日々の値で見るより下落が浅く出る。税・手数料は含まない。途中で引き出さない場合。2026年10・11月の配当は直前の値で延長。最近の金額は、米国株の好調と円安で大きく出ている。物価は世界銀行の消費者物価指数（年平均、2020年と2025年）。過去の結果であり、将来の成績を約束するものではありません。
            </SS>
            <SS>更新日：{UPDATED}</SS>
          </div>
        </article>
      </Layout>
    </>
  )
}
