import { PreorderShell, Section, ReserveButton, ToolMocks, MonthFlow, Included, FreeFirst, Operator, PriceAndReserve, Faq, Footnote } from './shared'

/** 案B「市場に居続けられる設計を、自分の手で」。冒頭は「予測でも意志でもなく設計」（材料：販売LP_材料_核となるメッセージ_20261130） */
export default function PreorderB() {
  return (
    <PreorderShell title="案B 市場に居続けられる設計を、自分の手で | 予約">
      <header className="space-y-5">
        <p className="text-xs text-gray-500">案B（確認用）</p>
        <h1 className="text-2xl md:text-4xl font-bold leading-snug">
          長期投資で結果を分けるのは、予測でも意志でもなく「設計」です
        </h1>
        <div className="space-y-3 leading-loose text-sm md:text-base">
          <p>市場に居続けられる設計を、自分の手で持つ。そして、人生の節目ごとに見直し続ける。</p>
          <p>このプログラムは、そのための講義と3つのツールです。</p>
        </div>
        <ReserveButton />
      </header>

      <Section title="市場から出ない">
        <p className="leading-loose text-sm md:text-base">
          最良の日は、最悪の日の直後に来やすいと言われます。出てしまうと、その日を逃します。出てしまうのは意志の弱さではなく、設計の問題です。私も、形は投資のつもりで、中身は投機をしていた時期がありました。
        </p>
      </Section>

      <Section title="己を知る：許容度を数字で測る">
        <p className="leading-loose text-sm md:text-base">
          客観的な損失許容度と心理的なリスク許容度の2軸で測り、低いほうを採ります。感情ではなく設計で運用するための出発点です。許容度の範囲で最大を狙う。これは2択ではありません。
        </p>
      </Section>

      <Section title="見直し続ける">
        <p className="leading-loose text-sm md:text-base">
          許容度はライフイベントごとに変わります。一度測って終わりではなく、節目ごとに測り直し、配分とのずれを確かめます。複利を味方にするのは、予測力ではなく、許容度に合った配分です。
        </p>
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
