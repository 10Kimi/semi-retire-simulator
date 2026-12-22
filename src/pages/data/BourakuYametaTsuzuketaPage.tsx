import { Link } from 'react-router-dom'
import { track } from '@vercel/analytics'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import LazyYouTube from '../../components/seo/LazyYouTube'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'

/**
 * データのページ1本目（FI_project #202、第2版 #223）。
 * 数字は集客/調査/2026-12-22_同じ月に始めてやめた人と続けた人_計算.md（検算一致）。
 * ブラウザでは計算しない。全員が2000年1月に始め、毎月3万円、円建て・配当込み。
 */

const PATH = '/data/bouraku-yameta-tsuzuketa'
const PUBLISHED = '2026-12-17'
const UPDATED = '2026-12-22'
const TITLE = '暴落で積立をやめた人と続けた人 ― 27年で205万円と8,558万円の差（S&P500・円建て）'
const DESCRIPTION =
  '2000年1月から毎月3万円を S&P500 に積み立てた人。リーマンの底でやめると333万円が205万円、乗り越えて続けると969万円が8,558万円。ドットコム・リーマン・コロナの底でやめた人と比べた（円建て・配当込み）。'

type Row = {
  name: string
  period: string
  paid: string
  result: string
  ratio: string
  bold?: boolean
}

const ROWS: Row[] = [
  { name: 'ドットコムの底でやめた人', period: '約3年', paid: '114万円', result: '85万円', ratio: '0.75倍' },
  { name: 'リーマンの底でやめた人', period: '約9年', paid: '333万円', result: '205万円', ratio: '0.61倍' },
  { name: 'コロナの底でやめた人', period: '約20年', paid: '729万円', result: '1,783万円', ratio: '2.45倍' },
  { name: '全部乗り越えた人', period: '約27年', paid: '969万円', result: '8,558万円', ratio: '8.83倍', bold: true },
]

const FAQ = [
  {
    q: '暴落のとき、積立をやめた人はどうなった？',
    a: '2000年1月に始めた場合、ドットコムの底では0.75倍、リーマンの底では0.61倍で終わりました。コロナの底では2.45倍でしたが、続けた人は8.83倍です。',
  },
  {
    q: '暴落はあと何年で戻る？',
    a: '円建ての S&P500 では、ドットコム6.6年、リーマン5.9年、コロナ0.5年でした。次がどうなるかは分かりません。',
  },
  {
    q: '積立は何年くらいで増え始めた？',
    a: '2000年1月に始めた場合、2012年7月までは入れたお金を下回る月がありました。',
  },
  {
    q: '2007年10月の高値から始めていたら？',
    a: 'リーマンの底でやめた人は0.68倍、2026年11月まで続けた人は4.41倍でした（ドル建て・配当込み、入れたお金に対して）。',
  },
]

const RISK_HREF = '/risk?utm_source=data&utm_medium=page&utm_content=bouraku'

function RiskButton({ label }: { label: string }) {
  return (
    <div className="text-center py-6">
      <Link
        to={RISK_HREF}
        onClick={() => track('data_to_risk', { page: 'bouraku' })}
        className="inline-block bg-blue-600 hover:bg-blue-700 text-white text-base md:text-lg font-bold px-8 py-4 rounded-lg transition-colors"
      >
        {label}
      </Link>
    </div>
  )
}

function DataTable() {
  const th = 'border border-gray-300 px-2 md:px-3 py-2 whitespace-nowrap'
  const td = 'border border-gray-300 px-2 md:px-3 py-2 whitespace-nowrap'
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs md:text-base border-collapse">
        <caption className="sr-only">暴落の底でやめた人と、続けた人（2000年1月から毎月3万円、円建て）</caption>
        <thead>
          <tr className="bg-gray-100 text-left">
            <th className={th}></th>
            <th className={th}>続けた期間</th>
            <th className={th}>入れたお金</th>
            <th className={th}>結果</th>
            <th className={th}>倍率</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((r) => (
            <tr key={r.name} className={r.bold ? 'font-bold' : ''}>
              <th scope="row" className="border border-gray-300 px-2 md:px-3 py-2 text-left font-[inherit]">
                {r.name}
              </th>
              <td className={td}>{r.period}</td>
              <td className={td}>{r.paid}</td>
              <td className={td}>{r.result}</td>
              <td className={td}>{r.ratio}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function BourakuYametaTsuzuketaPage() {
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
          { name: '暴落で積立をやめた人と続けた人' },
        ])}
      />
      <Layout>
        <article className="bg-white pt-12 md:pt-20 pb-12 md:pb-20">
          <div className="max-w-3xl mx-auto px-4 md:px-6 text-gray-700 leading-relaxed space-y-6 md:space-y-8">
            <header className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 leading-tight">
                長期投資の最大のリスクは、暴落時の自分
              </h1>
              <p className="text-lg text-gray-600">
                暴落で積立をやめた人と続けた人 ― 27年で205万円と8,558万円の差（S&amp;P500・円建て）
              </p>
              <p className="text-sm text-gray-500">更新日：{UPDATED}</p>
            </header>

            <section className="space-y-4">
              <p>
                2000年1月から、毎月3万円ずつ S&amp;P500 を積み立てたとします。リーマン・ショックの底で怖くなってやめた人は、
                <strong> 333万円が205万円 </strong>
                になって終わりました。すべての暴落を乗り越えて続けた人は、
                <strong> 969万円が8,558万円 </strong>
                になっています（2026年11月、円建て・配当込み）。
              </p>
              <p>
                ただ、暴落を乗り越えること自体が目的ではありません。増えたお金の約8割は、最後の約7年で生まれました。
                <strong>複利がいちばん効く「後半」まで居続けるために、暴落を越える必要がある</strong>のです。
              </p>
              <RiskButton label="あなたは安定・バランス・成長のどれか。5分で診断する（無料・登録なし）→" />
              <LazyYouTube
                videoId="nR6I8oV0Eow"
                title="暴落で積立をやめた人と、続けた人｜複利が効く「後半」まで続けるために"
                durationLabel="2分"
                posterText="暴落を乗り越えるのは、複利が効く「後半」まで、続けるため"
                onPlay={() => track('data_video_play', { page: 'bouraku' })}
              />
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">やめた人と、続けた人</h2>
              <DataTable />
              <p className="text-sm text-gray-600">
                全員が2000年1月に始め、毎月3万円。やめた人は底の月に全部売り、積立も止めて、あとは現金のまま。
              </p>
              <p>
                コロナでやめた人も、2倍以上にはなりました。でも、続けた人との差は約6,800万円です。入れたお金の差は240万円しかありません。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                13年たっても、ほとんど増えていなかった
              </h2>
              <p>
                続けた人も、ずっと順調だったわけではありません。13年たった2012年12月の時点で、468万円が522万円。約27年（323か月）のうち89か月は、入れたお金を下回っていました。
              </p>
              <p>8,558万円は、その先まで続けた人の数字です。</p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                増えたお金の約8割は、最後の約7年
              </h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>最初の20年（2000〜2019年）で増えた分：1,424万円</li>
                <li>そのあとの約7年（2020〜2026年11月）で増えた分：6,165万円</li>
              </ul>
              <p>
                複利は、最初は小さく、後半に大きくなります。この約7年は、米国株の好調と円安も重なりました。投資家のウォーレン・バフェットも、資産の9割以上は65歳を過ぎてから増えたものでした（Barron's の分析による推計）。
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">
                売った人が、弱かったのではない
              </h2>
              <p>
                持っていた配分が、その人の耐えられる幅を超えていたのです。リーマンのとき、株100%の下落は −58.4%。株6割・現金4割なら −39.8% でした。後半まで居続けられるかは、始める前の配分でかなり決まります。くわしくは
                <Link to="/data/kabu-wariai-saiaku-geraku" className="text-blue-600 underline">
                  株の割合ごとの、過去最悪の下落
                </Link>
                へ。
              </p>
              <RiskButton label="あなたは安定・バランス・成長のどれか。5分で診断する（無料・登録なし）→" />
            </section>

            <section className="space-y-3">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">「アメリカ株だからでは？」</h2>
              <p>
                そのとおりで、後から見て伸びた市場だけを選ぶと、都合のいい例になります。日本株（日経平均）は、1989年末の高値を超えるまで約34年かかりました（2024年2月。配当を含まない株価）。だから「何を持つか」の前に「暴落でも持ち続けられる配分か」が大事になります。
              </p>
            </section>

            <section className="space-y-4">
              <h2 className="text-2xl md:text-3xl font-bold text-gray-800">よくある質問</h2>
              {FAQ.map((f) => (
                <div key={f.q}>
                  <h3 className="font-bold text-gray-800">{f.q}</h3>
                  <p>{f.a}</p>
                </div>
              ))}
            </section>

            <p>
              関連：
              <Link to="/data/hoyuu-nensuu-genponware" className="text-blue-600 underline">
                何年持てば元本割れしなかったか
              </Link>
              ／
              <Link to="/data/bouraku-kaifuku-nannen" className="text-blue-600 underline">
                暴落から元に戻るまで何年
              </Link>
              ／
              <Link to="/data/saikou-no-tsuki-nogasu" className="text-blue-600 underline">
                上がった月を逃すとどうなるか
              </Link>
              ／
              <Link to="/data/endaka-beikokukabu" className="text-blue-600 underline">
                円高で米国株はどれだけ減ったか
              </Link>
              ／
              <Link to="/data/kabu-wariai-saiaku-geraku" className="text-blue-600 underline">
                株の割合ごとの過去最悪の下落
              </Link>
              ／
              <Link to="/data/ikkatsu-tsumitate-dotchi" className="text-blue-600 underline">
                一括と積立、どっちが勝った？
              </Link>
            </p>

            <section className="space-y-2 border-t border-gray-200 pt-6">
              <h2 className="text-lg font-bold text-gray-800">計算の前提</h2>
              <p className="text-sm text-gray-600">
                S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。日々の終値で見るより下落が浅く出る。税・手数料は含まない。2026年10・11月の配当は直前の値で延長。株6割・現金4割は毎月元の割合に戻した場合（現金の利息0）。過去の結果であり、将来の成績を約束するものではありません。
              </p>
              <p className="text-sm text-gray-600">更新日：{UPDATED}</p>
            </section>
          </div>
        </article>
      </Layout>
    </>
  )
}
