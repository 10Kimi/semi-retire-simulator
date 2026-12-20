import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  RB_AMOUNT_UPGRADES,
  cleanupLegacyRb,
  loadRbAmounts,
  loadSessionHoldings,
  rbHoldingsKey,
  patchRbAmounts,
  planLivingCostMove,
  rbStorageKey,
  rbStorageKeyFor,
  saveLocalHoldings,
  saveLocalLivingCost,
  type AmountStorage,
} from './localAmounts';
import { ASSET_CLASSES } from './types';
import { noKeepFlagKey } from '../storage/keepSetting';

class RemovableMemory implements AmountStorage {
  map = new Map<string, string>();
  failSet = false;
  getItem(k: string) { return this.map.get(k) ?? null; }
  setItem(k: string, v: string) { if (this.failSet) throw new Error('QuotaExceededError'); this.map.set(k, v); }
  removeItem(k: string) { this.map.delete(k); }
}

class MemoryStorage implements AmountStorage {
  map = new Map<string, string>();
  getItem(k: string) { return this.map.get(k) ?? null; }
  setItem(k: string, v: string) { this.map.set(k, v); }
}

class BrokenStorage implements AmountStorage {
  getItem(): string | null { return null; }
  setItem(): void { throw new Error('QuotaExceededError'); }
}

let s: MemoryStorage;
beforeEach(() => { s = new MemoryStorage(); });

describe('残高はタブの中（sessionStorage）だけに置く（#214）', () => {
  it('保存した残高と日付が戻る。一覧に無いクラスは 0', () => {
    expect(saveLocalHoldings(s, 'u1', { us_equity: 1_000_000, gold: 50_000 }, '2026-11-18')).toBe(true);
    const got = loadSessionHoldings(s, 'u1')!;
    expect(got.holdingsDate).toBe('2026-11-18');
    expect(got.holdings.us_equity).toBe(1_000_000);
    expect(got.holdings.gold).toBe(50_000);
    expect(Object.keys(got.holdings)).toHaveLength(ASSET_CLASSES.length);
    expect(got.holdings.japan_equity).toBe(0);
  });

  it('最後に保存した回だけが残る（0 にしたクラスは 0 で戻る）', () => {
    saveLocalHoldings(s, 'u1', { us_equity: 100, gold: 50 }, '2026-11-01');
    saveLocalHoldings(s, 'u1', { us_equity: 200, gold: 0 }, '2026-11-18');
    const got = loadSessionHoldings(s, 'u1')!;
    expect(got.holdings.us_equity).toBe(200);
    expect(got.holdings.gold).toBe(0);
    expect(got.holdingsDate).toBe('2026-11-18');
  });

  it('負の値・数でない値は 0 にする', () => {
    saveLocalHoldings(s, 'u1', { us_equity: -5, gold: Number.NaN }, '2026-11-18');
    const got = loadSessionHoldings(s, 'u1')!;
    expect(got.holdings.us_equity).toBe(0);
    expect(got.holdings.gold).toBe(0);
  });

  it('利用者ごとに分ける。壊れた値は null', () => {
    saveLocalHoldings(s, 'u1', { us_equity: 100 }, '2026-11-18');
    expect(loadSessionHoldings(s, 'u2')).toBeNull();
    s.setItem(rbHoldingsKey('u1'), '{not json');
    expect(loadSessionHoldings(s, 'u1')).toBeNull();
  });

  it('残高は localStorage 側の保存の名前には書かれない。生活費は別に残る', () => {
    const local = new MemoryStorage();
    saveLocalLivingCost(local, 'u1', 300_000);
    saveLocalHoldings(s, 'u1', { us_equity: 100 }, '2026-11-18');
    expect(local.map.has(rbHoldingsKey('u1'))).toBe(false);
    expect(s.map.has(rbStorageKey('u1'))).toBe(false);
    expect(loadRbAmounts(local, 'u1')).toEqual({ holdings: null, holdingsDate: null, monthlyLivingCost: 300_000 });
  });
});

describe('前の作りの値の片付け（cleanupLegacyRb、#214）', () => {
  const legacy = (cost: number | null) => JSON.stringify({ version: 1, holdings: { us_equity: 100 }, holdingsDate: '2026-11-18', monthlyLivingCost: cost });

  it('localStorage にあった残高は消え、生活費は引き継がれる', () => {
    const local = new RemovableMemory();
    local.map.set(rbStorageKey('u1'), legacy(300_000));
    cleanupLegacyRb(local, new RemovableMemory(), 'u1');
    expect(loadRbAmounts(local, 'u1')).toEqual({ holdings: null, holdingsDate: null, monthlyLivingCost: 300_000 });
    expect(local.map.get(rbStorageKey('u1'))).not.toContain('us_equity');
  });

  it('「残さない」だった人の生活費が localStorage に移り、sessionStorage の元と目印は消える', () => {
    const local = new RemovableMemory();
    const session = new RemovableMemory();
    local.map.set(noKeepFlagKey('rb', 'u1'), 'true');
    session.map.set(rbStorageKey('u1'), legacy(250_000));
    cleanupLegacyRb(local, session, 'u1');
    expect(loadRbAmounts(local, 'u1')!.monthlyLivingCost).toBe(250_000);
    expect(session.map.has(rbStorageKey('u1'))).toBe(false);
    expect(local.map.has(noKeepFlagKey('rb', 'u1'))).toBe(false);
  });

  it('localStorage に生活費があれば上書きしない', () => {
    const local = new RemovableMemory();
    const session = new RemovableMemory();
    local.map.set(rbStorageKey('u1'), legacy(100_000));
    session.map.set(rbStorageKey('u1'), legacy(250_000));
    cleanupLegacyRb(local, session, 'u1');
    expect(loadRbAmounts(local, 'u1')!.monthlyLivingCost).toBe(100_000);
  });

  it('生活費を localStorage に書けなかったら、元（sessionStorage）と目印を消さない', () => {
    const local = new RemovableMemory();
    const session = new RemovableMemory();
    local.map.set(noKeepFlagKey('rb', 'u1'), 'true');
    local.failSet = true;
    session.map.set(rbStorageKey('u1'), legacy(250_000));
    cleanupLegacyRb(local, session, 'u1');
    expect(session.map.has(rbStorageKey('u1'))).toBe(true);
    expect(local.map.has(noKeepFlagKey('rb', 'u1'))).toBe(true);
  });

  it('何も無ければ何もしない', () => {
    const local = new RemovableMemory();
    cleanupLegacyRb(local, new RemovableMemory(), 'u1');
    expect(local.map.size).toBe(0);
  });
});

describe('生活費をブラウザに保存する', () => {
  it('0・null は未入力（null）', () => {
    saveLocalLivingCost(s, 'u1', 0);
    expect(loadRbAmounts(s, 'u1')!.monthlyLivingCost).toBeNull();
    saveLocalLivingCost(s, 'u1', 300_000);
    saveLocalLivingCost(s, 'u1', null);
    expect(loadRbAmounts(s, 'u1')!.monthlyLivingCost).toBeNull();
  });
});

describe('読み込みの守り', () => {
  it('無い・壊れている・版が違うときは null', () => {
    expect(loadRbAmounts(s, 'u1')).toBeNull();
    s.setItem(rbStorageKey('u1'), '{not json');
    expect(loadRbAmounts(s, 'u1')).toBeNull();
    s.setItem(rbStorageKey('u1'), JSON.stringify({ version: 99, holdings: { us_equity: 1 } }));
    expect(loadRbAmounts(s, 'u1')).toBeNull();
  });

  it('残高が無ければ日付も null', () => {
    s.setItem(rbStorageKey('u1'), JSON.stringify({ version: 1, holdings: null, holdingsDate: '2026-11-18', monthlyLivingCost: 1 }));
    expect(loadRbAmounts(s, 'u1')).toEqual({ holdings: null, holdingsDate: null, monthlyLivingCost: 1 });
  });

  it('保存できない環境（容量超過・プライベートブラウズ）では false', () => {
    const b = new BrokenStorage();
    expect(saveLocalHoldings(b, 'u1', { us_equity: 100 }, '2026-11-18')).toBe(false);
    expect(saveLocalLivingCost(b, 'u1', 1)).toBe(false);
    expect(patchRbAmounts(b, 'u1', {})).toBe(false);
  });
});

describe('版の引き継ぎと、読めないときに上書きしない（#135）', () => {
  // 架空の v0：生活費を livingCost という名前で持っていたことにする
  const v0 = JSON.stringify({ version: 0, holdings: { us_equity: 100 }, holdingsDate: '2026-11-01', livingCost: 250_000 });
  const addFakeV0 = () => { RB_AMOUNT_UPGRADES[0] = ({ livingCost, ...rest }) => ({ ...rest, monthlyLivingCost: livingCost }); };
  afterEach(() => { delete RB_AMOUNT_UPGRADES[0]; });

  class RemovableStorage extends MemoryStorage {
    failSet = false;
    setItem(k: string, v: string) { if (this.failSet) throw new Error('QuotaExceededError'); super.setItem(k, v); }
    removeItem(k: string) { this.map.delete(k); }
  }

  it('v1 の今のデータは変わらず読め、patch しても他の値は残る', () => {
    const raw = JSON.stringify({ version: 1, holdings: { us_equity: 100 }, holdingsDate: '2026-11-18', monthlyLivingCost: 300_000 });
    s.setItem(rbStorageKey('u1'), raw);
    expect(rbStorageKey('u1')).toBe('fi.rb.amounts.v1.u1');
    const got = loadRbAmounts(s, 'u1')!;
    expect(got.holdings!.us_equity).toBe(100);
    expect(got.holdingsDate).toBe('2026-11-18');
    expect(got.monthlyLivingCost).toBe(300_000);
    expect(s.map.get(rbStorageKey('u1'))).toBe(raw);
    expect(saveLocalLivingCost(s, 'u1', 200_000)).toBe(true);
    // 書き直すと残高は外れ、生活費だけが残る（#214）
    expect(loadRbAmounts(s, 'u1')).toEqual({ holdings: null, holdingsDate: null, monthlyLivingCost: 200_000 });
  });

  it('古い名前の v0 を引き継いで v1 で読め、古い名前は消える', () => {
    const r = new RemovableStorage();
    r.map.set(rbStorageKeyFor(0, 'u1'), v0);
    addFakeV0();
    const got = loadRbAmounts(r, 'u1')!;
    expect(got.monthlyLivingCost).toBe(250_000);
    expect(got.holdings!.us_equity).toBe(100);
    expect(JSON.parse(r.map.get(rbStorageKey('u1'))!).version).toBe(1);
    expect(r.map.has(rbStorageKeyFor(0, 'u1'))).toBe(false);
  });

  it('古い版だけがあるとき、patch は引き継いだ値に重ねる（空で上書きしない）', () => {
    const r = new RemovableStorage();
    r.map.set(rbStorageKeyFor(0, 'u1'), v0);
    addFakeV0();
    expect(saveLocalLivingCost(r, 'u1', 200_000)).toBe(true);
    const got = loadRbAmounts(r, 'u1')!;
    expect(got.monthlyLivingCost).toBe(200_000);
    expect(got.holdings).toBeNull();
  });

  it('引き継ぎで保存に失敗したら、古いデータは残り、patch も書かない', () => {
    const r = new RemovableStorage();
    r.map.set(rbStorageKeyFor(0, 'u1'), v0);
    addFakeV0();
    r.failSet = true;
    expect(loadRbAmounts(r, 'u1')).toBeNull();
    expect(patchRbAmounts(r, 'u1', { monthlyLivingCost: 1 })).toBe(false);
    expect(r.map.get(rbStorageKeyFor(0, 'u1'))).toBe(v0);
    expect(r.map.has(rbStorageKey('u1'))).toBe(false);
  });

  it('壊れたデータ・引き継げない版があるとき、patch で上書きしない', () => {
    for (const bad of ['{not json', JSON.stringify({ version: 99, holdings: { us_equity: 1 } }), 'null']) {
      s.setItem(rbStorageKey('u1'), bad);
      expect(saveLocalLivingCost(s, 'u1', 1)).toBe(false);
      expect(s.map.get(rbStorageKey('u1'))).toBe(bad);
    }
  });
});

describe('サーバーに残っている生活費の移し替え（planLivingCostMove）', () => {
  it('サーバーに無い → ブラウザの値、サーバーは触らない', () => {
    expect(planLivingCostMove(null, 200_000)).toEqual({ use: 200_000, saveToLocal: null, clearServer: false });
    expect(planLivingCostMove(null, null)).toEqual({ use: null, saveToLocal: null, clearServer: false });
  });

  it('サーバーにだけある → ブラウザへ移してサーバーを消す', () => {
    expect(planLivingCostMove(300_000, null)).toEqual({ use: 300_000, saveToLocal: 300_000, clearServer: true });
  });

  it('両方にある → ブラウザの値を使い、サーバーを消す', () => {
    expect(planLivingCostMove(300_000, 250_000)).toEqual({ use: 250_000, saveToLocal: null, clearServer: true });
  });

  it('サーバーの値が 0 → 移さずにサーバーを消す', () => {
    expect(planLivingCostMove(0, null)).toEqual({ use: null, saveToLocal: null, clearServer: true });
  });
});
