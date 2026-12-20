// /risk の無料の結果で出すメール登録ポップアップの「もう出さない」記録（FI_project #215）。
// storage が使えないときも落ちない。

const SIGNED_UP_KEY = 'free_signup_done';
const CLOSED_KEY = 'risk_signup_popup_closed';

/** 結果が出てからポップアップを出すまでの時間（ミリ秒） */
export const RISK_POPUP_DELAY_MS = 5000;

type Kind = 'local' | 'session';

function read(kind: Kind, key: string): boolean {
  try {
    return (kind === 'local' ? localStorage : sessionStorage).getItem(key) === '1';
  } catch {
    return false;
  }
}

function write(kind: Kind, key: string) {
  try {
    (kind === 'local' ? localStorage : sessionStorage).setItem(key, '1');
  } catch {
    /* ignore */
  }
}

/** 登録フォームを送った端末か（次から出さない） */
export function hasSignedUp(): boolean {
  return read('local', SIGNED_UP_KEY);
}
export function markSignedUp() {
  write('local', SIGNED_UP_KEY);
}

/** このタブでポップアップを閉じたか */
export function wasPopupClosed(): boolean {
  return read('session', CLOSED_KEY);
}
export function markPopupClosed() {
  write('session', CLOSED_KEY);
}

/** 自動で出してよいか（フォームが使える・この端末で未登録・このタブで閉じていない） */
export function canAutoShowPopup(formReady: boolean): boolean {
  return formReady && !hasSignedUp() && !wasPopupClosed();
}

/** 登録の出どころ（計測用。段階・回答・金額・メールは含めない） */
export type SignupSource = 'free' | 'risk_popup' | 'risk_button';
