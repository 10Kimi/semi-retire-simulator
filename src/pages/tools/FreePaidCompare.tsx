import type { ReactNode } from 'react'

/**
 * 「無料と有料のちがい」の表（FI_project #236、/tools の id="hikaku"）。
 * 見本は 集客/下書き/記事の一覧とメニュー_見本.html。中身は今のコードと突き合わせ済み：
 * 3段階／7段階（riskTiers・D-062）、モデル配分（RiskResultDisplay）、13資産（lib/rb/types の ASSET_CLASSES）、
 * 1000通り（logic/monteCarlo の既定の試行回数）、動く金額の目安（PfResultView が無料では「有料で扱う」と案内）。
 */

type Row = { title: string; free: ReactNode | null; paid: ReactNode }

export const COMPARE_ROWS: Row[] = [
  {
    title: 'リスク診断',
    free: (
      <>
        結果は<b>3段階</b>
      </>
    ),
    paid: (
      <>
        結果は<b>7段階</b>
        <br />
        段階ごとの<b>配分の例</b>つき
      </>
    ),
  },
  {
    title: 'PF診断（今の持ち方の診断）',
    free: (
      <>
        合っているかを<b>3段階</b>で
      </>
    ),
    paid: (
      <>
        <b>7段階</b>で比べる
        <br />
        暴落のときに<b>動く金額の目安</b>つき
      </>
    ),
  },
  {
    title: '配分を作る',
    free: null,
    paid: (
      <>
        <b>13種類の資産</b>で配分を作り、<b>1000通りの未来</b>で試す（モンテカルロ）
      </>
    ),
  },
  {
    title: 'シミュレーション',
    free: (
      <>
        お金が<b>何年もつか</b>
      </>
    ),
    paid: <>無料と同じものが使える</>,
  },
  {
    title: '毎月の積立',
    free: null,
    paid: (
      <>
        今月の<b>積立額の目安</b>を計算
      </>
    ),
  },
  {
    title: 'リバランス',
    free: null,
    paid: (
      <>
        ずれを見つけ、<b>戻し方</b>を計算
      </>
    ),
  },
]

export default function FreePaidCompare() {
  return (
    <section id="hikaku" className="bg-white pt-12 md:pt-20 scroll-mt-4">
      <div className="max-w-3xl mx-auto px-4 md:px-6 text-gray-800">
        <h2 className="text-2xl md:text-3xl font-bold border-l-[6px] border-blue-600 pl-3 mb-3">無料と有料のちがい</h2>
        <p className="leading-relaxed">
          質問の数は同じ20問です。<b>結果の細かさ</b>と、<b>そのあとにできること</b>が変わります。
        </p>
        {COMPARE_ROWS.map((r) => (
          <div key={r.title} className="mt-7">
            <h3 className="text-[17px] font-bold mb-2">{r.title}</h3>
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)] gap-2">
              <div className="rounded-[10px] bg-slate-100 p-3 text-[15px] leading-[1.65]">
                <em className="block text-xs font-bold not-italic text-slate-500">無料</em>
                {r.free ?? <i className="not-italic text-slate-400">なし</i>}
              </div>
              <div className="rounded-[10px] bg-blue-50 p-3 text-[15px] leading-[1.65]">
                <em className="block text-xs font-bold not-italic text-blue-600">有料</em>
                {r.paid}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
