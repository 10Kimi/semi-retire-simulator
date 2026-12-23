import { Link } from 'react-router-dom'
import { track } from '@vercel/analytics'
import { DataRiskCta } from './DataRiskCta'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import LazyYouTube from '../../components/seo/LazyYouTube'
import { Conclusion, DataH2, DataHero, DotList, Mark } from '../../components/data/DataParts'
import { FeeTable, Fold, SP, SS } from '../../components/data/SlimParts'
import { FourRides } from '../../components/data/RideFigures'
import { KeepStopLines, Snowballs } from '../../components/data/YametaFigures'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'

/**
 * データのページ1本目（FI_project #202、第2版 #223、共通メッセージの形に作り直し #234）。
 * 見本は 集客/下書き/データのページ1_見本.html（文・数字・色・余白・図の動きは見本のとおり）。
 * 数字は集客/調査/2026-12-22_同じ月に始めてやめた人と続けた人_計算.md（検算一致）。増えた額＝残高−入れたお金。
 * ブラウザでは計算しない。全員が2000年1月に始め、毎月3万円、円建て・配当込み。
 */

const PATH = '/data/bouraku-yameta-tsuzuketa'
const PUBLISHED = '2026-12-17'
const UPDATED = '2026-12-23'
const TITLE =
  '暴落したら、積立は止める？続ける？降りた人は205万円、続けた人は8,558万円：揺れは入場料（S&P500・円建て・毎月3万円・2000年1月〜）'
const DESCRIPTION =
  '2000年1月から毎月3万円を S&P500 に積み立てた人。リーマンの底で降りると333万円が205万円、乗り続けると969万円が8,558万円。増えたお金は後半に雪だるまのように大きくなった。揺れは入場料と考え、自分が耐えられる揺れを選ぶ話（円建て・配当込み）。'

const FAQ = [
  {
    q: '暴落のとき、積立をやめた人はどうなった？',
    a: '2000年1月に始めた場合、ドットコムの底では0.75倍、リーマンの底では約0.6倍で終わりました。コロナの底では2.45倍でしたが、続けた人は8.83倍です。',
  },
  {
    q: '暴落はあと何年で戻る？',
    a: '円建ての S&P500 では、ドットコム6.6年、リーマン5.9年、コロナ0.5年でした。次がどうなるかは分かりません。',
  },
  {
    q: '積立は何年くらいで増え始めた？',
    a: '2000年1月に始めた場合、2012年7月までは入れたお金を下回る月がありました。',
  },
]

const link = 'text-[#155dfc] underline'
const GRAYTEXT = 'text-[#5b6675]'

/** 入れたお金と結果の表（折りたたみの中） */
const RESULTS = [
  { name: 'ドットコムの底で降りた', sub: '約3年', paid: '114万円', result: '85万円' },
  { name: 'リーマンの底で降りた', sub: '約9年', paid: '333万円', result: '205万円' },
  { name: 'コロナの底で降りた', sub: '約20年', paid: '729万円', result: '1,783万円' },
  { name: '乗り続けた', sub: '約27年', paid: '969万円', result: '8,558万円', hi: true },
]

function ResultTable() {
  const cell = 'py-[10px] px-1 border-b border-slate-200 align-top leading-[1.5] text-[15px]'
  return (
    <table className="w-full border-collapse tabular-nums">
      <thead>
        <tr>
          <th className={`${cell} text-left`}></th>
          <th className={`${cell} text-right`}>
            入れた
            <br />
            お金
          </th>
          <th className={`${cell} text-right`}>結果</th>
        </tr>
      </thead>
      <tbody>
        {RESULTS.map((r) => (
          <tr key={r.name} className={r.hi ? 'bg-[#eaf1ff]' : ''}>
            <th className={`${cell} text-left font-normal`}>
              {r.name}
              <br />
              <span className={`text-sm ${GRAYTEXT}`}>{r.sub}</span>
            </th>
            <td className={`${cell} text-right font-bold`}>{r.paid}</td>
            <td className={`${cell} text-right font-bold`}>{r.result}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** 入場料の表：乗らなかった人・降りた人・乗り続けた人 */
function EntryFeeTable() {
  const cell = 'py-4 px-[6px] border-b border-slate-200 text-center align-middle leading-[1.5] text-base'
  return (
    <table className="w-full border-collapse my-7 mb-9">
      <thead>
        <tr>
          <th className={`${cell} text-left`}></th>
          <th className={`${cell} font-bold`}>入場料</th>
          <th className={`${cell} font-bold`}>後半の果実</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <th className={`${cell} text-left font-normal`}>乗らなかった人</th>
          <td className={`${cell} text-[#94a3b8]`}>払わない</td>
          <td className={`${cell} text-[#94a3b8]`}>なし</td>
        </tr>
        <tr>
          <th className={`${cell} text-left font-normal`}>途中で降りた人</th>
          <td className={`${cell} font-bold`}>払った</td>
          <td className={`${cell} font-bold text-[#c81e1e]`}>取り逃した</td>
        </tr>
        <tr className="bg-[#eaf1ff]">
          <th className={`${cell} text-left font-normal`}>乗り続けた人</th>
          <td className={`${cell} font-bold`}>払った</td>
          <td className={`${cell} font-bold text-[#155dfc]`}>受け取った</td>
        </tr>
      </tbody>
    </table>
  )
}

/** 横の棒：入れたお金（灰色）と残高（青）。width は最長（約27年後の残高）を 100 とした % */
type Pair = { title: string; date: string; paid: string; paidW: number; bal: string; balW: number }
function PairBars({ item }: { item: Pair }) {
  return (
    <div className="mb-8">
      <div>
        <b className="text-[19px]">{item.title}</b> <span className={`text-sm ${GRAYTEXT}`}>{item.date}</span>
      </div>
      <div className="flex justify-between text-[15px] mt-2">
        <span>入れたお金</span>
        <b className="text-slate-600 tabular-nums">{item.paid}</b>
      </div>
      <div className="h-4 rounded-[3px] bg-slate-300" style={{ width: `${item.paidW}%` }} />
      <div className="flex justify-between text-[15px] mt-2">
        <span>残高</span>
        <b className="text-[#155dfc] tabular-nums">{item.bal}</b>
      </div>
      <div className="h-4 rounded-[3px] bg-[#155dfc]" style={{ width: `${item.balW}%` }} />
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
          { name: '暴落したら、積立は止める？続ける？' },
        ])}
      />
      <Layout>
        <article className="bg-white pb-12 md:pb-20 overflow-x-clip text-slate-900 text-[17px] leading-[1.8]">
          <DataHero
            lead="暴落したら、積立は"
            question="止める？続ける？"
            sub="途中で降りた人と、乗り続けた人のその後"
            note="S&P500・円建て・配当込み、毎月3万円の積立で計算"
          />
          <div className="max-w-3xl mx-auto px-[18px] md:px-6 pt-9">
            <SP>
              資産を運用するのは、<b>波のあるジェットコースターに乗る</b>ことです。
            </SP>
            <SP>
              その揺れは、避けて通れません。いわば、<b>入場料</b>です。
            </SP>
            <Conclusion
              slim
              items={[
                <>
                  途中で降りると、入場料を払ったのに、<b>そのあとの大きな果実を取り逃す</b>
                </>,
                <>
                  続けた人のお金は、<b>雪だるまのように、後半に大きく増えた</b>
                </>,
                <>
                  どれくらい揺れるかは、<b>株の割合で選べる</b>
                </>,
                <>
                  だから、<Mark>自分が耐えられる揺れ</Mark>を、先に選んでおく
                </>,
              ]}
            />

            <DataH2 slim>1. 降りた人と、乗り続けた人</DataH2>
            <SP>全員が、2000年1月から毎月3万円を積み立てました。</SP>
            <KeepStopLines />
            <SP>
              リーマンとコロナの底で降りた人の線は、そこで横ばいに。<Mark>そのあとの上りには、もう乗れません</Mark>。
            </SP>
            <Fold summary="入れたお金と結果を見る">
              <ResultTable />
            </Fold>
            <SS>降りた人は、暴落の底で全部売り、積立も止めて、そのあと現金のまま。2026年11月まで。</SS>
            <div className="mb-8">
              <LazyYouTube
                videoId="nR6I8oV0Eow"
                title="暴落で積立をやめた人と、続けた人｜複利が効く「後半」まで続けるために"
                durationLabel="2分"
                posterText="暴落を乗り越えるのは、複利が効く「後半」まで、続けるため"
                onPlay={() => track('data_video_play', { page: 'bouraku' })}
              />
            </div>

            <DataH2 slim>2. 揺れは、罰金ではなく入場料</DataH2>
            <SP>
              暴落で残高が減ると、失敗して罰を受けたように感じます。でも、増やすために、だれもが払っている<b>入場料</b>
              だと考えると、見え方が変わります。
            </SP>
            <EntryFeeTable />
            <SP>
              <Mark>いちばんもったいないのは、払ったあとに降りること</Mark>です。
            </SP>
            <SS>
              「揺れは入場料」という考え方は、モーガン・ハウセル『サイコロジー・オブ・マネー』から。表の言葉は、上のグラフをもとにまとめたものです。
            </SS>

            <DataH2 slim>3. 13年間はほとんど増えず、そのあと大きく増えた</DataH2>
            <SP>
              <b>2000年1月に積立を始めて、一度もやめずに、毎月3万円を続けた人</b>のその後です。
            </SP>
            <SP>「入れたお金」は、自分で積み立てた合計。「残高」は、それが運用でいくらになったかです。</SP>
            <div className="my-8">
              <PairBars item={{ title: '始めて13年後', date: '2012年12月', paid: '468万円', paidW: 5.5, bal: '522万円', balW: 6.1 }} />
              <SP>13年続けても、増えたのは54万円だけ。ここで「やっても意味がない」と降りたくなります。</SP>
              <SP>
                でも、複利の威力が発揮されて、<Mark>大きく増えたのは、そのあと</Mark>でした。
              </SP>
              <PairBars item={{ title: '20年後', date: '2019年12月', paid: '720万円', paidW: 8.4, bal: '2,144万円', balW: 25.1 }} />
              <PairBars item={{ title: '約27年後', date: '2026年11月', paid: '969万円', paidW: 11.3, bal: '8,558万円', balW: 100 }} />
            </div>

            <DataH2 slim>4. 雪だるまは、後半に大きくなる</DataH2>
            <SP>
              <b>ここが、長期運用のいちばんの醍醐味です。</b>
            </SP>
            <SP>坂の上で、小さな雪玉を転がし始めます。最初は、いくら転がしても、少ししか大きくなりません。</SP>
            <SP>
              でも、玉が大きくなるほど、ひと転がりでくっつく雪が増えます。
              <b>増えたお金が、またお金を増やす。その増えた分が、また次を増やす。</b>これが<b>複利</b>です。
            </SP>
            <Snowballs />
            <SS>
              玉の大きさ＝残高。中の灰色＝自分で入れたお金。青い数字＝始めてから、そこまでに<b>増えた額</b>。
            </SS>
            <SP>
              最初の20年で増えたのは、1,424万円。そのあとの<b>たった約7年で、6,165万円</b>
              増えています。毎月の積立は、ずっと同じ3万円のままです。
            </SP>
            <SP>なぜ、こんなに違うのか。理由は2つあります。</SP>
            <SP>
              1つ目は、玉が大きくなっていたこと。同じ10%の値上がりでも、残高が522万円なら52万円、8,558万円なら<b>856万円</b>
              増えます。
            </SP>
            <SP>2つ目は、最後の約7年は、米国株の好調と円安が重なったことです。</SP>
            <SP>
              13年間、報われないように見えた時間は、むだではありませんでした。<b>雪玉の芯を、育てていた時間</b>
              だったのです。
            </SP>
            <SP>
              <Mark>途中で降りるのは、雪玉が大きくなる手前で、転がすのをやめること</Mark>です。
            </SP>
            <SS>
              玉が大きいほど、下がるときの額も大きくなります（残高8,558万円で10%下がれば、856万円減る）。だから次の「揺れの選び方」が大事です。
            </SS>

            <DataH2 slim>5. どれくらい揺れるかは、選べる</DataH2>
            <SP>
              揺れをなくすことはできません。でも、<b>どれくらい揺れる乗り物に乗るか</b>は、株の割合で選べます。リーマンのときの、いちばん落ちた大きさです。
            </SP>
            <FourRides />
            <SP>
              この期間の米国株では、株の割合が高いほど、揺れも果実も大きくなりました。でも、
              <Mark>払いきれずに降りたら、果実は受け取れません</Mark>。
            </SP>
            <SS>2007年6月に始めて、毎月、元の割合に戻した場合。</SS>

            <DataH2 slim>6. 乗り物は、途中で乗り換えていい</DataH2>
            <SP>
              10年、20年、30年の長い旅です。<b>あなたが耐えられる揺れも、途中で変わります。</b>
            </SP>
            <DotList
              slim
              items={['子どもが生まれた、教育費が増えた', '収入や仕事が変わった', '退職が近づいた']}
            />
            <SP>
              だから、旅の途中の手入れは<b>2つ</b>あります。
            </SP>
            <FeeTable />
            <SP>
              乗り換えは、降りることとは違います。<Mark>揺れを変えて、旅は続けます</Mark>。
            </SP>

            <DataH2 slim>あなたが払える入場料は、どれくらい？</DataH2>
            <SP>途中で売ってしまうのは、気持ちが弱いからではありません。</SP>
            <SP>
              持っている配分が、自分の<b>リスク許容度</b>（どこまで値下がりしても、売らずにいられるか）を超えているからです。
            </SP>
            <DataRiskCta page="bouraku" />

            <DataH2 slim>ほかの国の株でも、同じ？</DataH2>
            <SP>
              ここまでは、米国株の結果です。ほかの国でも同じとは限りません。日本株は、1989年末の高値を超えるまで<b>約34年</b>かかりました。
            </SP>
            <SP>入場料を払えば、必ず果実があるわけではありません。だから、1つの国に頼らず、分けて持つことも大事です。</SP>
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
                <Link key="b" to="/data/rebalance-shinai" className={link}>
                  リバランスって、本当に必要？
                </Link>,
              ]}
            />
            <DataRiskCta page="bouraku" />

            <DataH2 slim>よくある質問</DataH2>
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className="text-[17px] font-bold mt-[22px] mb-1">{f.q}</h3>
                <SP>{f.a}</SP>
              </div>
            ))}

            <DataH2 slim>計算の前提</DataH2>
            <SS>
              S&amp;P500（Robert Shiller のデータ、配当込み・月平均の価格）とドル円（FRB）から計算。日々の終値で見るより下落が浅く出る。税・手数料は含まない。2026年10・11月の配当は直前の値で延長。過去の結果であり、将来の成績を約束するものではありません。
            </SS>
            <SS>更新日：{UPDATED}</SS>
          </div>
        </article>
      </Layout>
    </>
  )
}
