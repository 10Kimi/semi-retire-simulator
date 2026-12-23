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
import { HBars, SP, SS } from '../../components/data/SlimParts'
import { SellLine, SoloLine } from '../../components/data/IkkatsuFigures'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'

/**
 * データのページ7本目（FI_project #213、「まとまったお金。一度に入れる？分ける？」に作り直し #239）。
 * 見本は 集客/下書き/データのページ7_見本.html（文・数字・色・余白・図の動きは見本のとおり）。
 * 数字は 集客/調査/2026-12-23_まとまったお金_計算.md（検査役が計算し直して一致。15年の比較も同じ）。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/ikkatsu-tsumitate-dotchi'
const PUBLISHED = '2026-12-20'
const UPDATED = '2026-12-23'
const TITLE =
  'まとまったお金。一度に入れる？分ける？ 理屈では一度に、でも暴落に耐えられないなら分ける（S&P500・円建て・配当込み・1971〜2026年）'
const DESCRIPTION =
  '退職金、ボーナス、満期の定期。2007年6月に1,000万円を一度に入れた人は416万円まで減り、5年に分けた人は859万円。1971年から551通りで10年後を比べると、一度に入れた人の勝ちは64〜74%。15年では1,000万円を下回ったことが一度もなかった。でも感情は別で、耐えられないなら分けて入れる。S&P500・円建て・配当込み。'

const FAQ = [
  {
    q: '毎月の給料から積み立てるのは、損？',
    a: 'この話とは別です。毎月入ってくるお金を、そのつど入れているので、「分けて待っている現金」がありません。ここで比べたのは、手元にまとまったお金があるときの入れ方です。',
  },
  {
    q: '退職金も、一度に入れていい？',
    a: '一度に入れるかどうかの前に、まず、リスク許容度の診断をしてみてください。退職金は、金額が大きく、減ったときに給料で取り返しにくいお金です。自分がどこまでの揺れに耐えられるかを知ってから、資産の組み合わせを決め、入れ方は最後に決めます。数年以内に使うお金は、先に分けておきます。',
  },
  {
    q: '分けるなら、何年がいい？',
    a: '長く分けるほど、始めの暴落には強くなり、上がったときに増える分は小さくなりました。5年に分けた人は、551通りのうち約74%で、一度に入れた人に負けています。',
  },
]

export default function IkkatsuTsumitateDotchiPage() {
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
          { name: 'まとまったお金。一度に入れる？分ける？' },
        ])}
      />
      <Layout>
        <article className="bg-white pb-12 md:pb-20 overflow-x-clip text-slate-900 text-[17px] leading-[1.8]">
          <DataHero
            lead="まとまったお金。"
            question={
              <>
                一度に入れる？
                <br />
                分ける？
              </>
            }
            sub="退職金、ボーナス、満期の定期"
            note="S&P500・円建て・配当込みで計算"
          />
          <div className="max-w-3xl mx-auto px-[18px] md:px-6 pt-9">
            <SP>
              <b>金融資産を運用するのは、波のあるジェットコースターに乗る</b>
              ことです。上がり下がりの大きさを、ここでは「揺れ」と呼びます。
            </SP>
            <SP>まとまったお金があると、迷います。「一度に入れて、すぐ暴落したら？」「分けて入れれば、安心？」</SP>
            <Conclusion
              slim
              items={[
                <>
                  理屈では、<b>一度に入れたほうが、増えやすい</b>。経済がこれからも大きくなり、15年以上持てるなら
                </>,
                <>
                  でも、感情は別。<Mark>入れた直後の暴落に耐えられないなら、分けて入れる</Mark>
                </>,
                <>
                  どちらでも、<b>自分に合う揺れにしておく</b>。入れ終わったあとの暴落は、入れ方では防げない
                </>,
                <>
                  揺れは、あとからずれていく。<b>リバランスで戻す</b>
                </>,
              ]}
            />

            <DataH2 slim>1. Aさん：一度に、全部入れた人</DataH2>
            <SP>
              Aさんは、2007年6月に、<b>1,000万円</b>を全部、アメリカ株（S&amp;P500）に入れました。リーマン・ショックで下がり始める、直前です。
            </SP>
            <SoloLine who="A" />
            <SP>
              いちばん運の悪い時期でした。2年もたたないうちに、資産額は<b>416万円</b>まで目減り。10年後には、1,795万円になりました。
            </SP>

            <DataH2 slim>2. Bさん：1年に分けて入れた人</DataH2>
            <SP>
              Bさんは、「一度に入れるのは怖い」と思いました。同じ1,000万円を、<b>12か月に分けて</b>、毎月約83万円ずつ入れました。
            </SP>
            <SoloLine who="B" />
            <SP>
              それでも、資産額は<b>481万円</b>まで目減りしました。Aさんの416万円と、あまり変わりません。
            </SP>
            <SP>
              <Mark>暴落が来たときには、もう全部入れ終わっていた</Mark>からです。
            </SP>

            <DataH2 slim>3. Cさん：5年に分けて入れた人</DataH2>
            <SP>
              Cさんは、もっと慎重でした。<b>5年（60か月）に分けて</b>、毎月約17万円ずつ入れました。
            </SP>
            <SoloLine who="C" />
            <SP>
              いちばん減ったときでも、<b>859万円</b>
              。暴落のとき、まだ多くが現金のままだったからです。安くなった株も買えて、10年後は2,947万円。3人の中で、いちばん増えました。
            </SP>

            <DataH2 slim>4. では、5年に分けるのが正解？</DataH2>
            <SP>そうとは限りません。3人が始めたのは、暴落の直前でした。</SP>
            <SP>
              <b>上がり続けた時期</b>なら、逆になります。10年前（2016年11月）に始めた場合です。
            </SP>
            <HBars
              rows={[
                { name: 'Aさん', sub: '一度に全部', value: '5,867万円', width: 100 },
                { name: 'Bさん', sub: '1年に分けた', value: '5,138万円', width: 87.6, tone: 'gray' },
                { name: 'Cさん', sub: '5年に分けた', value: '4,109万円', width: 70, tone: 'gray' },
              ]}
            />
            <SP>
              分けている間、残りのお金は現金のまま。<Mark>株が上がっても、増えません</Mark>。
            </SP>
            <SP>1971年から551通りの始め方で、10年後をくらべると、こうなりました。</SP>
            <HBars
              rows={[
                { name: 'Bさんに、Aさんが勝った', sub: '1年に分けた人との比較', value: '64%', width: 64 },
                { name: 'Cさんに、Aさんが勝った', sub: '5年に分けた人との比較', value: '74%', width: 74 },
              ]}
            />
            <SP>
              過去には、<b>一度に入れたほうが、増えたことが多い</b>
              。でも、始めた時期によって、勝ち負けは変わります。暴落の直前かどうかは、入れるときには分かりません。
            </SP>

            <DataH2 slim>5. 15年以上持てるなら、理屈では一度に</DataH2>
            <SP>経済が大きくなれば、会社の利益も増え、株価も長い目では上がっていく。長期投資は、そう考えて続けるものです。</SP>
            <SP>
              それなら、早く入れたお金ほど、長く育ちます。<b>15年後の額</b>（真ん中）をくらべました。
            </SP>
            <HBars
              rows={[
                { name: 'Aさん', sub: '一度に全部', value: '約3,720万円', width: 100 },
                { name: 'Bさん', sub: '1年に分けた', value: '約3,630万円', width: 97.6, tone: 'gray' },
                { name: 'Cさん', sub: '5年に分けた', value: '約3,180万円', width: 85.6, tone: 'gray' },
              ]}
            />
            <SP>
              一度に入れた人は、15年後に1,000万円を下回ったことが、<b>一度もありませんでした</b>。いちばん悪くて、1,246万円です。
            </SP>
            <SP>
              ただし、これはアメリカ株の、過去の結果です。日本の株は、1989年の高値に戻るまで、<b>約34年</b>
              かかりました。1つの国だけに頼らないことも、大事です。
            </SP>
            <SS>
              1971年から、始める月をずらした491通り。15年後に1,000万円を下回った回数は、1年に分けた人が0回、5年に分けた人が12回。
            </SS>

            <DataH2 slim>6. でも、感情は別でした</DataH2>
            <SP>このサイトの運営者の体験です。</SP>
            <div className="my-7 border-l-[3px] border-[#155dfc] py-[2px] pl-4">
              <SP>
                過去に、まとまったお金を一気に入れ、毎日大きく減っていく画面を見て、長期投資と決めていたのに、売ってしまいました。
              </SP>
              <SP className="!mb-0">
                知識は、あったつもりでした。でもその場では、<b>知識より気持ちのほうが強かった</b>。
              </SP>
            </div>
            <SP>
              一度に入れたことが、間違いだったのではありません。<Mark>自分が耐えられる以上の、絶叫系に乗ってしまった</Mark>のです。
            </SP>

            <DataH2 slim>7. Dさん：底で、売ってしまった人</DataH2>
            <SP>同じことを、リーマンでしてしまった人を、Dさんとします。</SP>
            <SP>
              Dさんも、Aさんと同じ日に、1,000万円を一度に入れました。違うのは、1つだけ。
              <b>416万円まで減ったところで、怖くなって全部売りました</b>。「これ以上減ったら、もう耐えられない」。
            </SP>
            <SellLine />
            <SP>
              売った時点で、<b style={{ color: '#c81e1e' }}>584万円の損</b>
              が決まりました。そのあとの上りには乗れず、お金は416万円のまま。売らなかったAさんは、10年後に<b>1,795万円</b>でした。
            </SP>
            <SP>
              4人の中で、いちばんの負けは、Dさんです。同じ日に、同じ入れ方をしたAさんの、<b>4分の1以下</b>。違いは、途中で売ったことだけです。
            </SP>
            <SP>
              <Mark>いちばん避けたいのは、怖くなって底で売ってしまうこと（狼狽売り）</Mark>です。
            </SP>
            <SS>
              Dさんは、売ったあと買い直さず、利息0の現金で持っていた場合。「これ以上減ったら」は、想像して書いたものです。
            </SS>

            <DataH2 slim>8. Dさんに、ならないために</DataH2>
            <SP>
              Dさんが売ったのは、自分が耐えられる大きさを超えて、減ったからです。それなら、<b>減る大きさを、小さくしておく</b>
              。方法は2つあります。
            </SP>
            <SP>
              1つは、<b>分けて入れる</b>。もう1つは、<b>株だけで持たず、値動きの違う資産に分ける</b>
              。2つ目は、いちばん簡単な例として、半分を現金にした場合で見てみます。
            </SP>
            <SP>
              10年のあいだに、<b>1,000万円が800万円以下になった</b>（2割以上目減りした）ことがある割合をくらべます。
            </SP>
            <HBars
              rows={[
                { name: '株100%を、一度に', sub: 'Aさん', value: '40%', width: 100, tone: 'gray' },
                { name: '株100%を、1年に分けて', sub: 'Bさん', value: '38%', width: 95, tone: 'gray' },
                { name: '株100%を、5年に分けて', sub: 'Cさん', value: '27%', width: 67.5, tone: 'gray' },
                { name: '株5割・現金5割を、一度に', sub: '', value: '14%', width: 35 },
              ]}
            />
            <SP>
              1年に分けても、40%が38%になっただけ。5年に分けると、27%。半分を現金にすると、一度に入れても<b>14%</b>でした。
            </SP>
            <SP>
              5年に分けたCさんは、始めてすぐの暴落には、いちばん強い人でした。でも、<b>分ける効果は、入れ終わるまで</b>
              。入れ終われば、Aさんと同じ乗り物です。<Mark>資産の組み合わせは、そのあともずっと効きます</Mark>。
            </SP>
            <SP>
              ただし、揺れを小さくすると、増え方も小さくなります。10年後の額の真ん中は、株100%なら<b>2,564万円</b>、株5割なら
              <b>1,651万円</b>でした。
            </SP>
            <SS>
              株と現金だけの2つにしたのは、計算を簡単にするためで、おすすめの持ち方ではありません。実際には、株・債券・金など、もっと多くの種類に分けます。どの資産が、いつ下がるかは、誰にも当てられないからです。5つ以上が基本です。2007年6月に株5割で始めた場合、いちばん減ったときは658万円（Aさん416万円、Cさん859万円）。株5割は、毎月、元の割合に戻した場合。
            </SS>

            <DataH2 slim>結論：まとまったお金がある人は、どうする？</DataH2>
            <div className="bg-[#eaf1ff] rounded-[10px] text-slate-900 px-5 pt-[22px] pb-[10px] mb-8">
              <b>入れるのは、数年以内に使わないお金だけ。そのうえで</b>
              <ol className="mt-[14px] mb-2 pl-[1.4em] list-decimal marker:font-extrabold marker:text-[#155dfc]">
                <li className="mb-[14px] leading-[1.7]">
                  <b>理屈では、一度に入れる。</b>経済がこれからも大きくなり、15年以上持てるなら、早く入れたほうが増えやすい
                </li>
                <li className="mb-[14px] leading-[1.7]">
                  <b>でも、感情は別。</b>
                  入れた直後に大きく減ったら耐えられない、と思うなら、分けて入れる。いつまでに入れ終えるかを、先に決めておく
                </li>
                <li className="mb-[14px] leading-[1.7]">
                  <b>どちらでも、自分に合う揺れにしておく。</b>
                  株・債券・金など、値動きの違う資産を、5つ以上に分ける。それでも暴落で減ることはあるので、減る大きさが自分に合う組み合わせにする
                </li>
                <li className="mb-[14px] leading-[1.7]">
                  <b>ずれたら、戻す。</b>
                  市場が動くと、割合は勝手に変わり、揺れも変わる。半年〜1年に1回、元の割合に戻す（リバランス）。暮らしが変わったら、合う揺れから選び直す
                </li>
              </ol>
            </div>
            <SP>途中で売ってしまうのは、気持ちが弱いからではありません。</SP>
            <SP>
              持っている配分が、自分の<b>リスク許容度</b>（どこまで値下がりしても、売らずにいられるか）を超えているからです。
            </SP>
            <DataRiskCta page="ikkatsu" />

            <DataNextReads slug="ikkatsu-tsumitate-dotchi" />

            <DataH2 slim>よくある質問</DataH2>
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="text-[17px] font-bold mt-[22px] mb-1">{f.q}</h3>
                {f.q.startsWith('退職金') ? (
                  <SP>
                    一度に入れるかどうかの前に、まず、
                    <Link
                      to="/risk?utm_source=data&utm_medium=page&utm_content=ikkatsu-faq"
                      onClick={() => {
                        track('data_to_risk', { page: 'ikkatsu-faq' })
                        trackEvent('article_to_risk')
                      }}
                      className="text-[#155dfc] underline"
                    >
                      リスク許容度の診断
                    </Link>
                    をしてみてください。退職金は、金額が大きく、減ったときに給料で取り返しにくいお金です。自分がどこまでの揺れに耐えられるかを知ってから、資産の組み合わせを決め、入れ方は最後に決めます。数年以内に使うお金は、先に分けておきます。
                  </SP>
                ) : (
                  <SP>{f.a}</SP>
                )}
              </div>
            ))}

            <DataH2 slim>計算の前提</DataH2>
            <SS>
              S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。始めの月は、10年後の比較が1971年1月〜2016年11月の551通り、15年後の比較が1971年1月〜2011年11月の491通り。分ける人は毎月同じ額を入れ、入れる前のお金は利息0の現金。資産額は、まだ入れていない現金も含む。税・手数料は含まない。途中で引き出さない場合。月平均なので、日々の値で見るより下落が浅く出る。2026年10・11月の配当は直前の値で延長。過去の結果であり、将来の成績を約束するものではありません。
            </SS>
            <SS>更新日：{UPDATED}</SS>
          </div>
        </article>
      </Layout>
    </>
  )
}
