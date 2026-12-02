/**
 * 登録用 LP（/free）の MailerLite ホスト型フォームの設定（#169）。
 * フォームができたら FREE_SIGNUP_FORM_URL を本物の URL に差し替える（1か所だけ）。
 * 仮の値（空・PLACEHOLDER）のあいだは、LP の登録ボタンは押せず「準備中」と出る。
 */
export const FREE_SIGNUP_FORM_URL = 'PLACEHOLDER'

/** 登録ボタンを押せる状態か。https の URL が入っているときだけ true */
export function isSignupFormReady(url: string = FREE_SIGNUP_FORM_URL): boolean {
  const v = url.trim()
  if (v === '' || v === 'PLACEHOLDER') return false
  try {
    return new URL(v).protocol === 'https:'
  } catch {
    return false
  }
}
