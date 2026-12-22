import { Link } from 'react-router-dom'
import { track } from '@vercel/analytics'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import HoldYearsChart from '../../components/data/HoldYearsChart'
import GrowthBars from '../../components/data/GrowthBars'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'

/**
 * データのページ2本目（FI_project #203、作り直し #226）。
 * 数字は集客/調査/2026-12-22_保有年数ごとの負けた割合_計算.md（検算一致）。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/hoyuu-nensuu-genponware'
const PUBLISHED = '2026-12-17'
const UPDATED = '2026-12-22'
const TITLE =
  '何年持てば元本割れしなかった？ S&P500 を1971年から全部の月で計算（一括・積立、円建て・ドル建て）'
const DESCRIPTION =
  '1971年以降の S&P500（円建て・配当込み）を、全部の月から始めて計算。1,000万円を一括で15年持つと、100人のうち負けた人は0人。毎月3万円の積立は15年でも5〜6人が負け、0人になるのは18年から。持つ年数を動かして見られる。'

const FAQ = [
  {
    q: 'S&P500 は何年持てば元本割れしない？',
    a: '1971年以降の円建て・配当込みでは、一括は15年以上、毎月の積立は18年以上で、元本割れした始め方が0でした。これからもそうなるとは限りません。',
  },
  {
    q: '10年持って負けた割合は？',
    a: '一括で8.2%、積立で7.4%でした（551通り）。',
  },
  {
    q: '積立と一括、どちらが負けにくい？',
    a: '10年ではほぼ同じ。15年では一括が0%、積立が5.5%でした。積立は、終わりのころの暴落に弱いためです。',
  },
]

const RISK_HREF = '/risk?utm_source=data&utm_medium=page&utm_content=hoyuu'
const RISK_LABEL = 'あなたは安定・バランス・成長のどれか。5分で診断する（無料・登録なし）→'

function RiskButton() {
  return (
    <div className="text-center py-6">
      <Link
        to={RISK_HREF}
        onClick={() => track('data_to_risk', { page: 'hoyuu' })}
        className="inline-block bg-blue-600 hover:bg-blue-700 text-white text-base md:text-lg font-bold px-8 py-4 rounded-lg transition-colors"
      >
        {RISK_LABEL}
      </Link>
    </div>
  )
}

const h2 = 'text-2xl md:text-3xl font-bold text-gray-800'
const link = 'text-blue-600 underline'

export default function HoyuuNensuuGenponwarePage() {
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
          { name: '何年持てば元本割れしなかったか' },
        ])}
      />
      <Layout>
        <article className="bg-white pt-12 md:pt-20 pb-12 md:pb-20">
          <div className="max-w-3xl mx-auto px-4 md:px-6 text-gray-700 leading-relaxed space-y-6 md:space-y-8">
            <header className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 leading-tight">
                15年持った人は、どの月に始めても負けていない
              </h1>
              <p className="text-sm text-gray-600">
                何年持てば元本割れしなかった？ S&amp;P500 を1971年から全部の月で計算（円建て・配当込み）
              </p>
              <p className="text-sm text-gray-500">更新日：{UPDATED}</p>
            </header>

            <section className="space-y-4">
              <p>
                1,000万円をまとめて買った場合、1年後には<b>100人のうち30人</b>が負けていました。10年では8人。そして15年持つと、<b>0人</b>になりました。いつ始めたかの運は、持つ年数が長いほど小さくなっていたのです。
              </p>
              <HoldYearsChart />
              <p>
                15年持てるかどうかは、途中の暴落で売らずにいられるかどうかで決まります。自分に合う持ち方を、先に確かめておきませんか。
              </p>
              <RiskButton />
            </section>

            <section className="space-y-3">
              <h2 className={h2}>積立は、15年でもまだ負けた人がいた</h2>
              <p>
                1,000万円をまとめて買った人は、15年で負けが0になりました。ところが<b>毎月の積立では、15年でも100人のうち5〜6人が負けています</b>。0になったのは18年からです。
              </p>
              <p>
                いちばん悪かったのは、1994年4月に始めた人。15年で入れた540万円が、<b>449万円</b>になりました。終わりのころに、リーマン・ショックが来たからです。積立は、終わりに近いほど入れたお金が多くなるので、そこで暴落が来ると大きく減ります。
              </p>
              <p>だから、使う時期が近づいたら配分をどう変えるかを、先に決めておく必要があります。</p>
            </section>

            <section className="space-y-3">
              <h2 className={h2}>増えるのは、後半だった</h2>
              <p>毎月3万円を積み立てた人の、真ん中の金額です。</p>
              <GrowthBars />
              <p>
                最初の10年で増えたのは281万円。ところが30年では4,237万円です。<b>負けなくなるのが15年から18年。大きく増えるのは、その先</b>でした。複利がいちばん効く「後半」まで居続けることに、意味があります。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className={h2}>どの15年にも、暴落は来ていた</h2>
              <p>
                1971年からの約56年で、15%以上の下落は12回。およそ4〜5年に1回です。暴落に一度もあわずに済んだ15年は、<b>1つもありません</b>。負けが0人になった「15年持った人」も、全員が暴落の中を通っています。
              </p>
              <p>
                続けるのがいちばん難しくなるのは、その暴落の最中です。やめた人と続けた人の差は
                <Link to="/data/bouraku-yameta-tsuzuketa" className={link}>
                  暴落で積立をやめた人と続けた人
                </Link>
                、戻るまでの年数は
                <Link to="/data/bouraku-kaifuku-nannen" className={link}>
                  暴落から元に戻るまで何年
                </Link>
                にまとめました。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className={h2}>「50代からでは遅い？」</h2>
              <p>
                51歳なら、15年後は66歳、20年後は71歳です。遅いかどうかを決めるのは、年齢ではありません。<b>15年使わないお金が、いくらあるか</b>です。だから、すぐ使うお金と、15年以上使わないお金を先に分けておきます。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className={h2}>「アメリカ株だからでは？」</h2>
              <p>
                そのとおりで、これは大きく伸びた市場の結果です。日本株（日経平均）は、1989年末の高値を超えるまで約34年かかりました（2024年2月。配当を含まない株価）。15年持てば必ず負けない、という約束ではありません。だから、1つの国に頼らずに分けて持ち、続けられる配分にしておくことが大事になります。
              </p>
              <RiskButton />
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
                S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。1971年1月〜2026年11月で、始める月を1か月ずつずらした（1年なら659通り、15年なら491通り、30年なら311通り）。期間が重なっているので、別々の結果がこの数だけあるわけではない。税・手数料は含まない。2026年10・11月の配当は直前の値で延長。過去の結果であり、将来の成績を約束するものではありません。
              </p>
            </section>

            <p>
              関連：
              <Link to="/data/kabu-wariai-saiaku-geraku" className={link}>
                株の割合ごとの過去最悪の下落
              </Link>
              ／
              <Link to="/data/ikkatsu-tsumitate-dotchi" className={link}>
                一括と積立、どっちが勝った？
              </Link>
            </p>
          </div>
        </article>
      </Layout>
    </>
  )
}
