import { Link } from 'react-router-dom'
import { DataRiskCta } from './DataRiskCta'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import WariaiSlider from '../../components/data/WariaiSlider'
import EmotionWave from '../../components/data/EmotionWave'
import ValleyMountains from '../../components/data/ValleyMountains'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'
import { WARIAI } from './kabuWariai'

/**
 * データのページ6本目（FI_project #211、作り直し #229）。
 * 数字は集客/調査/2026-12-22_株の割合ごとのリーマンの谷_計算.md の計算済みの値（検査役が別に計算し直して全項目一致）。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/kabu-wariai-saiaku-geraku'
const PUBLISHED = '2026-12-19'
const UPDATED = '2026-12-22'
const TITLE =
  '株が何割なら、リーマンで何%下がった？ 株100%は−58%、半分なら−34%、2割なら−15%（S&P500・円建て・配当込み・1971〜2026年）'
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

const RATIOS = [100, 90, 80, 70, 60, 50, 40, 30, 20, 10, 0]
const man = (n: number) => `${n.toLocaleString('ja-JP')}万円`

const h2 = 'text-2xl md:text-3xl font-bold text-gray-800'
const link = 'text-blue-600 underline'
const cell = 'border-b border-gray-200 px-1 py-2 text-right leading-snug'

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
        <article className="bg-white pt-12 md:pt-20 pb-12 md:pb-20">
          <div className="max-w-3xl mx-auto px-4 md:px-6 text-gray-700 leading-relaxed space-y-6 md:space-y-8">
            <header className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 leading-tight">
                リーマン前の1,000万円。株100%で売った人は416万円、株5割で続けた人は3,237万円
              </h1>
              <p className="text-sm text-gray-600">
                株が何割なら、リーマンで何%下がった？ 株の割合ごとに計算（S&amp;P500と現金・円建て・配当込み）
              </p>
              <p className="text-sm text-gray-500">更新日：{UPDATED}</p>
            </header>

            <section className="space-y-4">
              <p>
                リーマン・ショックの直前、2007年6月に<b>1,000万円</b>を持っていた人が、2人いたとします。株は、どちらも米国株（S&amp;P500）です。
              </p>
              <p>
                1人は、全部を株で持っていました。2009年3月に<b>416万円</b>まで減り、怖くなって売りました。もう1人は、株を半分、残りを現金で持っていました。658万円まで減りましたが、売らずに続け、2026年11月に<b>3,237万円</b>になっています。
              </p>
              <p>
                たくさん増える持ち方より、<b>途中で売らずにいられる持ち方</b>のほうが、多く残ることがあるのです。
              </p>
              <WariaiSlider />
              <p>
                暴落に耐えられずに売ってしまうのは、気持ちが弱いからではありません。持っている配分が、自分の<strong>リスク許容度</strong>（どこまで値下がりしても、売らずにいられるか）を超えているからです。
              </p>
              <DataRiskCta page="wariai" />
            </section>

            <section className="space-y-3">
              <h2 className={h2}>株を減らすと、減る額は小さくなる。でも、増える額も減る</h2>
              <p>リーマンの直前に1,000万円を持っていた場合の、全部の割合です。</p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm md:text-base border-collapse tabular-nums">
                  <caption className="sr-only">
                    株の割合ごとの、リーマンの底（2009年3月）の金額、2026年11月の金額、15%以上の下落の回数（円建て）
                  </caption>
                  <thead>
                    <tr className="text-xs md:text-sm text-slate-600 align-bottom">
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
                    {RATIOS.map((r) => {
                      const d = WARIAI[r]
                      return (
                        <tr key={r} className={r === 50 ? 'bg-blue-50' : ''}>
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
              <p className="text-sm text-gray-600">
                「回数」は、1971年1月〜2026年11月の約56年で、それまでの最高額から15%以上減った回数。
              </p>
              <p>
                株2割なら、15%以上の下落は約56年で1回だけ。株100%では12回です。ただ、今の金額は1,627万円と9,054万円で、5倍以上の差がつきました。
              </p>
              <p>
                416万円を見ても売らずにいられる人と、658万円が限界の人では、合う割合が違います。<b>先に決めるのは、株の割合ではなく、いくらまで減っても売らずにいられるか</b>です。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className={h2}>「15%以上の下落」は、感情のジェットコースター</h2>
              <p>表のいちばん右の「回数」は、ただの数字ではありません。1回ごとに、気持ちはこう動きます。</p>
              <EmotionWave />
              <p>
                上がると、もっと買いたくなる。下がると、もう売りたくなる。気持ちのとおりに動くと、<b>いちばん高い所で買って、いちばん安い所で売る</b>ことになります。
              </p>
              <p>
                これは、意志が弱いからではありません。残高が大きく減れば、多くの人がこうなります。<b>長期投資をいちばん難しくしているのは、銘柄選びではなく、この感情の上下</b>です。
              </p>
              <h3 className="text-lg font-bold text-gray-800 pt-2">このジェットコースターに、何回乗るか</h3>
              <p>
                1971年からの約56年に、本当にあった上下です。線が下にあるほど、それまでの最高額から減っていた時期です。赤い点が、15%以上の下落の底です。
              </p>
              <ValleyMountains />
              <p>
                株100%の人は、4〜5年に1回、これに乗ってきました。相場の上下は、だれにも止められません。でも、<b>乗る回数と、落ちる高さは、株の割合で先に選べます</b>。それが、リスク許容度に合わせて持つ、ということです。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className={h2}>株を減らしても、待つ時間は短くならない</h2>
              <p>
                意外だったのは、元の1,000万円に戻るまでの年数です。株1割の人も、株100%の人も、<b>5.8〜5.9年</b>でほとんど同じでした。
              </p>
              <p>
                リーマンのときは、株を減らして小さくなったのは減る額だけで、待つ長さは変わりませんでした。だから、「6年近く、その金額を見続けても売らずにいられるか」で割合を決めておく必要があります。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className={h2}>「じゃあ、現金を多めにしておけば安心？」</h2>
              <p>株と現金だけでも、減る額は小さくできます。いちばん簡単な守り方です。</p>
              <p>
                では、全部を現金で持っていれば無傷だったのでしょうか。残高は減りません。でも、買える物は減っていました。2020年からの5年で物価は約12%上がり、<b>現金の値打ちは約11%減りました</b>。残高は変わらないので気づきにくい損です。
              </p>
              <p>
                守りを厚くするほど、この「増えないお金」が大きくなります。だから、守りを現金だけに任せず、債券や金なども使って配分を作る、という考え方があります。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className={h2}>後半まで続けられる割合を選ぶ</h2>
              <p>
                暴落を乗り越えること自体が、目的ではありません。増えたお金がさらに増える「複利」は、10年、20年と続けた<b>後半</b>にいちばん効きます。そこまで居続けることが目的です。416万円で売った人には、そのあとの伸びは来ませんでした。
              </p>
              <p>
                積立で同じことが起きた例は
                <Link to="/data/bouraku-yameta-tsuzuketa" className={link}>
                  暴落で積立をやめた人と続けた人
                </Link>
                、決めた割合を放っておくとどうなるかは
                <Link to="/data/rebalance-shinai" className={link}>
                  リバランスしないとどうなる？
                </Link>
                にまとめました。
              </p>
              <DataRiskCta page="wariai" />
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
                S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。株以外は現金（利息0）で、毎月の終わりに元の割合に戻した。月平均なので、日々の値で見るより下落が浅く出る。預金の利息、税・手数料は含まない。2026年10・11月の配当は直前の値で延長。最近の金額は、米国株の好調と円安で大きく出ている。物価は世界銀行の消費者物価指数（年平均、2020年と2025年）。416万円の人は、売ったあと現金のままの場合。過去の結果であり、将来の成績を約束するものではありません。
              </p>
            </section>

            <p>
              関連：
              <Link to="/data/bouraku-kaifuku-nannen" className={link}>
                暴落から元に戻るまで何年
              </Link>
              ／
              <Link to="/data/hoyuu-nensuu-genponware" className={link}>
                何年持てば元本割れしなかったか
              </Link>
            </p>
          </div>
        </article>
      </Layout>
    </>
  )
}
