import { Link } from 'react-router-dom'
import { DataRiskCta } from './DataRiskCta'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { Conclusion, DataH2, DataHero, DotList, Mark } from '../../components/data/DataParts'
import { FeeTable, HBars, SP, SS } from '../../components/data/SlimParts'
import TwoBars from '../../components/data/TwoBars'
import { BuySell, FourRides, ThreeLines } from '../../components/data/RideFigures'
import { useMovie } from '../../components/data/useMovie'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'
import { HOLD, YEARLY, LAST, crashAt, man, monthLabel } from './rebalanceShinai'

/**
 * データのページ8本目（FI_project #221 → #230 → 共通メッセージの形に作り直し #233）。
 * 見本は 集客/下書き/データのページ8_見本.html（文・数字・色・図の動きは見本のとおり）。
 * 数字は 集客/調査/2026-12-22_10年前に株6割で始めた人_計算.md と 2026-12-22_株の割合ごとのリーマンの谷_計算.md の計算済みの値。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/rebalance-shinai'
const PUBLISHED = '2026-12-22'
const UPDATED = '2026-12-23'
const TITLE =
  'リバランスって本当に必要？自分に合う揺れを選び、年1回の手入れで最後まで乗り続ける：放置すると暴落で減る額は2倍近く（S&P500・円建て・配当込み・1971〜2026年）'
const DESCRIPTION =
  '株の割合ごとのリーマン・ショックでの揺れ（0%・−15%・−34%・−58%）、10年前に株6割で始めた2人（Aさん3,920万円・Bさん3,035万円）、1987年6月に始めた3人の30年を比べ、自分に合う揺れを選んで年1回の手入れで乗り続ける話。株と現金だけの場合の結果。'

const FAQ = [
  {
    q: 'リバランスしないとどうなる？',
    a: '株6割で始めて何もしないと、株の割合は10年後に79.4%、20年後に88.3%になりました（始める月をずらして全部計算した真ん中の値。10年は551通り、20年は431通り）。2016年11月に始めた場合は、株が大きく伸びたので、10年で89.8%です。',
  },
  {
    q: 'リバランスをすると、お金は増える？',
    a: '増えないことが多いです。20年後の金額は、95.4%の始め方で、何もしないほうが上でした。そのかわり、99.1%の始め方で、年1回戻したほうが、いちばん減ったときの下落は浅くなりました。20年の真ん中の値では、何もしない−37.8%、年1回−34.6%です。',
  },
  {
    q: '年1回と半年に1回、どちらがいい？',
    a: '株と現金だけの場合は、ほとんど同じでした。それまでの最高額からいちばん減ったときの下落は、真ん中の値で年1回が−34.6%、半年に1回が−35.7%です（株6割・20年）。債券や金なども持っている場合は、ポートフォリオの構成によって変わります。',
  },
]

/** 1万円あたりの高さ（px）。Aさんの10年後 3,920万円が棒の枠（270px）に収まる */
const SCALE = 226 / 3920

const link = 'text-[#155dfc] underline'

const replayButton =
  'w-full min-h-12 px-[18px] rounded-3xl border border-slate-400 bg-white text-base font-bold leading-[1.3] text-slate-900 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-slate-900'

function Legend({ left }: { left: string }) {
  return (
    <div className="flex justify-between items-baseline font-extrabold text-[22px]">
      <span>{left}</span>
      <small className="text-sm font-bold text-[#5b6675]">青＝株　灰色＝現金</small>
    </div>
  )
}

/** 図：2016年11月〜2026年11月の121か月を約8秒で */
function GrowthFigure() {
  const { p, play, ref } = useMovie<HTMLDivElement>(8000)
  const n = Math.floor(p * LAST)
  const a = HOLD[n]
  const b = YEARLY[n]
  return (
    <figure className="my-8" aria-label="2016年11月から2026年11月までの、2人の株と現金の金額">
      <Legend left={monthLabel(n)} />
      <div ref={ref}>
        <TwoBars
          scale={SCALE}
          people={[
            { name: 'Aさん', how: 'リバランスなし', stock: a[0], cash: a[1] },
            { name: 'Bさん', how: '年1回リバランス', stock: b[0], cash: b[1] },
          ]}
        />
      </div>
      <button type="button" className={replayButton} onClick={play}>
        10年前から、もう一度見る
      </button>
      <p className="sr-only">
        図の代わりの文：2016年11月に株600万円・現金400万円（株6割）で始めた2人の、10年間の資産。リバランスをしなかったAさんは、2026年11月に株3,520万円・現金400万円で合計3,920万円（株90%）。年1回6割に戻したBさんは、株1,821万円・現金1,214万円で合計3,035万円（株60%）。
      </p>
    </figure>
  )
}

/** 図：暴落の前で少し止まってから、株だけが58.42%下がる。減った額が赤で増える */
function CrashFigure() {
  const { p, play, ref } = useMovie<HTMLDivElement>(3400)
  const c = crashAt(p)
  const loss = (x: (typeof c.people)[number]): [string, string] | undefined =>
    x.loss > 0 ? [`−${man(x.loss)}`, `（−${x.lossPct}%）`] : undefined
  return (
    <figure className="my-8" aria-label="リーマン・ショック級の暴落が来たときの、2人の株と現金の金額">
      <Legend left={c.phase} />
      <div ref={ref}>
        <TwoBars
          scale={SCALE}
          showLoss
          people={[
            {
              name: 'Aさん',
              how: 'リバランスなし',
              stock: c.people[0].stock,
              cash: c.people[0].cash,
              total: c.people[0].total,
              loss: loss(c.people[0]),
            },
            {
              name: 'Bさん',
              how: '年1回リバランス',
              stock: c.people[1].stock,
              cash: c.people[1].cash,
              total: c.people[1].total,
              loss: loss(c.people[1]),
            },
          ]}
        />
      </div>
      <button type="button" className={replayButton} onClick={play}>
        暴落を、もう一度見る
      </button>
      <p className="sr-only">
        図の代わりの文：リーマン・ショックと同じ暴落（株だけが58.42%下落、現金は減らない）が来ると、Aさんは3,920万円が1,864万円になり、約2,060万円（−52%）減る。Bさんは3,035万円が1,971万円になり、約1,060万円（−35%）減る。
      </p>
    </figure>
  )
}

const h3 = 'text-xl font-bold leading-[1.5]'

export default function RebalanceShinaiPage() {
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
          { name: 'リバランスって本当に必要？' },
        ])}
      />
      <Layout>
        <article className="bg-white pb-12 md:pb-20 overflow-x-clip text-slate-900 text-[17px] leading-[1.8]">
          <DataHero
            lead="リバランスって、"
            question="本当に必要？"
            sub="最後まで乗り続けるための、手入れの話"
            note="S&P500と現金・円建て・配当込みで計算"
          />
          <div className="max-w-3xl mx-auto px-[18px] md:px-6 pt-9">
            <SP>
              資産を運用するのは、<b>波のあるジェットコースターに乗る</b>ことです。
            </SP>
            <SP>ゴールまで乗っていられるか。リバランスは、そのための手入れです。</SP>
            <Conclusion
              slim
              items={[
                <>
                  ゴールまで行けるジェットコースターは、<b>人によって違う</b>
                </>,
                <>
                  途中で降りたら終わり。<b>乗り続ければ、後半に果実</b>
                </>,
                <>
                  選んでも、揺れは<b>勝手に変わる</b>（10年で株6割→9割）
                </>,
                <>
                  だから、<Mark>リバランスで、自分に合う揺れに戻す</Mark>
                </>,
              ]}
            />

            <DataH2 slim>1. まず、ゴールまで行ける揺れを選ぶ</DataH2>
            <SP>リーマン・ショックのとき、いちばん落ちたときの大きさです。</SP>
            <FourRides />
            <SP>
              <b>乗らなければ、落ちません。</b>でも、ほとんど増えません。物価が上がれば、買える物は減っていきます。
            </SP>
            <SP>
              <b>絶叫系は、大きく増えます。</b>
              最後まで乗れた人は9,054万円（中くらいなら3,237万円）。ただ、想像以上に激しい揺れです。途中で降りるくらいなら、真似しなくて大丈夫です。
            </SP>
            <SP>
              選ぶのは、<Mark>自分がゴールまで乗っていられる揺れ</Mark>です。
            </SP>
            <SS>2007年6月に始めて、毎月、元の割合に戻した場合。金額は、1,000万円が2026年11月にいくらになったか。</SS>

            <DataH2 slim>2. 途中で降りたら、そこで終わり</DataH2>
            <SP>リーマン・ショックの20年前（1987年6月）に、株6割で始めた3人です。</SP>
            <ThreeLines />
            <SP>
              Cさんは、怖くなって底で降りました。<Mark>そのあとの上りには、もう乗れません</Mark>。
            </SP>
            <SS>
              Aさん・Cさんは、始めたあと何もしない人。Bさんは、年1回リバランスした人。いちばん大きく減ったときは、Aさん・Cさんが−53%、Bさんが−37%。2017年6月まで。
            </SS>

            <DataH2 slim>3. 乗り続けると、後半に果実</DataH2>
            <SP>1,000万円を、株6割のまま持ち続けた場合です。</SP>
            <HBars
              rows={[
                { name: '始めて10年後', sub: '', value: '1,877万円', width: (1877 / 5369) * 100 },
                { name: '20年後', sub: '', value: '2,952万円', width: (2952 / 5369) * 100 },
                { name: '30年後', sub: '', value: '5,369万円', width: 100 },
              ]}
            />
            <SP>
              増えたお金がさらに増える「複利」は、<Mark>後半ほど、大きく効きます</Mark>。
            </SP>
            <SS>
              年1回リバランス。始める月をずらして全部計算した、真ん中の値。同じ計算で20年後を比べると、何もせず耐えきった人は3,429万円、リバランスした人は2,952万円、底で降りた人は1,533万円。
            </SS>

            <DataH2 slim>あなたは、どの揺れならゴールまで行ける？</DataH2>
            <SP>途中で売ってしまうのは、気持ちが弱いからではありません。</SP>
            <SP>
              持っている配分が、自分の<b>リスク許容度</b>（どこまで値下がりしても、売らずにいられるか）を超えているからです。
            </SP>
            <DataRiskCta page="rebalance" />

            <DataH2 slim>4. 選んでも、揺れは勝手に変わる</DataH2>
            <SP>市場は動き続けます。放っておくと、気づかないうちに、別の乗り物になっています。</SP>
            <h3 className={`${h3} mt-10 mb-4`}>上がり続けると、絶叫系に</h3>
            <SP>10年前（2016年11月）に、株6割で始めた2人です。</SP>
            <GrowthFigure />
            <SP>
              Aさんの株は、6割から<b>9割</b>に。ここでリーマン・ショックと同じ暴落が来たら。
            </SP>
            <CrashFigure />
            <SP>
              <Mark>減る額が、2倍近く</Mark>になっていました。
            </SP>
            <SS>
              株だけが58.4%下がり、現金は減らないとした仮の計算。次の暴落の予想ではありません。この10年は株が大きく伸びたので、差も大きめです。
            </SS>
            <h3 className={`${h3} mt-14 mb-4`}>暴落のあとは、鈍行列車に</h3>
            <SP>リーマンの直前に、株6割で始めた人の株の割合です。</SP>
            <HBars
              rows={[
                { name: '下がり始める直前', sub: '2007年6月', value: '60%', width: 60 },
                { name: 'いちばん底', sub: '2009年3月', value: '38%', width: 38, tone: 'gray' },
              ]}
            />
            <SP>
              株が減ったまま放っておくと、<Mark>次の上りに、少ない株で向かう</Mark>ことになります。
            </SP>

            <DataH2 slim>5. リバランスで、元の揺れに戻す</DataH2>
            <SP>
              <b>年に1回、決めた割合に戻す。</b>やることは、それだけです。リーマンのときは、こう動きました。
            </SP>
            <BuySell />
            <SP>
              <Mark>下がったら買い、上がったら売る</Mark>。怖くてできないことを、決めた割合が代わりにやってくれます。
            </SP>
            <SS>
              下がり始める直前（2007年6月）に、株6割・現金4割の1,000万円で始めた人。底を当てたのではなく、年1回、決めた月に戻しただけです。
            </SS>
            <SP>
              <b>戻し方は2つ</b>
            </SP>
            <DotList
              slim
              items={[
                <>
                  増えたほうを売って、減ったほうを買う
                  <br />
                  <span className="text-sm leading-[1.8] text-[#5b6675]">課税される口座では、利益に税金がかかる</span>
                </>,
                '売らずに、毎月の積立を減ったほうに寄せる',
              ]}
            />
            <SS>
              株と現金だけなら、半年に1回でも、結果はほとんど同じでした。債券や金なども持っているなら、ちょうどいい間隔はポートフォリオの構成によって変わります。
            </SS>

            <DataH2 slim>手入れをしながら、ゴールまで</DataH2>
            <ol className="mb-[18px] pl-[1.4em] list-decimal marker:font-extrabold marker:text-[#155dfc]">
              <li className="mb-[10px] leading-[1.7]">
                自分に合う揺れを<b>選ぶ</b>
              </li>
              <li className="mb-[10px] leading-[1.7]">
                途中で<b>降りない</b>
              </li>
              <li className="mb-[10px] leading-[1.7]">
                年に1回、<b>手入れをする</b>
              </li>
            </ol>
            <SP>
              長い旅です。市場だけでなく、<b>あなたが耐えられる揺れも、途中で変わります</b>（子どもが生まれた、収入が変わった、など）。だから、手入れは2つあります。
            </SP>
            <FeeTable />
            <SP>
              <Mark>いちばん速い人ではなく、ゴールまで行けた人</Mark>が、後半の果実を受け取れます。
            </SP>
            <SS>
              働きながら増やしている間（資産形成中）の話です。退職後の取り崩しは考え方が別なので、ここでは扱いません。
            </SS>
            <DataRiskCta page="rebalance" />
            <SP>
              <b>あわせて読む</b>
            </SP>
            <DotList
              slim
              items={[
                <Link key="a" to="/data/kabu-wariai-saiaku-geraku" className={link}>
                  株は何割まで持っていい？
                </Link>,
                <Link key="b" to="/data/bouraku-kaifuku-nannen" className={link}>
                  暴落したら、戻るまで何年？
                </Link>,
              ]}
            />

            <DataH2 slim>よくある質問</DataH2>
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="text-[17px] font-bold mt-[22px] mb-1">{f.q}</h3>
                <SP>{f.a}</SP>
              </div>
            ))}

            <DataH2 slim>計算の前提</DataH2>
            <SS>
              S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。株以外は利息0の現金。利息があれば、株の割合はこれより低くなる。税・手数料は含まない。月平均なので、日々の値で見るより下落が浅く出る。「リーマン級」は2007年6月から2009年3月の円建ての下落（−58.4%）を、今の株の金額に掛けたもの。2026年10・11月の配当は直前の値で延長。過去の結果であり、将来の成績を約束するものではありません。特定の割合や商品を勧めるものではありません。
            </SS>
            <SS>更新日：{UPDATED}</SS>
          </div>
        </article>
      </Layout>
    </>
  )
}
