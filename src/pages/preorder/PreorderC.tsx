import { PreorderShell, Section, ReserveButton, ToolMocks, MonthFlow, Included, FreeFirst, Operator, PriceAndReserve, Faq, Footnote } from './shared'

/** 案C「先に画面を見せる」。冒頭から3つのツールの画面と1か月の使い方。説明はあとに回す */
export default function PreorderC() {
  return (
    <PreorderShell title="案C 先に画面を見せる | 予約">
      <header className="space-y-5">
        <p className="text-xs text-gray-500">案C（確認用）</p>
        <h1 className="text-2xl md:text-4xl font-bold leading-snug">3つのツールで、資産運用の設計を回す</h1>
        <p className="text-sm md:text-base leading-relaxed">配分を決める（/portfolio）、毎月の積立を確かめる（/ma）、半年に1回ずれを戻す（/rb）。</p>
        <ToolMocks />
        <ReserveButton />
      </header>

      <Section title="1か月の使い方">
        <MonthFlow />
      </Section>

      <Section title="なぜこの形か">
        <p className="leading-loose text-sm md:text-base">
          長期投資で結果を分けるのは、予測でも意志でもなく、市場に居続けられる設計です。リスク許容度を測り、配分を決め、待機資金をため、暴落の日のルールを前もって持つ。上の画面は、その設計を毎月の作業に落としたものです。
        </p>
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
