import { Link } from 'react-router-dom'
import { DataRiskCta } from './DataRiskCta'
import { DataNextReads } from './DataNextReads'
import { DATA_INDEX_NAME, DATA_INDEX_PATH } from './dataArticles'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { Conclusion, DataH2, DataHero, Mark } from '../../components/data/DataParts'
import { BigPair, Fold, SP, SS } from '../../components/data/SlimParts'
import { Table } from '../../components/data/BondFigures'
import { FallBars, HowLowQuiz, LehmanThreeLines, ShareBars } from '../../components/data/Sp500Figures'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'

/**
 * 10本目（FI_project #199）。見本は 集客/下書き/データのページ_SP500だけで大丈夫_見本.html、
 * 数字の検算と直した5点は同じフォルダの「S&P500やオルカンだけで大丈夫_構成メモ.md」。
 */

const PATH = '/data/sp500-orukan-dake'
const PUBLISHED = '2026-12-28'
const UPDATED = '2026-12-28'
const TITLE = 'S&P500やオルカンだけで大丈夫？分散しても、暴落では一緒に半分以下'
const DESCRIPTION =
  'S&P500とオルカンは、金額で見て約6割が同じ中身で、動きもほぼ同じ（相関0.97）。リーマンのときの株・国債・金の動きと、株の割合ごとにいくらまで減ったかを図で比べます。大丈夫かどうかは、半分以下になっても売らずにいられるかで決まります。'

const FAQ = [
  {
    q: 'S&P500とオルカン、どちらがいい？',
    a: '中身の約6割が同じで、動きもほとんど同じです。どちらを選ぶかより、株を全体の何割にするかのほうが、揺れに大きく効きます。',
  },
  {
    q: '両方を持つのは、意味がない？',
    a: '害があるわけではありません。ただ、暴落のときに片方がもう片方を支える、という働きはほとんど期待できません。',
  },
  {
    q: '国債や金も、持ったほうがいい？',
    a: '人によります。揺れをゆるめる方法は、現金を増やすことでも、株と違う動きをするものを混ぜることでもできます。先に決めるのは、どこまでの揺れに耐えられるかです。',
  },
]

const link = 'text-[#155dfc] font-bold underline underline-offset-4'
const h3 = 'text-[17px] font-bold leading-[1.6] mt-7 mb-1'

function Src({ href, children }: { href: string; children: string }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-[#155dfc] underline">
      {children}
    </a>
  )
}

export default function Sp500OrukanDakePage() {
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
          { name: 'S&P500やオルカンだけで、大丈夫？' },
        ])}
      />
      <Layout>
        <article className="bg-white pb-12 md:pb-20 overflow-x-clip text-slate-900 text-[17px] leading-[1.8]">
          <DataHero
            lead={
              <>
                S&amp;P500や
                <br />
                オルカンだけで、
              </>
            }
            question="大丈夫？"
            sub="大丈夫かどうかは、半分以下になっても売らずにいられるかで決まります。"
            note="S&P500・オルカンの中身と、リーマンのときの株・国債・金（円建て）"
          />
          <div className="max-w-3xl mx-auto px-[18px] md:px-6 pt-9">
            <SP>「S&amp;P500だけで十分」「オルカン1本でいい」。そう聞いて、積み立てている人は多いと思います。</SP>
            <SP>毎月、働いて得たお金を積み立ててきた。画面の数字が少しずつ増えて、ほっとした日もあったと思います。</SP>
            <SP>でも、暴落のニュースが流れた夜はどうでしょう。画面を開く指が、少し止まりませんか。</SP>
            <SP>
              <b>「このまま持っていて、本当に大丈夫なんだろうか」</b>
            </SP>
            <Conclusion
              slim
              items={[
                <>
                  株だけでもいい人は、います。<b>半分以下になっても、売らずにいられる人</b>です。
                </>,
                <>500社に分けても、中身は全部、株です。暴落では、そろって下がります。</>,
                <>
                  危ないのは、<b>「分散しているから大丈夫」と思って、どこまで減るかを知らずに持つこと</b>です。
                </>,
              ]}
            />
            <Link to="/risk?utm_source=data&utm_medium=page&utm_content=sp500" className={link}>
              自分が耐えられる揺れを、先に知る<span className="whitespace-nowrap">（5分）→</span>
            </Link>

            <DataH2 slim>1. 500社に分けても、3分の1は10銘柄</DataH2>
            <SP>S&amp;P500は、米国の約500社にまとめて投資します。でも、500社に同じ額ずつ入るわけではありません。</SP>
            <SP>
              100万円を入れたとき、<b>上から10銘柄に入る額</b>を見てください。
            </SP>
            <ShareBars
              rows={[
                { name: 'S&P500', sub: '約500社のうち', value: '約37万円', width: 36.6 },
                { name: 'オルカン', sub: '約2,300銘柄のうち', value: '約23万円', width: 23.3 },
              ]}
            />
            <SS>灰色の横幅いっぱいが100万円。S&amp;P500は2026年12月23日、オルカンは11月30日の割合。</SS>
            <SP>大きい会社ほど多く買う仕組みだからです。伸びた会社の割合が増えるので、悪いことではありません。</SP>
            <SP>
              ただ、「500社に分けたから安心」と思っていたお金の3分の1は、<Mark>たった10銘柄に乗っています</Mark>。
            </SP>
            <Fold summary="10銘柄の中身を見る">
              <SP>
                <b>S&amp;P500</b>
                ：アップル、マイクロソフト、エヌビディア、アマゾン、ブロードコム、アルファベット（2種類）、メタ、テスラ、バークシャー・ハサウェイ
              </SP>
              <SP>
                <b>オルカン</b>：バークシャーの代わりに台湾のTSMCが入ります。残りの9銘柄は同じです。
              </SP>
            </Fold>

            <DataH2 slim>2. では、オルカンも足せばいい？</DataH2>
            <SP>「米国だけでは、やっぱり不安だ」。そう思って、オルカンも買い足した人がいるかもしれません。</SP>
            <SP>2つの中身を重ねてみます。</SP>
            <BigPair
              items={[
                { value: '約6割', label: '金額で見て同じ中身' },
                { value: '9銘柄', label: '上位10銘柄のうち同じもの' },
              ]}
            />
            <SP>
              オルカンの約64%は、米国の株です。両方を半分ずつ持つと、<b>約8割が米国の株</b>になります。
            </SP>
            <SP>不安だから、もう1本足した。それなのに、中身の多くは同じだった。がっかりしますよね。</SP>
            <SP>でも、暴落の日に気づくより、今日気づけたほうが、ずっといいのです。</SP>

            <DataH2 slim>3. 残りの4割は違う。でも、一緒に下がった</DataH2>
            <SP>「それでも、4割は違う中身だ」。たしかに、そうです。日本や欧州、新興国の会社が入っています。</SP>
            <SP>では、暴落のときはどうだったでしょう。同じ指数に連動する米国の上場投信で比べます。</SP>
            <p className="text-center font-bold">2008年5月の高値から、2009年3月の底まで（ドル建て・配当込み）</p>
            <BigPair
              items={[
                { value: '−51%', label: 'S&P500', red: true },
                { value: '−56%', label: 'オルカンと同じ指数', red: true },
              ]}
            />
            <SP>
              助けてくれるはずだったもう1本も、<b>一緒に半分以下になっていた</b>のです。
            </SP>
            <SP>
              理由は簡単です。<Mark>国が違っても、どちらも「株」だから</Mark>
              です。世界の景気が悪くなると、日本の株も欧州の株も、一緒に売られます。
            </SP>

            <DataH2 slim>4. 見るのは、会社の数より「相関」</DataH2>
            <SP>ここで、傘屋を思い浮かべてください。</SP>
            <SP>傘屋の売上は、天気で大きく揺れます。心配なので、もう1軒お店を出すとします。どちらを選びますか？</SP>
            <Table
              head={['', '雨の日', '晴れの日']}
              rows={[
                [{ t: '傘屋' }, { t: '売れる', tone: 'ok' }, { t: '売れない', tone: 'ng' }],
                [{ t: 'レインコート屋' }, { t: '売れる', tone: 'ok' }, { t: '売れない', tone: 'ng' }],
                [{ t: 'アイス屋' }, { t: '売れない', tone: 'ng' }, { t: '売れる', tone: 'ok' }],
              ]}
            />
            <SP>
              レインコート屋を足しても、晴れの日は両方とも売れません。お店は2軒に増えたのに、揺れは変わらないのです。
            </SP>
            <SP>アイス屋なら、どちらかは売れます。</SP>
            <SP>
              この「どれくらい一緒に動くか」を、<b>相関</b>と呼びます。
              <b>1に近いほど同じ動き、0に近いほど関係なく動きます。</b>
            </SP>
            <SP>S&amp;P500と一緒に動く度合いを並べます。</SP>
            <ShareBars
              rows={[
                { name: 'オルカンの指数', value: '0.97', width: 97, bad: true },
                { name: '米国の国債', value: '約0.3', width: 34 },
                { name: '金', value: '約0.2', width: 20 },
              ]}
            />
            <SS>
              円で見た、約20年の月ごとの動き。オルカンの指数は2025年6月まで（松井証券の計算）、国債と金は2026年11月まで。
            </SS>
            <SP>
              S&amp;P500とオルカンは、<Mark>傘屋とレインコート屋</Mark>だったのです。
            </SP>

            <DataH2 slim>5. リーマンのとき、株・国債・金はどう動いた？</DataH2>
            <SP>2007年6月。あなたの手元に、1,000万円があるとします。何年もかけて、こつこつ貯めてきたお金です。</SP>
            <SP>S&amp;P500、米国の国債、金。どれを持っていたかで、そのあとがまるで変わりました。</SP>
            <LehmanThreeLines />
            <SP>
              S&amp;P500を持っていた人は、翌年の3月に724万円まで減ります。5月には802万円まで戻って、「もう大丈夫だ」と、ほっとする。
            </SP>
            <SP>
              ところが10月。<b>たった1か月で180万円が消えて、536万円。</b>12月には446万円です。
            </SP>
            <SP>
              「さすがに、もう底だろう」。そう思っても、また減る。<b>どこで止まるのかは、誰にも分かりません。</b>
            </SP>
            <SP>
              2009年3月、<b className="text-[#c81e1e]">416万円</b>。ここが底だったと分かるのは、ずっとあとのことです。
            </SP>
            <SP>同じ月、米国の国債は約1,020万円、金は約1,120万円でした。</SP>
            <SP>違う動きのものを持っていれば、資産全体の揺れはゆるやかになります。</SP>
            <SP>
              ただし、いつもこうなるわけではありません。2022年は、ドルで見ると株も国債も2割近く下がりました。
              <b>相関は、時期によって変わります。</b>
            </SP>
            <SS>円建て。国債は米国の10年国債の利回りから計算。円高になると、国債や金も円では目減りする。</SS>

            <DataH2 slim>6. 怖くて売らないように、揺れを自分に合わせる</DataH2>
            <SP>
              揺れをゆるめる、いちばん簡単な方法は、<b>株を減らして、現金を増やす</b>ことです。
            </SP>
            <SP>2007年6月の1,000万円は、リーマンでいくらまで減ったでしょう。</SP>
            <FallBars
              rows={[
                { name: '株だけ', left: 416 },
                { name: '株と現金を半分ずつ', left: 658 },
                { name: '株3割、現金7割', left: 781 },
              ]}
            />
            <SS>青が残ったお金、赤が減ったお金。合わせて1,000万円。S&amp;P500と現金、円建て・配当込み・月平均。</SS>
            <SP>
              株が少ないほど、減り方は小さくなります。<b>その代わり、増え方も小さくなります。</b>
            </SP>
            <SP>
              では、2026年11月にはいくらになったでしょう。株だけの人は、<b>途中で売った人</b>も並べます。
            </SP>
            <ShareBars
              rows={[
                { name: '株だけ', sub: '売らずに持ち続けた', value: '9,054万円', width: 100 },
                { name: '株だけ', sub: '底で怖くなって売った', value: '416万円', width: 4.6, bad: true },
                { name: '株と現金を半分ずつ', sub: '持ち続けた', value: '3,237万円', width: 35.8 },
                { name: '株3割、現金7割', sub: '持ち続けた', value: '2,058万円', width: 22.7 },
              ]}
            />
            <SS>
              円建て・配当込み・月平均。現金の利息は0。毎月、元の割合に戻した場合。売った人は、そのまま現金で持っていた場合。
            </SS>
            <SP>
              いちばん増えたのは、株だけの人です。でも、<b>いちばん少なかったのも、株だけの人</b>でした。
            </SP>
            <SP>
              分かれ目は、<b>1,000万円の大事な資産が416万円まで急減していく画面を見て、売らずにいられたかどうか</b>
              です。
            </SP>
            <SP>
              売った人も、間違えようとしたわけではありません。「これ以上、減らしたくない」。ただ、大事なお金を守りたかったのだと思います。
            </SP>
            <SP>
              それでも、その416万円は、<b>持ち続けていれば9,054万円になっていたお金</b>でした。
            </SP>
            <SP>
              <Mark>いちばん増える持ち方より、最後まで持っていられる持ち方。</Mark>
              揺れを自分に合わせておくのは、そのためです。
            </SP>
            <HowLowQuiz />
            <SP>では、残りは全部、現金のままでいいのでしょうか。</SP>
            <SP>現金は減らない代わりに、増えません。物価が上がれば、買える量は減っていきます。</SP>
            <SP>
              残りを現金にした人と、債券や金に分けた人。同じ株5割で比べると？
              <br />
              <Link to="/data/kabu-wariai-saiaku-geraku" className={link}>
                株は何割まで持っていい？ →
              </Link>
            </SP>

            <DataH2 slim>いちばん危ないのは、知らないまま持つこと</DataH2>
            <SP>
              株だけがいけない、という話ではありません。
              <b>自分のリスク許容度に合っているなら、S&amp;P500だけでも、オルカンだけでもいいのです。</b>
            </SP>
            <SP>困るのは、「分散しているから大丈夫」と思って、どこまで減るかを知らずに持つことです。</SP>
            <SP>
              「長期で持つ」と決めていた。頭では、分かっていた。それでも、減っていく数字を見続けると、「もう見たくない」「早く楽になりたい」と思ってしまう。
            </SP>
            <SP>自分も、そうでした。暴落の底で、売ってしまったことがあります。</SP>
            <SP>
              <Mark>気持ちが弱いからではありません。持ち方が、自分に合っていなかっただけです。</Mark>
            </SP>
            <SP>
              暴落のニュースの日も、いつもどおり仕事をして、いつもどおり眠る。そのために、先に決めておくことは3つです。
            </SP>
            <div className="bg-[#eaf1ff] rounded-[10px] px-5 pt-[22px] pb-[10px] mb-8">
              <ol className="pl-[1.4em] list-decimal marker:font-extrabold marker:text-[#155dfc]">
                <li className="mb-[14px] leading-[1.7]">自分がどこまでの揺れに耐えられるかを知る</li>
                <li className="mb-[14px] leading-[1.7]">それに合わせて、株の割合を決める</li>
                <li className="mb-[14px] leading-[1.7]">あとは、長く持ち続ける</li>
              </ol>
            </div>
            <DataRiskCta page="sp500" />
            <DataNextReads slug="sp500-orukan-dake" />

            <DataH2 slim>よくある質問</DataH2>
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className={h3}>{f.q}</h3>
                <SP>{f.a}</SP>
              </div>
            ))}

            <DataH2 slim>計算の前提</DataH2>
            <SS>
              S&amp;P500（Robert Shiller
              のデータ、配当込み・月平均の価格）、ドル円と米国10年国債の利回り（FRB）、金の月ごとの価格から計算。日々の終値で見るより、下落は浅く出る。税・手数料は含まない。
            </SS>
            <SS>
              上位10銘柄は、S&amp;P500に連動する米国の上場投信 SPY の保有（
              <Src href="https://www.ssga.com/us/en/individual/etfs/spdr-s-p-500-etf-trust-spy">State Street</Src>
              、2026年12月23日）と、オルカンの月報（
              <Src href="https://apl.wealthadvisor.jp/webasp/pdf/monthly/2018103105_M_202611.pdf">
                三菱UFJアセットマネジメント
              </Src>
              、2026年11月30日）。中身の重なりは、それぞれの指数に連動する米国の上場投信 IVV と ACWI の比較（
              <Src href="https://www.etfrc.com/funds/overlap.php?f1=IVV&f2=ACWI">ETF Research Center</Src>）。
            </SS>
            <SS>
              3章の下落は、SPY と ACWI の日々の値、ドル建て・配当込み（
              <Src href="https://totalrealreturns.com/n/SPY%2CACWI">Total Real Returns</Src>）。ACWI
              は2008年3月に始まったので、そのあとの高値から比べた。S&amp;P500とオルカンの指数の相関は
              <Src href="https://www.matsui.co.jp/fund/column/combined/">松井証券</Src>
              （2025年6月末までの20年、月ごと、円）。
            </SS>
            <SS>
              過去の結果であり、将来の成績を約束するものではありません。特定の商品の売り買いをすすめるものでもありません。
            </SS>
            <SS>更新日：{UPDATED}</SS>
          </div>
        </article>
      </Layout>
    </>
  )
}
