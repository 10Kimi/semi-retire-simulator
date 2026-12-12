// 金額をこの端末に残すかの選択（FI_project #196、D-074 (a) の見直し）。
// 「残さない」を選ぶと、その人の金額は localStorage ではなく sessionStorage に置く（タブを閉じたら消える）。
// 選んだかどうかの目印（金額ではない）は localStorage にアカウントごとのキーで置く。サーバーには何も送らない。
// Supabase も画面も知らない純粋な関数にして、テストから直接呼ぶ。
import type { VersionedStorage } from './versioned';

export type AmountKind = 'ma' | 'rb';
export type KeepStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

/** 「残さない」の目印のキー（アカウントごと。値は 'true' だけ） */
export function noKeepFlagKey(kind: AmountKind, userId: string): string {
  return `fi.${kind}.nokeep.v1.${userId}`;
}

export function isNoKeep(local: Pick<Storage, 'getItem'> | null, kind: AmountKind, userId: string): boolean {
  try {
    return !!local && local.getItem(noKeepFlagKey(kind, userId)) === 'true';
  } catch {
    return false;
  }
}

/** 金額を読み書きする置き場。「残さない」ならタブの中（session）、そうでなければ local。session が使えないときは null（保存しない） */
export function resolveAmountStorage(
  local: KeepStorage | null, session: KeepStorage | null, kind: AmountKind, userId: string,
): VersionedStorage | null {
  return isNoKeep(local, kind, userId) ? session : local;
}

/** ブラウザの置き場（使えない環境では null）。userId が無ければ local */
export function browserAmountStorage(kind: AmountKind, userId: string | undefined): VersionedStorage | null {
  let local: Storage | null = null;
  let session: Storage | null = null;
  try {
    local = typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch { /* 使えない */ }
  try {
    session = typeof window !== 'undefined' && window.sessionStorage ? window.sessionStorage : null;
  } catch { /* 使えない */ }
  if (!userId) return local;
  return resolveAmountStorage(local, session, kind, userId);
}

/**
 * 「残さない」を選べるか。/ma はパスフレーズ（vault）を設定している人だけ
 * （タブを閉じても暴落ルールの進み具合をサーバーの暗号文から戻せる）。/rb は誰でも。
 * すでにオンのときはオフに戻せるよう常に true
 */
export function canChooseNoKeep(kind: AmountKind, opts: { hasVault: boolean; onServer?: boolean; alreadyOn?: boolean }): boolean {
  if (opts.onServer) return false;
  if (opts.alreadyOn) return true;
  return kind === 'rb' ? true : opts.hasVault;
}

/** 「残さない」の設定が今の状態に合っているか。/ma でオンなのにパスフレーズが無い（リセットした・別端末で消した）ときは false */
export function noKeepIsConsistent(kind: AmountKind, noKeep: boolean, hasVault: boolean): boolean {
  return !(kind === 'ma' && noKeep && !hasVault);
}

function copyKeys(from: KeepStorage, to: KeepStorage, keys: string[]): string[] | null {
  const written: string[] = [];
  try {
    for (const k of keys) {
      const v = from.getItem(k);
      if (v == null) continue;
      to.setItem(k, v);
      if (to.getItem(k) !== v) throw new Error('verify');
      written.push(k);
    }
    return written;
  } catch {
    // 途中で書けなかった：先に書いた分は戻す（元は消していない）
    for (const k of written) {
      try { to.removeItem(k); } catch { /* 無視 */ }
    }
    return null;
  }
}

function removeKeys(s: KeepStorage, keys: string[]): void {
  for (const k of keys) {
    try { s.removeItem(k); } catch { /* 無視 */ }
  }
}

/**
 * 「残さない」を切り替える。keys はその人の金額の保存の名前（全部の版）。
 * オン：local の値を session に書き、読み直して確かめ、目印を置いてから local の値を消す。1つでも書けなければ何も変えず false
 * オフ：session の値を local に書き、確かめ、目印を消してから session の値を消す。1つでも書けなければ何も変えず false
 */
export function setNoKeep(
  local: KeepStorage, session: KeepStorage, kind: AmountKind, userId: string, on: boolean, keys: string[],
): boolean {
  const flag = noKeepFlagKey(kind, userId);
  if (on) {
    const written = copyKeys(local, session, keys);
    if (!written) return false;
    try {
      local.setItem(flag, 'true');
      if (local.getItem(flag) !== 'true') throw new Error('verify');
    } catch {
      removeKeys(session, written);
      try { local.removeItem(flag); } catch { /* 無視 */ }
      return false;
    }
    removeKeys(local, keys);
    return true;
  }
  const written = copyKeys(session, local, keys);
  if (!written) return false;
  try {
    local.removeItem(flag);
  } catch {
    return false;
  }
  removeKeys(session, keys);
  return true;
}

/** この端末の金額を消す（local と session の両方、全部の版の名前）。目印は残す（選んだ設定は変えない）。サーバーには触らない */
export function clearAmounts(local: KeepStorage | null, session: KeepStorage | null, keys: string[]): boolean {
  let ok = true;
  for (const s of [local, session]) {
    if (!s) continue;
    for (const k of keys) {
      try {
        s.removeItem(k);
        if (s.getItem(k) != null) ok = false;
      } catch {
        ok = false;
      }
    }
  }
  return ok;
}
