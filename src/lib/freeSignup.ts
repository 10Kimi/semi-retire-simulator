/**
 * 登録用 LP（/free）の MailerLite ホスト型フォームの設定（#169）。
 * フォームの URL は FREE_SIGNUP_FORM_URL の1か所だけ（2026-12-04 に本物の URL を入れた、FI_project #181）。
 * 仮の値（空・PLACEHOLDER）のあいだは、LP の登録ボタンは押せず「準備中」と出る。
 */
export const FREE_SIGNUP_FORM_URL =
  'https://preview.mailerlite.io/forms/2132906/205818214318343655/share'

/**
 * 埋め込みフォームの送信先（MailerLite の埋め込みフォームと同じ。アカウント 2132906・フォーム 205818214318343655、FI_project #201）。
 * 共有ページは自分のページではなく utm を入れられないので、同じフォームをページ内で開いて送る。
 */
export const FREE_SIGNUP_SUBMIT_URL =
  'https://assets.mailerlite.com/jsonp/2132906/forms/205818214318343655/subscribe'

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
