import { PreorderShell, Section, ReserveButton, ToolMocks, MonthFlow, Included, FreeFirst, Operator, PriceAndReserve, Faq, Footnote } from './shared'

/** 案A「暴落の日に迷わない」。冒頭は暴落の日の場面から（材料：販売LP_材料_暴落の日に迷わない_20261129） */
export default function PreorderA() {
  return (
    <PreorderShell title="案A 暴落の日に迷わない | 予約">
      <header className="space-y-5">
        <p className="text-xs text-gray-500">案A（確認用）</p>
        <h1 className="text-2xl md:text-4xl font-bold leading-snug">暴落の日に、やることが決まっている</h1>
        <div className="space-y-3 leading-loose text-sm md:text-base">
          <p>朝、資産の画面を開くと、数字が大きく減っている。ニュースは「歴史的な下落」。</p>
          <p>多くの人は、ここで「売るか、耐えるか」で迷います。私自身、一時的な下落の中で慌てて売り、そのあとの戻りを見送った経験があります。</p>
          <p>このプログラムには、3つ目の道があります。前もって決めた額を、取っておいたお金で入れる。怖さが「今日やる作業」に変わります。</p>
        </div>
        <ReserveButton />
      </header>

      <Section title="迷うのは、意志の問題ではありません">
        <p className="leading-loose text-sm md:text-base">
          続けられなくなるのは、暴落の日に何をするかを決めていなかったから。リスク許容度を測り、配分を決め、待機資金をため、下落の段階ごとのルールを持つ。その順に、自分の手で設計します。
        </p>
      </Section>

      <Section title="暴落の日の流れ（/ma）">
        <ol className="list-decimal pl-5 space-y-2 text-sm md:text-base leading-relaxed">
          <li>S&amp;P500 が過去最高値から −20% に入ると、/ma にその日の入れる額が出ます。</li>
          <li>−20% に入った時点の待機資金が基準残高。−20%・−30% でその1/3ずつ、−40% でその時点の残り全部です。</li>
          <li>各段階は1回だけ。最高値を更新したら数え直します。</li>
          <li>買う商品は自分で選びます。生活費は別の緊急避難資金（生活費6か月分）があるので、生活のために売らずに済みます。</li>
        </ol>
        <p className="text-xs text-gray-500">成果や損益を約束するものではありません。「その日に何をするかが決まっている」という仕組みです。</p>
      </Section>

      <Section title="続けるための仕組み">
        <MonthFlow />
      </Section>

      <Section title="画面を見る">
        <ToolMocks />
      </Section>

      <Included />
      <FreeFirst />
      <Operator />
      <PriceAndReserve />
      <Faq />
      <Footnote />
    </PreorderShell>
  )
}
