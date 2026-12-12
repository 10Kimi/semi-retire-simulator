import { describe, it, expect } from 'vitest';
import {
  canChooseNoKeep, clearAmounts, isNoKeep, noKeepFlagKey, noKeepIsConsistent, resolveAmountStorage, setNoKeep, type KeepStorage,
} from './keepSetting';
import { allStorageKeys, storageKeyFor } from '../ma/localAmounts';
import { allRbStorageKeys, rbStorageKeyFor } from '../rb/localAmounts';

function mem(failOn?: (k: string) => boolean): KeepStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => {
      if (failOn?.(k)) throw new Error('quota');
      data.set(k, v);
    },
    removeItem: (k) => void data.delete(k),
  };
}

const U = 'user-1';
const keys = allStorageKeys(U);

describe('allStorageKeys / allRbStorageKeys', () => {
  it('版 0 から今の版までの名前を全部返す', () => {
    expect(keys).toContain(storageKeyFor(1, U));
    expect(keys).toContain(storageKeyFor(0, U));
    expect(allRbStorageKeys(U)).toContain(rbStorageKeyFor(1, U));
    expect(allRbStorageKeys(U)).toContain(rbStorageKeyFor(0, U));
  });
});

describe('setNoKeep', () => {
  it('オン：local の値が session に移り、local からは消え、目印が付く', () => {
    const local = mem(), session = mem();
    local.setItem(storageKeyFor(1, U), '{"a":1}');
    expect(setNoKeep(local, session, 'ma', U, true, keys)).toBe(true);
    expect(session.getItem(storageKeyFor(1, U))).toBe('{"a":1}');
    expect(local.getItem(storageKeyFor(1, U))).toBeNull();
    expect(isNoKeep(local, 'ma', U)).toBe(true);
    expect(resolveAmountStorage(local, session, 'ma', U)).toBe(session);
  });

  it('オフ：session の値が local に戻り、目印が消える', () => {
    const local = mem(), session = mem();
    local.setItem(noKeepFlagKey('ma', U), 'true');
    session.setItem(storageKeyFor(1, U), '{"a":2}');
    expect(setNoKeep(local, session, 'ma', U, false, keys)).toBe(true);
    expect(local.getItem(storageKeyFor(1, U))).toBe('{"a":2}');
    expect(session.getItem(storageKeyFor(1, U))).toBeNull();
    expect(isNoKeep(local, 'ma', U)).toBe(false);
    expect(resolveAmountStorage(local, session, 'ma', U)).toBe(local);
  });

  it('オンにするとき session に書けなければ、元を消さず目印も付けない', () => {
    const local = mem(), session = mem((k) => k === storageKeyFor(1, U));
    local.setItem(storageKeyFor(0, U), 'old');
    local.setItem(storageKeyFor(1, U), 'new');
    expect(setNoKeep(local, session, 'ma', U, true, keys)).toBe(false);
    expect(local.getItem(storageKeyFor(0, U))).toBe('old');
    expect(local.getItem(storageKeyFor(1, U))).toBe('new');
    expect(session.getItem(storageKeyFor(0, U))).toBeNull(); // 先に書いた分は戻す
    expect(isNoKeep(local, 'ma', U)).toBe(false);
  });

  it('目印が書けなければ、元を消さず session の写しも戻す', () => {
    const local = mem((k) => k === noKeepFlagKey('ma', U)), session = mem();
    local.setItem(storageKeyFor(1, U), 'v');
    expect(setNoKeep(local, session, 'ma', U, true, keys)).toBe(false);
    expect(local.getItem(storageKeyFor(1, U))).toBe('v');
    expect(session.getItem(storageKeyFor(1, U))).toBeNull();
  });

  it('オフにするとき local に書けなければ、session も目印も残す', () => {
    const local = mem((k) => k === storageKeyFor(1, U)), session = mem();
    local.data.set(noKeepFlagKey('ma', U), 'true');
    session.setItem(storageKeyFor(1, U), 'v');
    expect(setNoKeep(local, session, 'ma', U, false, keys)).toBe(false);
    expect(session.getItem(storageKeyFor(1, U))).toBe('v');
    expect(isNoKeep(local, 'ma', U)).toBe(true);
  });

  it('ほかの人・ほかのツールの値と目印には触らない', () => {
    const local = mem(), session = mem();
    local.setItem(storageKeyFor(1, 'other'), 'x');
    local.setItem(rbStorageKeyFor(1, U), 'rb');
    setNoKeep(local, session, 'ma', U, true, keys);
    expect(local.getItem(storageKeyFor(1, 'other'))).toBe('x');
    expect(local.getItem(rbStorageKeyFor(1, U))).toBe('rb');
    expect(isNoKeep(local, 'rb', U)).toBe(false);
  });
});

describe('clearAmounts', () => {
  it('local と session の両方の全部の版の名前を消し、目印と他人の値は残す', () => {
    const local = mem(), session = mem();
    for (const k of allRbStorageKeys(U)) { local.setItem(k, 'a'); session.setItem(k, 'b'); }
    local.setItem(noKeepFlagKey('rb', U), 'true');
    local.setItem(rbStorageKeyFor(1, 'other'), 'x');
    expect(clearAmounts(local, session, allRbStorageKeys(U))).toBe(true);
    for (const k of allRbStorageKeys(U)) {
      expect(local.getItem(k)).toBeNull();
      expect(session.getItem(k)).toBeNull();
    }
    expect(isNoKeep(local, 'rb', U)).toBe(true);
    expect(local.getItem(rbStorageKeyFor(1, 'other'))).toBe('x');
  });

  it('消せなかったら false', () => {
    const local: KeepStorage = { getItem: () => 'x', setItem: () => {}, removeItem: () => {} };
    expect(clearAmounts(local, null, keys)).toBe(false);
  });
});

describe('canChooseNoKeep / noKeepIsConsistent', () => {
  it('/ma はパスフレーズが無い人は選べない（オンのままの人はオフに戻せる）', () => {
    expect(canChooseNoKeep('ma', { hasVault: false })).toBe(false);
    expect(canChooseNoKeep('ma', { hasVault: true })).toBe(true);
    expect(canChooseNoKeep('ma', { hasVault: false, alreadyOn: true })).toBe(true);
  });
  it('/rb は誰でも選べる。オーナー本人の行は選べない', () => {
    expect(canChooseNoKeep('rb', { hasVault: false })).toBe(true);
    expect(canChooseNoKeep('ma', { hasVault: true, onServer: true })).toBe(false);
  });
  it('/ma でオンなのにパスフレーズが無い状態は食い違いと判定する', () => {
    expect(noKeepIsConsistent('ma', true, false)).toBe(false);
    expect(noKeepIsConsistent('ma', true, true)).toBe(true);
    expect(noKeepIsConsistent('rb', true, false)).toBe(true);
  });
});
