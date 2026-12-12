// シミュレーター（/）と /pf の入力をブラウザ（localStorage）に持つ（FI_project #198、D-065 と同じ考え）。
// サーバーには送らない。同じ端末・同じブラウザでだけ、次に開いたとき入力欄に戻る。ログアウトしても消さない（D-074）。
// Supabase も画面も知らない純粋な関数にして、テストから直接呼ぶ（/ma・/rb の localAmounts.ts と同じ形）。
import type { SimulationInput } from '../../types';
import { ASSET_CLASSES } from '../../logic/portfolioAllocation';
import type { PfHoldings } from '../../logic/pfSimple';
import { upgradeData, type Upgrade, type VersionedStorage } from '../storage/versioned';
import { makeDefaultInput } from './defaultInput';

export type InputStorage = VersionedStorage;

/** 保存する形の版。上げるときは INPUT_UPGRADES に前の版からの変換を足し、引き継ぎのテストを付ける（D-093） */
const VERSION = 1;
export const INPUT_UPGRADES: Record<number, Upgrade> = {};

export type InputKind = 'sim' | 'pf';

export function inputStorageKeyFor(kind: InputKind, version: number, userId: string): string {
  return `fi.${kind}.input.v${version}.${userId}`;
}

/** この人の入力の保存の名前を全部の版ぶん（「この端末の金額を消す」で使う） */
export function allInputStorageKeys(userId: string): string[] {
  const out: string[] = [];
  for (const kind of ['sim', 'pf'] as InputKind[]) {
    for (let v = 0; v <= VERSION; v++) out.push(inputStorageKeyFor(kind, v, userId));
  }
  return out;
}

const isNum = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

function readData(storage: InputStorage, kind: InputKind, userId: string): Record<string, unknown> | null {
  try {
    const raw = storage.getItem(inputStorageKeyFor(kind, VERSION, userId));
    if (!raw) return null;
    const up = upgradeData(JSON.parse(raw), VERSION, INPUT_UPGRADES);
    return up.ok ? up.data : null;
  } catch {
    return null;
  }
}

function write(storage: InputStorage, kind: InputKind, userId: string, body: Record<string, unknown>): boolean {
  try {
    const key = inputStorageKeyFor(kind, VERSION, userId);
    const json = JSON.stringify({ version: VERSION, ...body });
    storage.setItem(key, json);
    return storage.getItem(key) === json;
  } catch {
    return false;
  }
}

/** ブラウザの置き場（使えない環境では null） */
export function browserInputStorage(): InputStorage | null {
  try {
    return typeof window !== 'undefined' && window.localStorage ? window.localStorage : null;
  } catch {
    return null;
  }
}

// ---- シミュレーター ----

/** 数の項目は有限の数だけ受け取り、それ以外は初期値のまま。currentMonth は保存せず開いた月にする */
export function sanitizeSimulationInput(v: unknown): SimulationInput {
  const base = makeDefaultInput();
  if (typeof v !== 'object' || v === null) return base;
  const o = v as Record<string, unknown>;
  const out = { ...base } as Record<string, unknown>;
  for (const [k, def] of Object.entries(base)) {
    if (k === 'currentMonth' || typeof def !== 'number') continue;
    if (isNum(o[k])) out[k] = o[k];
  }
  if (Array.isArray(o.oneTimeEvents)) {
    const src = o.oneTimeEvents as unknown[];
    out.oneTimeEvents = base.oneTimeEvents.map((d, i) => {
      const r = src[i];
      if (typeof r !== 'object' || r === null) return d;
      const e = r as Record<string, unknown>;
      return {
        name: typeof e.name === 'string' ? e.name : d.name,
        amount: isNum(e.amount) ? e.amount : d.amount,
        age: isNum(e.age) ? e.age : d.age,
      };
    });
  }
  if (Array.isArray(o.retirementIncomes)) {
    const src = o.retirementIncomes as unknown[];
    out.retirementIncomes = base.retirementIncomes.map((d, i) => {
      const r = src[i];
      if (typeof r !== 'object' || r === null) return d;
      const e = r as Record<string, unknown>;
      return {
        name: typeof e.name === 'string' ? e.name : d.name,
        monthlyAmount: isNum(e.monthlyAmount) ? e.monthlyAmount : d.monthlyAmount,
        startAge: isNum(e.startAge) ? e.startAge : d.startAge,
        endAge: isNum(e.endAge) ? e.endAge : d.endAge,
        growthRate: isNum(e.growthRate) ? e.growthRate : d.growthRate,
        growthStartMode: e.growthStartMode === 'retireStart' || e.growthStartMode === 'receiveStart'
          ? e.growthStartMode : d.growthStartMode,
      };
    });
  }
  return out as unknown as SimulationInput;
}

/** 保存したシミュレーターの入力を読む。無い・壊れている・形が違うときは null（呼ぶ側が初期値で開く） */
export function loadSimulationInput(storage: InputStorage, userId: string): SimulationInput | null {
  const data = readData(storage, 'sim', userId);
  if (!data || typeof data.input !== 'object' || data.input === null) return null;
  return sanitizeSimulationInput(data.input);
}

/** 保存して、読み直して同じ値が取れたら true */
export function saveSimulationInput(storage: InputStorage, userId: string, input: SimulationInput): boolean {
  const rest: Partial<SimulationInput> = { ...input };
  delete rest.currentMonth;
  return write(storage, 'sim', userId, { input: rest });
}

// ---- /pf ----

function emptyHoldings(): PfHoldings {
  const h: PfHoldings = {};
  for (const ac of ASSET_CLASSES) h[ac.key] = 0;
  return h;
}

/** 資産クラスの一覧にあるものだけ。負の値・数でない値は 0 */
export function sanitizePfHoldings(v: unknown): PfHoldings {
  const h = emptyHoldings();
  if (typeof v !== 'object' || v === null) return h;
  for (const ac of ASSET_CLASSES) {
    const n = (v as Record<string, unknown>)[ac.key];
    h[ac.key] = isNum(n) && n >= 0 ? n : 0;
  }
  return h;
}

/** 保存した保有額を読む。無い・壊れている・形が違うときは null */
export function loadPfHoldings(storage: InputStorage, userId: string): PfHoldings | null {
  const data = readData(storage, 'pf', userId);
  if (!data || typeof data.holdings !== 'object' || data.holdings === null) return null;
  return sanitizePfHoldings(data.holdings);
}

export function savePfHoldings(storage: InputStorage, userId: string, holdings: PfHoldings): boolean {
  return write(storage, 'pf', userId, { holdings: sanitizePfHoldings(holdings) });
}
