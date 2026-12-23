import { DataRiskCta } from './DataRiskCta'
import { DataNextReads } from './DataNextReads'
import { DATA_INDEX_NAME, DATA_INDEX_PATH } from './dataArticles'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { Conclusion, DataH2, DataHero, Mark } from '../../components/data/DataParts'
import { Fold, HBars, SP, SS } from '../../components/data/SlimParts'
import {
  AcLines,
  BuyPairs,
  Forecasts,
  HundredDollars,
  LongLines,
  Oct2008,
  WaitCases,
  ZoomLines,
} from '../../components/data/EndakaFigures'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'

/**
 * データのページ5本目（FI_project #210、「円高になったら、結局、損をする？」に作り直し #238）。
 * 見本は 集客/下書き/データのページ5_見本.html（文・数字・色・余白・図の動きは見本のとおり）。
 * 数字は 集客/調査/2026-12-23_円高で結局損をするか_計算.md（検査役が計算し直して一致）。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/endaka-beikokukabu'
const PUBLISHED = '2026-12-19'
const UPDATED = '2026-12-23'
const TITLE =
  '円高になったら、結局、損をする？ 15年持つと、2割以上の円高でも元本割れは0回（S&P500・円建て・配当込み・1971〜2026年）'
const DESCRIPTION =
  '2007年6月に1,000万円で買うと、円高だけで2012年3月は1,018万円が684万円に。でも1971年から全部の月で計算すると、円で元本割れしたのは、1年持って30%、10年で8%、15年は0%。2割以上円高になった15年241通りでも0回。円高か円安かは専門家でも当てられず、毎月同じ額で積み立てると円高の月に多く買える（S&P500・配当込み）。'

const FAQ = [
  {
    q: '円高になると、米国株はどれだけ減る？',
    a: '株が動かなければ、円高になった分だけ減ります。1ドル150円が120円になると、20%減ります。株が25%上がれば、元に戻ります。',
  },
  {
    q: '円安の今、始めても大丈夫？',
    a: 'この先どちらに動くかは、だれにも分かりません。15年では、大きく円高になっても元本割れは0回でしたが、10年では、2割以上の円高になった216通りのうち28通りが元本割れでした。',
  },
  {
    q: '為替ヘッジありを選べばいい？',
    a: '為替ヘッジは、為替の揺れをおさえる仕組みです。円高の影響は小さくなりますが、日米の金利の差などによる費用がかかり、円安になったときに増える分も受け取れません。',
  },
]

const H3 = 'text-xl font-bold mt-12 mb-2'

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
          { name: DATA_INDEX_NAME, path: DATA_INDEX_PATH },
          { name: '円高になったら、結局、損をする？' },
        ])}
      />
      <Layout>
        <article className="bg-white pb-12 md:pb-20 overflow-x-clip text-slate-900 text-[17px] leading-[1.8]">
          <DataHero
            lead="円高になったら、"
            question="結局、損をする？"
            sub="価格と為替、2つの揺れの話"
            note="S&P500・配当込みで計算"
          />
          <div className="max-w-3xl mx-auto px-[18px] md:px-6 pt-9">
            <SP>
              <b>金融資産を運用するのは、波のあるジェットコースターに乗る</b>ことです。
            </SP>
            <SP>
              NISAなどで外国の株や債券を持つと、揺れは2つになります。<b>価格の揺れ</b>と、<b>為替の揺れ</b>です。
            </SP>
            <SS>ここからは、アメリカ株（S&amp;P500）を例に計算します。</SS>
            <Conclusion
              slim
              items={[
                <>
                  円高の間は、たしかに減る。円高だけで、<b>資産額が3割以上目減りした</b>時期がある
                </>,
                <>
                  でも15年持てば、<b>大きく円高になっても、元本割れは0回</b>
                </>,
                <>
                  円高か円安かは、<b>専門家でも当てられない</b>
                </>,
                <>
                  だから、<b>毎月同じ額で、淡々と積み立てる</b>。<Mark>揺れは、自分に合う範囲</Mark>に収めておく
                </>,
              ]}
            />

            <DataH2 slim>1. 円高になると、なぜ減る？</DataH2>
            <SP>
              100ドルの株を持っているとします。<b>株価は、100ドルのまま</b>。1ドルが150円から120円になると、どうなるでしょうか。
            </SP>
            <HundredDollars />
            <SP>
              株は1ドルも下がっていないのに、円で見ると<Mark>20%減ります</Mark>。これが為替の揺れです。
            </SP>
            <SP>逆に、円安になれば、株が動かなくても増えます。</SP>

            <DataH2 slim>2. Aさん：円高だけで、資産額が3割以上目減りした</DataH2>
            <SP>
              Aさんは、2007年6月に、アメリカ株を<b>1,000万円</b>分買いました。1ドルは123円でした。
            </SP>
            <SP>
              そのあと、リーマン・ショックで株が下がり、同時に<b>円高</b>も進みます。
            </SP>
            <ZoomLines />
            <SP>
              2012年3月。もし為替が動いていなければ、Aさんの資産額は<b>1,018万円</b>。買ったときの額に戻っていました。
            </SP>
            <SP>
              でも実際は、1ドル82円の円高です。資産額は、<Mark>684万円</Mark>。円高だけで、約330万円も少なくなりました。
            </SP>
            <div className="my-7 border-l-[3px] border-[#c81e1e] py-[2px] pl-4 leading-[1.8]">
              <b className="block">「アメリカの株は戻ったって聞いたのに、なんで私のは減ったままなんだろう」</b>
            </div>
            <h3 className="text-xl font-bold mt-12 mb-2">そのあと、円安になると</h3>
            <SP>同じ2本の線を、2026年11月まで伸ばします。</SP>
            <LongLines />
            <SP>2013年5月、1ドルが101円まで戻り、資産額も1,000万円に戻りました。</SP>
            <SP>
              2026年11月は、1ドル159円の<b>円安</b>。今度は逆に、実際の資産額のほうが、<b>約2,070万円</b>多くなりました。
            </SP>
            <SP>
              <Mark>為替は、敵にも味方にもなります</Mark>。
            </SP>
            <SS>「かっこ」の中の気持ちは、想像して書いたものです。金額は、配当も入れて計算。</SS>

            <DataH2 slim>3. では、結局、損をする？</DataH2>
            <SP>
              1971年から、始める月を1か月ずつずらして、全部計算しました。円で見て<b>元本割れした割合</b>です。
            </SP>
            <HBars
              rows={[
                { name: '1年持った', sub: '', value: '30%', width: 100 },
                { name: '5年', sub: '', value: '19%', width: 63.3 },
                { name: '10年', sub: '', value: '8%', width: 26.7 },
                { name: '15年', sub: '', value: '0%', width: 0 },
              ]}
            />
            <SP>
              では、円高が大きく進んだときだけなら、どうでしょう。15年で<b>2割以上</b>の円高になったのは、241通り。それでも、
              <b>元本割れは0回</b>でした。
            </SP>
            <SP>
              <Mark>長く持つほど、株の伸びが、為替の揺れを上回った</Mark>からです。
            </SP>
            <SS>10年で2割以上の円高になった216通りでは、28通り（13%）が元本割れ。</SS>
            <h3 className={H3}>いちばん円高が効いた15年</h3>
            <SP>
              1980年4月から1995年4月。1ドルは<b>250円から84円</b>になりました。今の159円でいえば、<b>53円</b>になるのと同じ割合です。
            </SP>
            <HBars
              rows={[
                { name: '為替が動かなかったら', sub: '', value: '8,660万円', width: 100, tone: 'gray' },
                { name: '実際の資産額', sub: '1,000万円で始めた場合', value: '2,896万円', width: 33.4 },
              ]}
            />
            <SP>
              実際の資産額は、為替が動かなかったときの3分の1でした。それでも、<b>1,000万円は約2.9倍</b>です。
            </SP>

            <DataH2 slim>4. Bさん：円高になるまで、待つ人</DataH2>
            <SP>「今は円安だから、円高になってから買おう」。そう考える人もいます。Bさんがすることは、これだけです。</SP>
            <ol className="mt-2 mb-6 pl-[1.4em] list-decimal marker:font-extrabold marker:text-[#155dfc]">
              <li className="mb-[10px] leading-[1.7]">
                1,000万円を、<b>現金のまま</b>持っておく
              </li>
              <li className="mb-[10px] leading-[1.7]">
                今より<b>10%円高</b>になったら、全部買う
              </li>
              <li className="mb-[10px] leading-[1.7]">
                買ったあとは、<b>売らずに</b>ずっと持つ
              </li>
            </ol>
            <SP>
              うまくいったときと、いかなかったときを、1つずつ見てみます。くらべる相手は、<b>待たずに、すぐ買った人</b>です。
            </SP>
            <WaitCases />
            <SP>
              来れば、少し得をします。でも、来なければ、<Mark>株が上がっていくのを、10年間見ているだけ</Mark>になります。
            </SP>
            <Fold summary="全部の時期で計算すると？">
              <SP>
                1971年から551通りで、10年後をくらべました。円高が来たのは471回で、そのうち56%は、待ったBさんのほうが多くなりました。来なかった80回は、全部、すぐ買った人のほうが上でした。
              </SP>
              <SP>合わせると、ほぼ五分五分です（すぐ買った人の勝ち52%）。2000年以降に始めた203通りでは、Bさんの勝ちが53%でした。</SP>
            </Fold>

            <DataH2 slim>5. 専門家なら、当てられる？</DataH2>
            <SP>
              では、円高になる時期が分かればいいのでしょうか。<b>為替のプロの予想</b>と、実際をくらべました。大きく外れた年の例です。
            </SP>
            <Forecasts />
            <SP>
              専門家が、いいかげんなのではありません。金利、物価、景気、政治、戦争。<b>為替を動かすものが、多すぎる</b>のです。
            </SP>
            <SP>
              経済学でも、有名な研究があります。1983年、2人の経済学者が、いろいろな予測モデルを試しました。結果は、「
              <Mark>この先も、今と同じ</Mark>」と考えるだけの予想に、勝てませんでした。
            </SP>
            <SP>
              円高になるか、円安になるか。<b>それは、だれにも分かりません。</b>
            </SP>
            <SS>
              予想：QUICK月次調査（外為）2024年1月、「週刊東洋経済」2021年末の号の経済見通し（下値108.9円・上値120円の上値）。実際：2024年6月は月平均、2022年度は2022年10月につけた最も円安の値。研究：Meese・Rogoff（1983年）。その後、条件によっては少し予測できるという研究も出ているが、いつでも当たる方法は見つかっていない（Rossi、2013年）。
            </SS>

            <DataH2 slim>6. Cさん：分からないから、毎月同じ額で</DataH2>
            <SP>
              Cさんは、当てようとしませんでした。Aさんと同じ2007年6月から、<b>毎月3万円ずつ</b>、淡々と買いました。
            </SP>
            <BuyPairs />
            <SP>
              毎月同じ額なら、円安の月は少なく、<b>円高の月は多く</b>買うことになります。何も当てなくても、
              <Mark>円高が、安く買える時期に変わる</Mark>のです。これを「ドルコスト平均法」と呼びます。
            </SP>
            <SP>
              AさんとCさんの資産額を、<b>入れたお金を100</b>として並べます。<b>黒い点線</b>より上ならプラス、下ならマイナスです。
            </SP>
            <AcLines />
            <SP>
              いちばん下がった2009年3月、Aさんは<b>42</b>、Cさんは<b>61</b>。まだ少ししか買っていなかった分、Cさんの傷は浅くすみました。
            </SP>
            <SP>
              円高がまだ続いていた2012年10月（1ドル79円）、Aさんはまだ<b>69</b>。Cさんは<Mark>112で、もうプラス</Mark>でした。安い時期に、たくさん買えていたからです。
            </SP>
            <SS>
              株が安かったことも重なっている。このあと株が大きく上がり、2026年11月には、Aさんは入れたお金の9.1倍、Cさんは7.1倍。長く上がり続けると、先に全部入れたAさんのほうが増える。毎月同じ額で買うのは、いちばん増やす方法ではなく、買う時期で迷わず、続けやすくする方法。積み上がったあとは、揺れはAさんと同じくらい大きくなる。
            </SS>

            <DataH2 slim>結論：円高が心配な人は、どうする？</DataH2>
            <div className="bg-[#eaf1ff] rounded-[10px] text-slate-900 px-5 pt-[22px] pb-[10px] mb-8">
              <b>この3つです</b>
              <ol className="mt-[14px] mb-2 pl-[1.4em] list-decimal marker:font-extrabold marker:text-[#155dfc]">
                <li className="mb-[14px] leading-[1.7]">
                  <b>当てようとしない。</b>円高か円安かは、専門家でも分からない
                </li>
                <li className="mb-[14px] leading-[1.7]">
                  <b>毎月同じ額で、淡々と積み立てる。</b>円高の月に、自然と多く買える
                </li>
                <li className="mb-[14px] leading-[1.7]">
                  <b>揺れを、自分に合う範囲に収めておく。</b>円高と暴落が重なっても、降りずにいられるように
                </li>
              </ol>
            </div>
            <SP>3つ目が、いちばん大事です。リーマン・ショックの2008年10月は、株が下がり、円高も重なりました。</SP>
            <Oct2008 />
            <SP>
              ニュースで見るドルの下落より、<Mark>円で見た下落のほうが、大きくなる</Mark>ことがあります。為替も入れた揺れに、耐えられるかどうかです。
            </SP>
            <Fold summary="暴落のときは、いつも円高になる？">
              <SP>
                いつもではありません。ドルで見た下落が大きかった順の10か月では、7か月が円高でした。5%以上下がった36か月まで広げると、円高は19か月で、ほぼ半々です。
              </SP>
            </Fold>
            <SP>途中で売ってしまうのは、気持ちが弱いからではありません。</SP>
            <SP>
              持っている配分が、自分の<b>リスク許容度</b>（どこまで値下がりしても、売らずにいられるか）を超えているからです。
            </SP>
            <SP>円で持つお金（現金など）を増やせば、価格の揺れも、為替の揺れも、小さくなります。</SP>
            <DataRiskCta page="endaka" />

            <DataNextReads slug="endaka-beikokukabu" />
            <DataRiskCta page="endaka" />

            <DataH2 slim>よくある質問</DataH2>
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="text-[17px] font-bold mt-[22px] mb-1">{f.q}</h3>
                <SP>{f.a}</SP>
              </div>
            ))}

            <DataH2 slim>計算の前提</DataH2>
            <SS>
              S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB、月平均）から計算。1971年1月〜2026年11月。この約56年を通すと、1ドルは358円から159円へ、円高になった。税・手数料、両替の手数料は含まない。買う前のお金は利息0の現金。2026年10・11月の配当は直前の値で延長。過去の結果であり、将来の成績や為替の動きを約束するものではありません。
            </SS>
            <SS>更新日：{UPDATED}</SS>
          </div>
        </article>
      </Layout>
    </>
  )
}
