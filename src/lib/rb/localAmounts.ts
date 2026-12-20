// /rb の金額をブラウザに持つ（D-065、FI_project #109。置き場は #214 で変更）。
// 残高（資産クラス別の金額）は sessionStorage だけに置く（タブを閉じたら消える。同じタブの再読み込みでは残る）。
// 月の生活費は localStorage に残す（機密性が低く、毎回入れるのは面倒なため）。どちらもサーバーに送らない。
// Supabase クライアントを持たない純粋な関数だけにして、テストから直接呼べるようにする（/ma の localAmounts.ts と同じ形）。
import { ASSET_CLASSES } from './types';
import type { Holdings } from './types';
import { noKeepFlagKey } from '../storage/keepSetting';
import { readVersioned, upgradeData, type ReadResult, type Upgrade, type VersionedStorage } from '../storage/versioned';

/** ブラウザに持つ /rb の金額 */
export interface RbLocalAmounts {
  /** 資産クラス別の残高（円）。最後に「次へ」か MF 取り込みで確定したもの */
  holdings: Holdings | null;
  /** holdings を保存した日（日本時間 YYYY-MM-DD） */
  holdingsDate: string | null;
  /** 月の生活費（円）。未入力は null */
  monthlyLivingCost: number | null;
}

export type AmountStorage = VersionedStorage;

/**
 * 保存する形の版。上げるときは RB_AMOUNT_UPGRADES に前の版からの変換を足し、引き継ぎのテストを付ける（#135）。
 * 版は保存の名前にも入る。上げると前の名前を読まなくなるので、変換が無いと利用者には「入力が消えた」に見える
 */
const VERSION = 1;

/** 版 n の金額を版 n+1 にする変換（今は無い。版を上げるときに足す。テストからも足す） */
export const RB_AMOUNT_UPGRADES: Record<number, Upgrade> = {};

export function rbStorageKey(userId: string): string {
  return rbStorageKeyFor(VERSION, userId);
}

/** 版ごとの保存の名前（アカウントごとに分ける、D-074） */
export function rbStorageKeyFor(version: number, userId: string): string {
  return `fi.rb.amounts.v${version}.${userId}`;
}

/** この人の金額の保存の名前を全部の版ぶん（今の版まで。「消す」と「残さない」の切り替えで使う、#196） */
export function allRbStorageKeys(userId: string): string[] {
  return Array.from({ length: VERSION + 1 }, (_, v) => rbStorageKeyFor(v, userId));
}

function readLocal(storage: AmountStorage, userId: string): ReadResult {
  return readVersioned(
    storage, (v) => rbStorageKeyFor(v, userId), VERSION, RB_AMOUNT_UPGRADES, (json) => parseRbJson(json) !== null,
  );
}

export function emptyRbAmounts(): RbLocalAmounts {
  return { holdings: null, holdingsDate: null, monthlyLivingCost: null };
}

const isAmount = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0;

/** 保存された値を読む（古い版の名前にあれば引き継ぐ）。無い・壊れている・形が違うときは null */
export function loadRbAmounts(storage: AmountStorage, userId: string): RbLocalAmounts | null {
  const r = readLocal(storage, userId);
  return r.status === 'ok' && r.raw ? parseRbJson(r.raw) : null;
}

/** 保存した文字列を読む（古い版なら引き継いで読む）。壊れている・引き継げない版のときは null */
function parseRbJson(raw: string): RbLocalAmounts | null {
  try {
    const up = upgradeData(JSON.parse(raw), VERSION, RB_AMOUNT_UPGRADES);
    if (!up.ok) return null;
    const v = up.data as Partial<RbLocalAmounts>;
    let holdings: Holdings | null = null;
    if (v.holdings && typeof v.holdings === 'object') {
      holdings = {};
      for (const ac of ASSET_CLASSES) {
        const n = (v.holdings as Record<string, unknown>)[ac.key];
        holdings[ac.key] = isAmount(n) ? n : 0;
      }
    }
    return {
      holdings,
      holdingsDate: holdings && typeof v.holdingsDate === 'string' ? v.holdingsDate : null,
      monthlyLivingCost: isAmount(v.monthlyLivingCost) ? v.monthlyLivingCost : null,
    };
  } catch {
    return null;
  }
}

/**
 * 一部だけ変えて保存し、読み直して同じ値が取れたら true（容量超過・プライベートブラウズなどで保存できなければ false）。
 * 今の値が読めないとき（壊れている・引き継げない版・古い版を引き継げなかった）は、空で上書きせずに false（データを残す、#135）
 */
export function patchRbAmounts(storage: AmountStorage, userId: string, patch: Partial<RbLocalAmounts>): boolean {
  const r = readLocal(storage, userId);
  if (r.status !== 'ok') return false;
  let cur = emptyRbAmounts();
  if (r.raw) {
    const parsed = parseRbJson(r.raw);
    if (!parsed) return false;
    cur = parsed;
  }
  // localStorage には残高を書かない（#214）。書くたびに、前からあった残高も外れる
  const next: RbLocalAmounts = { ...cur, ...patch, holdings: null, holdingsDate: null };
  try {
    const json = JSON.stringify({ version: VERSION, ...next });
    storage.setItem(rbStorageKey(userId), json);
    return storage.getItem(rbStorageKey(userId)) === json;
  } catch {
    return false;
  }
}

/** 残高の保存の名前（sessionStorage 用。アカウントごと） */
export function rbHoldingsKey(userId: string): string {
  return `fi.rb.holdings.v1.${userId}`;
}

/** 残高を開いているタブの中（sessionStorage）に保存する（資産クラスの一覧にあるものだけ。負の値・数でない値は 0）。読み直して確かめる */
export function saveLocalHoldings(session: AmountStorage, userId: string, holdings: Holdings, date: string): boolean {
  const clean: Holdings = {};
  for (const ac of ASSET_CLASSES) {
    const n = holdings[ac.key];
    clean[ac.key] = isAmount(n) ? n : 0;
  }
  try {
    const json = JSON.stringify({ version: 1, holdings: clean, holdingsDate: date });
    session.setItem(rbHoldingsKey(userId), json);
    return session.getItem(rbHoldingsKey(userId)) === json;
  } catch {
    return false;
  }
}

/** タブの中に置いた残高を読む。無い・壊れているときは null */
export function loadSessionHoldings(session: AmountStorage, userId: string): { holdings: Holdings; holdingsDate: string | null } | null {
  try {
    const raw = session.getItem(rbHoldingsKey(userId));
    if (!raw) return null;
    const v = JSON.parse(raw) as { version?: unknown; holdings?: unknown; holdingsDate?: unknown };
    if (v.version !== 1 || !v.holdings || typeof v.holdings !== 'object') return null;
    const holdings: Holdings = {};
    for (const ac of ASSET_CLASSES) {
      const n = (v.holdings as Record<string, unknown>)[ac.key];
      holdings[ac.key] = isAmount(n) ? n : 0;
    }
    return { holdings, holdingsDate: typeof v.holdingsDate === 'string' ? v.holdingsDate : null };
  } catch {
    return null;
  }
}

/** 月の生活費を保存する（0・未入力は null）。localStorage に残る */
export function saveLocalLivingCost(storage: AmountStorage, userId: string, cost: number | null): boolean {
  return patchRbAmounts(storage, userId, { monthlyLivingCost: cost && cost > 0 ? cost : null });
}

/**
 * 開いたときに、サーバーに残っている生活費（#109 より前に保存したもの）をどう扱うかを決める。
 * - サーバーに無い → ブラウザの値
 * - サーバーにあり、ブラウザに無い → サーバーの値をブラウザへ移す。保存できたらサーバーの値を消す。保存できなければ消さない
 * - 両方にある → ブラウザの値を使い（上書きしない）、サーバーの値を消す
 */
export function planLivingCostMove(
  serverCost: number | null, localCost: number | null,
): { use: number | null; saveToLocal: number | null; clearServer: boolean } {
  if (serverCost == null) return { use: localCost, saveToLocal: null, clearServer: false };
  if (localCost != null || serverCost <= 0) return { use: localCost, saveToLocal: null, clearServer: true };
  return { use: serverCost, saveToLocal: serverCost, clearServer: true };
}

/** ブラウザの置き場。残高は session（タブの中）、生活費は local。使えない方は null */
export interface RbStores {
  local: AmountStorage | null;
  session: AmountStorage | null;
}

export function browserStorage(): RbStores {
  let local: Storage | null = null;
  let session: Storage | null = null;
  try {
    local = typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch { /* 使えない */ }
  try {
    session = typeof window !== 'undefined' && window.sessionStorage ? window.sessionStorage : null;
  } catch { /* 使えない */ }
  return { local, session };
}

type RemovableStorage = AmountStorage;

/**
 * 前の作り（#196）の値を片付ける（/rb を開いたときに1回）：
 * - localStorage に残っていた残高は消す（生活費は残す）
 * - 「残さない」にしていた人の sessionStorage の生活費は localStorage に移す。書けて読み直せてから元を消す（書けなければ元と目印を残す）
 * - 「残さない」の目印を消す
 */
export function cleanupLegacyRb(local: RemovableStorage | null, session: RemovableStorage | null, userId: string): void {
  if (!local) return;
  let moved = true;
  if (session) {
    const sess = loadRbAmounts(session, userId);
    if (sess?.monthlyLivingCost != null) {
      const cur = loadRbAmounts(local, userId);
      if (cur?.monthlyLivingCost == null) moved = patchRbAmounts(local, userId, { monthlyLivingCost: sess.monthlyLivingCost });
    }
    if (moved) {
      for (const k of allRbStorageKeys(userId)) {
        try { session.removeItem?.(k); } catch { /* 無視 */ }
      }
    }
  }
  const cur = loadRbAmounts(local, userId);
  if (cur?.holdings) patchRbAmounts(local, userId, {});
  if (moved) {
    try { local.removeItem?.(noKeepFlagKey('rb', userId)); } catch { /* 無視 */ }
  }
}
