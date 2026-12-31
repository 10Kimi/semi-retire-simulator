import { Link } from 'react-router-dom'
import { DataRiskCta } from './DataRiskCta'
import { DataNextReads } from './DataNextReads'
import { DATA_INDEX_NAME, DATA_INDEX_PATH } from './dataArticles'
import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { Conclusion, DataH2, DataHero, Mark } from '../../components/data/DataParts'
import { BigPair, HBars, SP, SS } from '../../components/data/SlimParts'
import { CashFlow, PriceQuiz, Seesaw, Table } from '../../components/data/BondFigures'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { articleSchema, faqPageSchema } from '../../lib/seo/dataPageSchemas'

/**
 * 9本目：資産の種類の解説（1本目は債券）。講義・/pf の受講者が開く辞書も兼ねる。
 * 指数の名前と見るところまで。ファンド名・AI に聞く文は載せない（オーナー、2026-12-27）。
 * 金額は「株は何割まで持っていい？」と同じ計算済みの値。
 */

const PATH = '/data/saiken-towa'
const PUBLISHED = '2026-12-27'
const UPDATED = '2026-12-27'
const TITLE = '債券とは？金利で値段が動くしくみと、先進国・新興国の違い'
const DESCRIPTION =
  '債券は、国や会社にお金を貸して利息を受け取る投資です。株との違い、金利が上がると値段が下がる理由、日本・先進国・新興国の債券の違い、株と混ぜる理由、投資信託の見方を、S&P500やオルカンは分かる人に向けて図で説明します。'

const FAQ = [
  {
    q: '満期まで持てば、損はしない？',
    a: '1本の債券なら、相手が約束を守る限り、満期に額面のお金が戻ります。外国の債券は、円高だと円では減ることがあります。',
  },
  {
    q: '債券の投資信託も、満期まで待てば戻る？',
    a: '多くの投資信託には、全体としての満期がありません。中身の債券を入れ替えながら運用を続けるためです。金利が上がると値下がりしますが、そのあとは利息の高い債券に少しずつ入れ替わっていきます。',
  },
  {
    q: '個人向け国債も、値段が動く？',
    a: '動きません。国が額面で買い取る仕組みだからです。ただし、買ってから1年は原則として換金できず、途中でやめると利息の一部が引かれます。',
  },
  {
    q: '為替ヘッジありなら、円高でも安心？',
    a: '為替の影響は小さくなります。その代わり費用がかかり、日本と相手の国の金利の差が大きいほど重くなります。金利で値段が動くことは変わりません。',
  },
]

const link = 'text-[#155dfc] font-bold underline underline-offset-4'
const h3 = 'text-[17px] font-bold leading-[1.6] mt-7 mb-1'

export default function SaikenTowaPage() {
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
          { name: '債券って、そもそも何？' },
        ])}
      />
      <Layout>
        <article className="bg-white pb-12 md:pb-20 overflow-x-clip text-slate-900 text-[17px] leading-[1.8]">
          <DataHero
            lead="債券って、"
            question="そもそも何？"
            sub="国や会社にお金を貸して、利息を受け取る投資です。"
            note="S&P500やオルカンは分かる人のための、債券の話"
          />
          <div className="max-w-3xl mx-auto px-[18px] md:px-6 pt-9">
            <SP>S&amp;P500は分かる。オルカンも分かる。個別株を買ったこともある。</SP>
            <SP>でも「債券も混ぜましょう」と言われると、急に話がぼんやりする。そんなことはありませんか。</SP>
            <SP>
              <b>「なんとなく分かる。でも、人に説明はできない」</b>
            </SP>
            <SP>それで大丈夫です。株を知っている人なら、違うところだけ押さえれば分かります。</SP>
            <Conclusion
              slim
              items={[
                <>
                  株は会社の<b>持ち主になる</b>投資。債券は、国や会社に<b>お金を貸す</b>投資です。
                </>,
                <>
                  債券にも値段があり、毎日動きます。<b>金利が上がると下がり、金利が下がると上がります。</b>
                </>,
                <>
                  同じ債券でも、<b>先進国と新興国では別もの</b>です。新興国の債券は、株と一緒に下がりやすくなります。
                </>,
              ]}
            />
            <Link to="/risk?utm_source=data&utm_medium=page&utm_content=saiken" className={link}>
              自分が耐えられる揺れを、先に知る（5分）→
            </Link>

            <DataH2 slim>1. 株は「持ち主」、債券は「貸した人」</DataH2>
            <SP>
              株を買うと、会社の持ち主の1人になります。会社が大きくなれば、株の値段も上がります。上限はありません。
            </SP>
            <SP>
              債券を買うと、お金を貸した人になります。受け取るものは、<b>貸す前から決まっています</b>。
            </SP>
            <SP>100円を、年2%の利息で10年貸すと、こうなります。</SP>
            <CashFlow />
            <SP>
              お金が戻ってくる約束の日を、<b>満期</b>と呼びます。
            </SP>
            <SP>
              相手がどれだけ儲かっても、利息は増えません。その代わり、相手が約束を守れる限り、受け取る額は変わりません。
            </SP>
            <SP>
              <Mark>大きく増える夢の代わりに、約束を買う。</Mark>それが債券です。
            </SP>

            <DataH2 slim>2. 約束は同じなのに、なぜ値段が動く？</DataH2>
            <SP>ここで、多くの人がつまずきます。「受け取る額が決まっているなら、値下がりしないのでは？」</SP>
            <SP>
              からくりは、<b>債券が途中で人に売れる</b>ことにあります。
            </SP>
            <SP>
              債券は、最初に国や会社が売り出します。そのあとは、持っている人と欲しい人のあいだで、毎日売り買いされます。値段を決めるのは、株と同じで、
              <b>買いたい人と売りたい人</b>です。
            </SP>
            <SP>あなたは、毎年2円もらえる債券を100円で買いました。</SP>
            <SP>
              ところが次の週、世の中の金利が上がって、<b>毎年3円もらえる債券</b>が、同じ100円で売り出されます。
            </SP>
            <SP>あなたの債券を、100円で買ってくれる人はいるでしょうか。</SP>
            <SP>
              いませんよね。売りたければ、値下げするしかありません。<b>3円もらえる債券と同じくらい得になる値段まで</b>
              、下がります。
            </SP>
            <SP>
              逆もあります。金利が下がって、新しい債券が1円しかもらえなくなれば、毎年2円もらえるあなたの債券は、100円より高くても売れます。
            </SP>
            <PriceQuiz />
            <SP>
              債券そのものは、何も変わっていません。毎年2円、満期に100円。<b>変わったのは、まわりの金利のほう</b>です。
            </SP>

            <DataH2 slim>3. 値段と利回りは、シーソー</DataH2>
            <SP>
              ニュースで「長期金利が上がった」と聞いたことがあると思います。実はあれは、
              <b>「国債が売られて、値段が下がった」</b>と同じ意味です。
            </SP>
            <SP>年2%の債券を、値下がりした91円で買った人のことを考えてみます。</SP>
            <SP>
              毎年2円の利息をもらい、満期には91円が100円になって戻ってきます。合わせると、<b>1年あたり約3%</b>
              の得になります。これを<b>利回り</b>と呼びます。
            </SP>
            <Seesaw />
            <SP>
              安く買えれば、利回りは高くなる。高く買えば、利回りは低くなる。
              <Mark>片方が上がれば、もう片方は下がります。</Mark>
            </SP>
            <h3 className={h3}>満期が遠いほど、大きく揺れる</h3>
            <SP>金利が2%から3%に上がったとき、年2%の債券はいくらになるでしょう。</SP>
            <HBars
              rows={[
                { name: '残り1年', sub: '', value: '約99円', width: 99 },
                { name: '残り10年', sub: '', value: '約91円', width: 91.5 },
                { name: '残り30年', sub: '', value: '約80円', width: 80.4, tone: 'bad' },
              ]}
            />
            <SP>
              損な条件が、1年で終わるか、30年続くか。その違いです。「債券だから安全」と思って長いものを買うと、株のように揺れることがあります。
            </SP>

            <DataH2 slim>4. では、金利は何で動く？</DataH2>
            <SP>大きく分けると、3つです。</SP>
            <Table
              wide
              head={['起きること', '金利', '債券の値段']}
              rows={[
                [{ t: '物価が上がり、中央銀行が利上げする' }, { t: '上がる' }, { t: '下がる', tone: 'ng' }],
                [{ t: '景気が悪くなり、中央銀行が利下げする' }, { t: '下がる' }, { t: '上がる', tone: 'ok' }],
                [{ t: '不安が広がり、安全な国債に買いが集まる' }, { t: '下がる' }, { t: '上がる', tone: 'ok' }],
              ]}
            />
            <SP>中央銀行は、日本なら日銀、米国ならFRBです。</SP>
            <SP>
              下の2つに注目してください。どちらも、<b>株が下がりやすいとき</b>です。
            </SP>
            <SP>
              株が怖くなった人たちが、株を売る。そのお金の行き先のひとつが、信用の高い国の国債です。買う人が増えるので、値段が上がります。
            </SP>
            <SP>
              <Mark>株が売られるときに、国債が買われる。</Mark>
              「株と債券は逆に動きやすい」と言われるのは、このためです。
            </SP>
            <h3 className={h3}>でも、いちばん上のときは</h3>
            <SP>2022年は、物価を抑えるために、米国が急いで利上げをしました。</SP>
            <p className="text-center font-bold">2022年の1年間（ドル建て）</p>
            <BigPair
              items={[
                { value: '−18%', label: 'S&P500', red: true },
                { value: '−13%', label: '米国の債券全体', red: true },
              ]}
            />
            <SP>
              金利が上がると、債券は下がる。そして、株も下がりました。支えてくれるはずの債券が、<b>一緒に下がった年</b>
              です。
            </SP>
            <SP>逆に動きやすいのは、不景気や不安で株が下がるとき。物価が原因のときは、そうとは限りません。</SP>

            <DataH2 slim>5. 種類は「誰に」「どの国のお金で」</DataH2>
            <SP>債券の名前はたくさんあります。でも、見るところは2つだけです。</SP>
            <h3 className={h3}>誰に貸すか</h3>
            <SP>
              国に貸すのが<b>国債</b>、会社に貸すのが<b>社債</b>です。
            </SP>
            <SP>
              友だちにお金を貸すときと同じです。返してくれるか心配な相手には、高い利息をもらわないと貸せません。
              <Mark>利息が高いのは、心配の分が上乗せされているから</Mark>です。
            </SP>
            <SP>「この相手は危ないかも」と思われると、金利が動かなくても、その債券は売られて値段が下がります。</SP>
            <h3 className={h3}>どの国のお金で貸すか</h3>
            <SP>円で貸して円で返してもらうなら、為替は関係ありません。</SP>
            <SP>ドルで貸すと、返ってくるのもドルです。円高になれば、円に直したときに減ります。円安なら増えます。</SP>

            <DataH2 slim>6. 日本・先進国・新興国は、何が違う？</DataH2>
            <SP>ポートフォリオ診断で、債券は3つに分かれています。国債を中心に、おおまかに比べます。</SP>
            <Table
              head={['', '日本', '先進国', '新興国']}
              rows={[
                [{ t: '利息' }, { t: '低め' }, { t: '中くらい' }, { t: '高め' }],
                [{ t: '返せなくなる心配' }, { t: '小さい' }, { t: '小さい' }, { t: '大きめ', tone: 'ng' }],
                [{ t: '為替の影響' }, { t: 'なし' }, { t: 'あり' }, { t: 'あり' }],
                [
                  { t: '株が急落すると' },
                  { t: '支えやすい' },
                  { t: '支えやすい（円高に注意）' },
                  { t: '一緒に下がりやすい', tone: 'ng' },
                ],
              ]}
            />
            <SP>
              新興国は、これから伸びる途中の国です。画面では「エマージング」とも書かれます。財政や政治が揺れやすいので、利息が高くなります。
            </SP>
            <SP>
              そして世界が不安になると、投資家はまず、心配な相手からお金を引きあげます。株と同じときに売られやすいのです。
            </SP>
            <SP>
              高い利息にひかれて、株の支えのつもりで持っていた。でも暴落の日に、一緒に下がった。それは、つらいですよね。
            </SP>
            <SP>
              <b>名前は同じ「債券」でも、役割は違います。</b>
            </SP>

            <DataH2 slim>7. それで、なぜ株と混ぜるの？</DataH2>
            <SP>
              2007年6月。1,000万円を持っていた人が、リーマンショックの底の2009年3月に、いくらになっていたか。円で見ます。
            </SP>
            <HBars
              rows={[
                { name: 'S&P500', sub: '', value: '416万円', width: 40.8, tone: 'bad' },
                { name: '米国の国債（10年）', sub: '', value: '約1,020万円', width: 100 },
              ]}
            />
            <SP>株が半分以下になったとき、国債は減っていませんでした。</SP>
            <SP>
              ドルで見ると、国債は3割近く増えています。でも、同じ時期に1ドルが約123円から約98円になり、円ではほぼ打ち消されました。
            </SP>
            <h3 className={h3}>現金を混ぜるのと、どう違う？</h3>
            <SP>「減らないだけなら、現金でいいのでは？」。いい疑問です。株を5割にして、残りを変えて比べます。</SP>
            <Table
              head={['残りの5割', '底のとき', '2026年11月']}
              rows={[
                [{ t: '現金' }, { t: '658万円' }, { t: '3,237万円' }],
                [{ t: '債券4割・金1割' }, { t: '約650万円' }, { t: '約5,500万円', tone: 'ok' }],
              ]}
            />
            <SS>2007年6月の1,000万円。毎月、元の割合に戻した場合。現金の利息は0。</SS>
            <SP>
              底の額は、ほとんど同じです。<b>減り方をいちばん左右するのは、株を何割にするか</b>なんです。
            </SP>
            <SP>
              違いが出たのは、そのあとでした。現金は待っているだけ。債券は、待っているあいだも利息を受け取ります。この期間は、金の値上がりと円安も効いています。
            </SP>
            <SP>
              <Mark>株を減らして揺れをゆるめる。その分のお金に、待つあいだも働いてもらう。</Mark>
              債券は、そのための置き場所のひとつです。
            </SP>
            <SP>その代わり、株だけで持ち続けた人は9,054万円でした。混ぜれば、増え方はゆるやかになります。</SP>
            <SP>
              では、株は何割にすればいいのでしょう。
              <br />
              <Link to="/data/kabu-wariai-saiaku-geraku" className={link}>
                株は何割まで持っていい？ →
              </Link>
            </SP>

            <DataH2 slim>8. 債券の投資信託は、どこを見ればいい？</DataH2>
            <SP>
              債券を1本ずつ選ばなくても、たくさんの債券をまとめた投資信託があります。S&amp;P500やオルカンの、債券版です。
            </SP>
            <SP>
              最初に見るのは、<b>どの指数に連動しているか</b>。指数の名前で、中身がだいたい分かります。
            </SP>
            <h3 className={h3}>日本の債券</h3>
            <SP>
              代表的な指数は<b>NOMURA-BPI総合</b>。日本の国債が大半で、地方債や社債も入っています。
            </SP>
            <h3 className={h3}>先進国の債券</h3>
            <SP>
              代表的な指数は<b>FTSE世界国債インデックス（除く日本）</b>。米国や欧州の国債が中心です。
            </SP>
            <h3 className={h3}>新興国の債券</h3>
            <SP>
              代表的な指数は<b>JPモルガンのGBI-EM</b>。新興国が、自分の国のお金で出した国債が中心です。
            </SP>
            <SP>指数が分かったら、次の3つを見ます。</SP>
            <Table
              wide
              head={['見るところ', '何が変わる？']}
              rows={[
                [{ t: '信託報酬' }, { t: '持っているあいだ、毎年引かれる費用' }],
                [{ t: '為替ヘッジ' }, { t: 'ありは円高に強いが、費用がかかる。なしは為替で揺れる' }],
                [{ t: '満期までの長さ' }, { t: '長いほど、金利で大きく揺れる' }],
              ]}
            />
            <SP>
              同じ指数に連動する投資信託は、いくつもあります。指数もヘッジの有無も同じなら、中身はほとんど同じです。だから、
              <Mark>費用の差が、そのまま受け取る額の差になりやすい</Mark>のです。
            </SP>
            <SP>
              為替ヘッジは、どちらが正解ということはありません。円高のときの目減りと、毎年の費用。どちらが気になるかで変わります。
            </SP>
            <SP>
              どれも、証券会社の検索画面や、投資信託の説明書（目論見書）に書いてあります。
              <b>同じ指数のものを並べて、自分の目で比べてみてください。</b>
            </SP>

            <DataH2 slim>債券が必要かは、耐えられる揺れで決まる</DataH2>
            <SP>416万円になっても売らずにいられるなら、株だけでもいいのです。全員に債券が必要なわけではありません。</SP>
            <SP>
              でも、その画面を見て眠れなくなるなら、株を減らして、別のものを混ぜておく。どれくらい混ぜるかは、
              <b>どこまで値下がりしても、売らずにいられるか</b>で変わります。
            </SP>
            <SP>
              これを<b>リスク許容度</b>と呼びます。
            </SP>
            <div className="bg-[#eaf1ff] rounded-[10px] px-5 pt-[22px] pb-[10px] mb-8">
              <ol className="pl-[1.4em] list-decimal marker:font-extrabold marker:text-[#155dfc]">
                <li className="mb-[14px] leading-[1.7]">自分がどこまでの揺れに耐えられるかを知る</li>
                <li className="mb-[14px] leading-[1.7]">それに合わせて、株の割合を決める</li>
                <li className="mb-[14px] leading-[1.7]">残りを、現金・債券などにどう分けるかを決める</li>
              </ol>
            </div>
            <DataRiskCta page="saiken" />

            <DataNextReads slug="saiken-towa" />

            <DataH2 slim>よくある質問</DataH2>
            {FAQ.map((f) => (
              <div key={f.q}>
                <h3 className={h3}>{f.q}</h3>
                <SP>{f.a}</SP>
              </div>
            ))}

            <DataH2 slim>計算の前提</DataH2>
            <SS>債券の値段の例は、利息を年1回受け取り、満期に100円が戻る前提で計算し、円の単位に丸めたもの。</SS>
            <SS>
              リーマンのときの額と2026年11月の額は、S&amp;P500（Robert Shiller
              のデータ、配当込み・月平均の価格）、ドル円と米国10年国債の利回り（FRB）、金の月ごとの価格から計算。円建て。日々の終値で見るより、下落は浅く出る。税・手数料は含まない。
            </SS>
            <SS>
              2022年は、S&amp;P500（配当込み）とブルームバーグ米国総合債券指数の1年間の成績（
              <a
                href="https://ajg.com/us/news-and-insights/2023/jan/weekly-financial-markets-update-january-3-2023"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#155dfc] underline"
              >
                Gallagher
              </a>
              ）。指数の中身は
              <a
                href="https://www.tr.mufg.jp/life-shisan/column/35.html"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#155dfc] underline"
              >
                三菱UFJ信託銀行
              </a>
              の解説。個人向け国債は
              <a
                href="https://www.mof.go.jp/jgbs/individual/kojinmuke/main/guide/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#155dfc] underline"
              >
                財務省
              </a>
              。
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
