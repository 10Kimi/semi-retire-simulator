import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { DataRiskCta } from './DataRiskCta'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { Conclusion, DataH2, DataHero, DotList, Mark } from '../../components/data/DataParts'
import TwoBars from '../../components/data/TwoBars'
import { useMovie } from '../../components/data/useMovie'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'
import { HOLD, YEARLY, LAST, crashAt, man, monthLabel } from './rebalanceShinai'

/**
 * データのページ8本目（FI_project #221 → 作り直し #230）。ほかのデータのページの見た目と書き方のモデル。
 * 見本は 集客/下書き/データのページ8_見本.html（文・数字・色・図の動きは見本のとおり）。
 * 数字は 集客/調査/2026-12-22_10年前に株6割で始めた人_計算.md と 2026-12-22_リバランスをしなかったら_計算.md の計算済みの値。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/rebalance-shinai'
const PUBLISHED = '2026-12-22'
const UPDATED = '2026-12-22'
const TITLE =
  'リバランスって本当に必要？しないとどうなるかを計算：放置は約900万円多く増えたが、暴落で減る額は2倍近く（S&P500・円建て・配当込み・1971〜2026年）'
const DESCRIPTION =
  '10年前に株6割で始めた2人の比較。リバランスしないAさんは3,920万円、年1回のBさんは3,035万円。でも、リーマン級の暴落で減る額はAさん約2,060万円、Bさん約1,060万円。20年431通りの計算とあわせて、株と現金だけの場合の結果を示す。'

const FAQ = [
  {
    q: 'リバランスしないとどうなる？',
    a: '株6割で始めて何もしないと、株の割合は10年後に79.4%、20年後に88.3%になりました（始める月をずらして全部計算した真ん中の値。10年は551通り、20年は431通り）。2016年11月に始めた場合は、株が大きく伸びたので、10年で89.8%です。',
  },
  {
    q: 'リバランスをすると、お金は増える？',
    a: '増えないことが多いです。20年後の金額は、95.4%の始め方で、何もしないほうが上でした。そのかわり、99.1%の始め方で、年1回戻したほうが、いちばん減ったときの下落は浅くなりました。',
  },
  {
    q: '年1回と半年に1回、どちらがいい？',
    a: '株と現金だけの場合は、ほとんど同じでした。それまでの最高額からいちばん減ったときの下落は、真ん中の値で年1回が−34.6%、半年に1回が−35.7%です（株6割・20年）。債券や金なども持っている場合は、ポートフォリオの構成によって変わります。',
  },
]

/** 1万円あたりの高さ（px）。Aさんの10年後 3,920万円が棒の枠（270px）に収まる */
const SCALE = 226 / 3920

/** 20年放置したあとの株の割合（始めの割合ごと、真ん中の値、431通り）。棒の長さは見本の幅（%） */
const SHARE_ROWS = [
  { label: '株8割で始めた人', pct: 95, width: 79.8 },
  { label: '株6割で始めた人', pct: 88, width: 73.9 },
  { label: '株5割で始めた人', pct: 83, width: 69.7 },
  { label: '株3割で始めた人', pct: 68, width: 57.1 },
  { label: '株2割で始めた人', pct: 56, width: 47.0 },
]

const link = 'text-[#155dfc] underline'
const P = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <p className={`mb-4 ${className}`}>{children}</p>
)
const S = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <p className={`mb-4 text-sm leading-[1.7] text-[#5b6675] ${className}`}>{children}</p>
)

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

/** 図1：2016年11月〜2026年11月の121か月を約8秒で */
function GrowthFigure() {
  const { p, play, ref } = useMovie<HTMLDivElement>(8000)
  const n = Math.floor(p * LAST)
  const a = HOLD[n]
  const b = YEARLY[n]
  return (
    <figure className="mt-7 mb-2" aria-label="2016年11月から2026年11月までの、2人の株と現金の金額">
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

/** 図2：暴落の前で少し止まってから、株だけが58.42%下がる。減った額が赤で増える */
function CrashFigure() {
  const { p, play, ref } = useMovie<HTMLDivElement>(3400)
  const c = crashAt(p)
  const loss = (x: (typeof c.people)[number]): [string, string] | undefined =>
    x.loss > 0 ? [`−${man(x.loss)}`, `（−${x.lossPct}%）`] : undefined
  return (
    <figure className="mt-7 mb-2" aria-label="リーマン・ショック級の暴落が来たときの、2人の株と現金の金額">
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

const th = 'py-[10px] px-1 border-b border-slate-200 text-right leading-[1.5] align-top'
const td = `${th} font-bold`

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
            sub="増えた株を、そのまま放っておくとどうなるか"
            note="S&P500と現金・円建て・配当込みで計算"
          />
          <div className="max-w-3xl mx-auto px-[18px] md:px-6 pt-7">
            <P>
              増えた株を売って、元の割合に戻す。それがリバランスです。でも、<b>増えているものを、わざわざ売る必要があるのか</b>
              。売ったあとに、もっと上がることもあります。
            </P>
            <P>株が増えてきた人にも、これから増やしていく人にも関わる質問です。</P>
            <Conclusion
              items={[
                <>
                  資産額だけを見るなら、リバランスを一切しないで、<b>放っておいたほうが増えることが多い</b>
                </>,
                <>
                  ただし、リーマン・ショック級の暴落が来たときに減る額は、リバランスする場合と比べて<b>2倍近く</b>
                  になった（10年前に始めた人の計算）
                </>,
                <>
                  狼狽売り（怖くなって、あわてて売ること）を避けるには、暴落のたびに<b>相当な精神的なタフさ</b>が求められる
                </>,
                <>
                  <Mark>あなたが、その落ち方に耐えられるか</Mark>が一番のポイント。特に、退職が近い人ほど、ここが大事
                </>,
              ]}
            />

            <DataH2>1. 資産額だけを見るなら、放っておいたほうが増えることが多い</DataH2>
            <P>
              10年前の2016年11月に、同じ<b>1,000万円</b>で始めた、AさんとBさんで比べます。2人とも、米国株（S&amp;P500）に600万円、現金に400万円。株は<b>6割</b>です。
            </P>
            <DotList
              items={[
                <>
                  <b>Aさん</b>：リバランスを<b>一切しない</b>
                </>,
                <>
                  <b>Bさん</b>：<b>年に1回</b>リバランスして、株を6割に戻す
                </>,
              ]}
            />
            <GrowthFigure />
            <P>10年後の資産額は、こうなりました。</P>
            <DotList
              items={[
                <>
                  Aさん（リバランスなし）：<b>3,920万円</b>
                </>,
                <>
                  Bさん（年1回）：<b>3,035万円</b>
                </>,
              ]}
            />
            <P>リバランスをしなかったAさんのほうが、約900万円多く増えています。</P>
            <P>
              この10年だけの話ではありません。20年続けた場合を、始める月を変えて431通り計算すると、
              <Mark>95.4%で、リバランスをしないほうが増えていました</Mark>。
            </P>

            <DataH2>2. ただし、暴落が来たときに減る額は2倍近くになった</DataH2>
            <P>
              Aさんは、10年で株の割合が<b>60%から90%</b>に上がっています。株だけが増えたからです。Bさんは、60%のままです。
            </P>
            <P>もしこの状態で、リーマン・ショックと同じ暴落（株が58.4%下落）が来たら、どうなるでしょうか。</P>
            <CrashFigure />
            <S>株だけが58.4%下がり、現金は減らないとした仮の計算です。次の暴落の予想ではありません。</S>
            <DotList
              items={[
                <>
                  Aさん：<b>約2,060万円</b>減る
                </>,
                <>
                  Bさん：<b>約1,060万円</b>減る
                </>,
              ]}
            />
            <P>
              残った額は、あまり変わりません。違うのは、<Mark>落ちた大きさ</Mark>です。
            </P>
            <P>理由は、暴落の日に持っていた株の額が違うからです。</P>
            <DotList
              items={[
                <>
                  Aさん：3,920万円のうち、株が<b>3,520万円</b>
                </>,
                <>
                  Bさん：3,035万円のうち、株は<b>1,821万円</b>。残りの1,214万円は現金なので、減らない
                </>,
              ]}
            />
            <S>
              いつもここまで差がつくわけではありません。この10年は株が大きく伸びたので、割合のずれも大きくなりました。20年続けた431通りでは、いちばん減ったときの下落は、真ん中の値でリバランスなし−37.8%、年1回−34.6%です。
            </S>

            <DataH2>3. 売らずに耐えるには、相当なタフさがいる</DataH2>
            <P>
              Aさんは、10年かけて増えた2,920万円のうち、<b>約7割</b>を失います。リーマン・ショックと同じ速さなら、2年足らずの出来事です。
            </P>
            <P>そのとき、「これ以上減る前に売ってしまおう」と思わずにいられるでしょうか。</P>
            <P>
              実際のリーマン・ショックで見てみます。AさんとBさんが、その20年前の1987年6月に、同じ1,000万円（株6割）で始めていたら、こうなりました。
            </P>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-[15px] tabular-nums">
                <caption className="sr-only">1987年6月に1,000万円（株6割）で始めた2人の、リーマンの前後（円建て）</caption>
                <thead>
                  <tr>
                    <th className={`${th} !text-left`} scope="col"></th>
                    <th className={th} scope="col">
                      Aさん
                      <br />
                      リバランスなし
                    </th>
                    <th className={th} scope="col">
                      Bさん
                      <br />
                      年1回
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th className={`${th} !text-left`} scope="row">
                      2007年6月
                      <br />
                      （下落の前）
                    </th>
                    <td className={td}>
                      4,392万円
                      <br />
                      株91%
                    </td>
                    <td className={td}>
                      3,460万円
                      <br />
                      株60%
                    </td>
                  </tr>
                  <tr className="bg-[#eaf1ff]">
                    <th className={`${th} !text-left`} scope="row">
                      2009年3月
                      <br />
                      （底）
                    </th>
                    <td className={td}>
                      2,060万円
                      <br />
                      −53.1%
                    </td>
                    <td className={td}>
                      2,164万円
                      <br />
                      −37.5%
                    </td>
                  </tr>
                  <tr>
                    <th className={`${th} !text-left`} scope="row">
                      2017年6月
                      <br />
                      （10年後）
                    </th>
                    <td className={td}>7,566万円</td>
                    <td className={td}>5,326万円</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <DotList
              className="mt-4"
              items={[
                'Aさんが売らずに耐えたら：10年後には、またBさんを上回った',
                'Aさんが途中で怖くなって売ったら：そのあとの回復を受け取れない',
              ]}
            />
            <P>
              つまり、「放っておいたほうが増える」というのは、<Mark>暴落のたびに売らずにいられた人だけの話</Mark>です。
            </P>

            <DataH2>4. 退職が近い人ほど、立ち直る時間が足りない</DataH2>
            <P>同じ落ち方でも、50代で受けるのと30代で受けるのとでは、重さが違います。</P>
            <DotList
              items={[
                <>
                  <b>待つ時間</b>：リーマン・ショックのときは、元の額に戻るまで約6年かかった。55歳で受けたら、戻るのは61歳
                </>,
                <>
                  <b>働いて埋める時間</b>：年100万円ずつ積み立てて埋めるなら、Aさんの2,060万円は約21年分、Bさんの1,060万円は約11年分
                </>,
              ]}
            />
            <P>
              残りの時間が短い人は、大きく落ちてから取り返すより、<Mark>落ちる前に、落ち方を小さくしておく</Mark>
              ほうが大事になります。年1回のリバランスは、そのための方法の1つです。
            </P>
            <S>
              「約6年」は、2007年6月の額に戻るまで（円建て・配当込み、株だけの人も株6割の人もほぼ同じ）。「何年分」は、そのあとの値上がりを入れない単純な割り算。
              <br />
              このページは、働きながら増やしている間（資産形成中）の話です。退職後に取り崩していく時期は、考え方が別なので、ここでは扱いません。
            </S>

            <DataH2>あなたは、その落ち方に耐えられるか</DataH2>
            <P>
              暴落に耐えられずに売ってしまうのは、気持ちが弱いからではありません。持っている配分が、自分の<b>リスク許容度</b>
              （どこまで値下がりしても、売らずにいられるか）を超えているからです。
            </P>
            <P>
              最初は合っていた配分でも、<Mark>放っておくと、知らないうちに超えてしまう</Mark>ことがあります。
            </P>
            <DataRiskCta page="rebalance" />

            <DataH2>株が少ない人も、放っておくと増えていく</DataH2>
            <P>
              「自分は株が少ないから関係ない」とは言えません。20年間リバランスを一切しなかったとき、株の割合はここまで上がりました。
            </P>
            <div className="mb-3">
              {SHARE_ROWS.map((r) => (
                <p key={r.label} className="mb-3 leading-[1.5]">
                  <b>{r.label}</b>
                  <span className="flex items-center gap-2 mt-[2px]">
                    <i
                      aria-hidden="true"
                      className="flex-none h-5 rounded-r bg-[#155dfc]"
                      style={{ width: `${r.width}%` }}
                    />
                    <em className="not-italic font-extrabold">{r.pct}%</em>
                  </span>
                </p>
              ))}
            </div>
            <S>1971年1月から2006年11月まで、始める月を1か月ずつずらして全部計算した（431通り）、真ん中の値。</S>

            <DataH2>リバランスは、増やすためではなく、続けるためにする</DataH2>
            <P>
              増えたお金がさらに増える「複利」は、10年、20年と続けた後半にいちばん効きます。だから、長く続けるなら、順番はこうなります。
            </P>
            <ol className="mb-[18px] pl-[1.4em] list-decimal marker:font-extrabold marker:text-[#155dfc]">
              <li className="mb-2 leading-[1.7]">
                リバランスで、<b>落ち方を小さくしておく</b>
              </li>
              <li className="mb-2 leading-[1.7]">
                感情のダメージが小さくなり、<b>暴落でも売らずにいやすくなる</b>
              </li>
              <li className="mb-2 leading-[1.7]">
                <b>複利がいちばん効く後半まで</b>、続けやすくなる
              </li>
            </ol>
            <P>
              そのかわり、増える額は減ります。それは、<Mark>途中で降りないための費用</Mark>だと考えると、分かりやすいと思います。
            </P>

            <DataH2>株と現金だけなら、年に1回で足りた</DataH2>
            <P>「年1回」と「半年に1回」を比べても、結果はほとんど同じでした。頻繁にやる必要はありません。</P>
            <P>
              ただし、これは<b>株と現金だけで持っている場合</b>の結果です。債券や金なども持っているなら、値動きの組み合わせが変わるので、
              <Mark>ちょうどいい間隔はポートフォリオの構成によって変わります</Mark>。
            </P>
            <P>戻し方は2つです。</P>
            <DotList
              items={[
                '増えた株を売って、現金に移す（課税される口座では、利益に税金がかかる）',
                '売らずに、毎月の積立を減った側に寄せる',
              ]}
            />
            <P>あわせて読む</P>
            <DotList
              items={[
                <Link key="a" to="/data/kabu-wariai-saiaku-geraku" className={link}>
                  株の割合ごとの過去最悪の下落
                </Link>,
                <Link key="b" to="/data/bouraku-yameta-tsuzuketa" className={link}>
                  暴落で積立をやめた人と続けた人
                </Link>,
              ]}
            />
            <DataRiskCta page="rebalance" />

            <h2 className="border-l-[6px] border-[#155dfc] pl-3 text-2xl font-bold leading-[1.45] mt-[52px] mb-3">
              よくある質問
            </h2>
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="text-[17px] font-bold mt-[22px] mb-1">{f.q}</h3>
                <P>{f.a}</P>
              </div>
            ))}

            <h2 className="border-l-[6px] border-[#155dfc] pl-3 text-2xl font-bold leading-[1.45] mt-[52px] mb-3">
              計算の前提
            </h2>
            <S>
              S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。株以外は利息0の現金。利息があれば、株の割合はこれより低くなる。税・手数料は含まない。月平均なので、日々の値で見るより下落が浅く出る。「リーマン級」は2007年6月から2009年3月の円建ての下落（−58.4%）を、今の株の金額に掛けたもの。2026年10・11月の配当は直前の値で延長。過去の結果であり、将来の成績を約束するものではありません。特定の割合や商品を勧めるものではありません。
            </S>
            <S>更新日：{UPDATED}</S>
          </div>
        </article>
      </Layout>
    </>
  )
}
