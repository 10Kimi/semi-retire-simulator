/**
 * メニュー・タブの行き先（FI_project #236）。
 * 有料かどうかの判定は useIsPremium の結果を渡す（PremiumGate・権限・料金の判定は変えない）。
 */

/** 有料版のツール5つ（タブの並び） */
export const PAID_TABS: { to: string; label: string }[] = [
  { to: '/risk', label: 'リスク診断' },
  { to: '/pf', label: 'PF診断' },
  { to: '/portfolio', label: 'ポートフォリオ' },
  { to: '/ma', label: '月次アドバイザー' },
  { to: '/rb', label: 'リバランス' },
]

/** 無料の人・ログイン前に「有料版のツール」で見せる、ちがいの表の場所 */
export const PAID_COMPARE_PATH = '/tools#hikaku'

/**
 * 「有料版のツールを開く」の行き先。
 * 読み込み中は null（行き先を決めない。/tools#hikaku にもしない）。
 * 有料の人は /risk、それ以外（ログイン前・無料）は /tools#hikaku。
 */
export function paidToolsTarget(s: { isPremium: boolean; loading: boolean }): string | null {
  if (s.loading) return null
  return s.isPremium ? '/risk' : PAID_COMPARE_PATH
}

/** タブを出すか：読み込みが終わった有料の人が、有料版の5つの画面のどれかを開いているときだけ */
export function showPaidTabs(s: { isPremium: boolean; loading: boolean }, pathname: string): boolean {
  if (s.loading || !s.isPremium) return false
  return PAID_TABS.some((t) => t.to === pathname)
}

/** 左上のサイト名のリンク先：ログイン前は /program、ログイン中は / */
export function brandTarget(loggedIn: boolean): string {
  return loggedIn ? '/' : '/program'
}
