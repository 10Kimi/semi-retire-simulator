import { Link } from 'react-router-dom'
import { DataRiskCta } from './DataRiskCta'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { Conclusion, DataH2, DataHero, DotList, Mark } from '../../components/data/DataParts'
import { AgeBand, HBars, SP, SS } from '../../components/data/SlimParts'
import HoldDots from '../../components/data/HoldDots'
import CrashWindow from '../../components/data/CrashWindow'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'
import { GROWTH } from './holdYears'

/**
 * データのページ2本目（FI_project #203、作り直し #226 → 文を減らして図で分かる形に #232）。
 * 見本は 集客/下書き/データのページ2_見本.html（文・数字・色・図の動きは見本のとおり）。
 * 数字は集客/調査/2026-12-22_保有年数ごとの負けた割合_計算.md（検算一致）。
 * ブラウザでは計算しない。元の指数の値（価格の列）は載せない。
 */

const PATH = '/data/hoyuu-nensuu-genponware'
const PUBLISHED = '2026-12-17'
const UPDATED = '2026-12-23'
const TITLE =
  '15年持てば、本当に負けない？ 何年持てば元本割れしなかったか S&P500 を1971年から全部の月で計算（一括・積立、円建て・ドル建て）'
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

const link = 'text-[#155dfc] underline'
const man = (n: number) => `${n.toLocaleString('ja-JP')}万円`
const MAX_MEDIAN = Math.max(...GROWTH.map((g) => g.median))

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
        <article className="bg-white pb-12 md:pb-20 overflow-x-clip text-slate-900 text-[17px] leading-[1.8]">
          <DataHero
            lead="15年持てば、"
            question="本当に負けない？"
            sub="何年持てば、元本割れしなくなるのか"
            note="S&P500・円建て・配当込み、1971年から全部の月で計算"
          />
          <div className="max-w-3xl mx-auto px-[18px] md:px-6 pt-9">
            <SP>買う月を1か月ずつずらして、全部計算しました。</SP>
            <Conclusion
              slim
              items={[
                <b key="1">まとめて買うなら、本当だった</b>,
                <>
                  毎月の積立は、<b>15年でもまだ負けた人がいた</b>
                </>,
                <>
                  どの15年にも、<b>暴落は来ていた</b>
                </>,
                <>
                  <Mark>売らずに続けられるか</Mark>が、一番のポイント
                </>,
              ]}
            />

            <DataH2 slim>1. まとめて買うと、15年で負けが0に</DataH2>
            <SP>
              100人のうち、<b className="text-[#c81e1e]">赤い人</b>が元本割れです。
            </SP>
            <HoldDots mode="lump" ariaLabel="まとめて買った100人のうち、元本割れした人数" />

            <DataH2 slim>2. 積立は、18年かかった</DataH2>
            <SP>毎月同じ額を積み立てた100人です。</SP>
            <HoldDots mode="dca" ariaLabel="毎月積み立てた100人のうち、元本割れした人数" />
            <SP>
              積立は、終わりに近いほど、たまったお金が大きくなります。<Mark>そこで暴落が来ると、大きく減る</Mark>からです。
            </SP>

            <DataH2 slim>3. 暴落のない15年は、1つもない</DataH2>
            <CrashWindow />
            <SS>赤い点＝15%以上の下落（12回、始まった年）。青い枠＝15年。</SS>
            <SP>
              15年で負けなかったのは、<Mark>暴落の中でも、売らずに続けた場合</Mark>です。
            </SP>

            <DataH2 slim>4. 退職が近い人ほど、待てる時間が短い</DataH2>
            <AgeBand
              rows={[
                { label: '35歳で始めて15年', startAge: 35, years: 15 },
                { label: '51歳で始めて15年', startAge: 51, years: 15, bad: true, labelRight: 18.7 },
              ]}
            />
            <SP>50代からでは遅い、ということではありません。先にやることは2つです。</SP>
            <ol className="mt-2 mb-6 pl-[1.4em] list-decimal marker:font-extrabold marker:text-[#155dfc]">
              <li className="mb-[10px] leading-[1.7]">
                <b>先に使うお金を別にする</b>
                <br />
                生活費の備えと、数年以内に使う教育費・車など
              </li>
              <li className="mb-[10px] leading-[1.7]">
                投資は、<Mark>残ったお金だけで</Mark>
              </li>
            </ol>
            <SS>
              働きながら増やしている間（資産形成中）の話です。退職後の取り崩しは考え方が別なので、ここでは扱いません。
            </SS>

            <DataH2 slim>大きく増えるのは、後半</DataH2>
            <SP>毎月3万円の積立を始めて、10年後・20年後・30年後にいくらになったか。</SP>
            <HBars
              rows={GROWTH.map((g) => ({
                name: g.years === 10 ? '始めて10年後' : `${g.years}年後`,
                sub: `入れたお金 ${man(g.invested)}`,
                value: man(g.median),
                width: (g.median / MAX_MEDIAN) * 100,
              }))}
            />
            <SS>始める月をずらした全員の、真ん中の成績。</SS>

            <DataH2 slim>あなたは、売らずに続けられるか</DataH2>
            <SP>途中で売ってしまうのは、気持ちが弱いからではありません。</SP>
            <SP>
              持っている配分が、自分の<b>リスク許容度</b>（どこまで値下がりしても、売らずにいられるか）を超えているからです。
            </SP>
            <SP>資産を運用するのは、<b>波のあるジェットコースターに乗る</b>ようなものです。</SP>
            <DataRiskCta page="hoyuu" />

            <DataH2 slim>「アメリカ株だからでは？」</DataH2>
            <SP>
              そのとおりです。日本株は、1989年末の高値を超えるまで<b>約34年</b>かかりました。
            </SP>
            <SP>だから、1つの国に頼らず、分けて持つことも大事です。</SP>
            <SS>日経平均、2024年2月に更新。配当を含まない株価。</SS>
            <SP>
              <b>あわせて読む</b>
            </SP>
            <DotList
              slim
              items={[
                <Link key="a" to="/data/bouraku-kaifuku-nannen" className={link}>
                  暴落したら、戻るまで何年？
                </Link>,
                <Link key="b" to="/data/bouraku-yameta-tsuzuketa" className={link}>
                  暴落で積立をやめた人と続けた人
                </Link>,
              ]}
            />
            <DataRiskCta page="hoyuu" />

            <DataH2 slim>よくある質問</DataH2>
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="text-[17px] font-bold mt-[22px] mb-1">{f.q}</h3>
                <SP>{f.a}</SP>
              </div>
            ))}

            <DataH2 slim>計算の前提</DataH2>
            <SS>
              S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。1971年1月〜2026年11月で、始める月を1か月ずつずらした（1年なら659通り、15年なら491通り、30年なら311通り）。期間が重なっているので、別々の結果がこの数だけあるわけではない。税・手数料は含まない。2026年10・11月の配当は直前の値で延長。過去の結果であり、将来の成績を約束するものではありません。
            </SS>
            <SS>更新日：{UPDATED}</SS>
          </div>
        </article>
      </Layout>
    </>
  )
}
