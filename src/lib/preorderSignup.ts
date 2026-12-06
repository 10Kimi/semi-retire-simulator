import { isSignupFormReady } from './freeSignup'

/**
 * 先行予約のページ（/preorder）の MailerLite ホスト型フォームの URL（FI_project #162、D-108）。
 * フォームができたら PREORDER_FORM_URL を本物の URL に差し替える（1か所だけ）。
 * 仮の値（空・PLACEHOLDER）のあいだは、予約のボタンは押せず「準備中」と出る。
 */
export const PREORDER_FORM_URL = 'https://preview.mailerlite.io/forms/2132906/205903759374550776/share'

/** 予約のボタンを押せる状態か。https の URL が入っているときだけ true */
export function isPreorderFormReady(url: string = PREORDER_FORM_URL): boolean {
  return isSignupFormReady(url)
}
