import { describe, it, expect } from 'vitest';
import {
  allInputStorageKeys, inputStorageKeyFor, loadPfHoldings, loadSimulationInput, savePfHoldings,
  saveSimulationInput, type InputStorage,
} from './localInputs';
import { makeDefaultInput } from './defaultInput';

function mem(): InputStorage & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => { map.set(k, v); },
    removeItem: (k: string) => { map.delete(k); },
  };
}

describe('シミュレーターの入力の保存', () => {
  it('保存して読むと同じ値が戻る（currentMonth は含めない）', () => {
    const s = mem();
    const input = { ...makeDefaultInput(), currentAge: 47, taxableAssets: 12345678, currentMonth: 3 };
    input.oneTimeEvents[1] = { name: '車', amount: -3000000, age: 55 };
    input.retirementIncomes[0] = { name: '年金', monthlyAmount: 150000, startAge: 65, endAge: 100, growthRate: 0.01, growthStartMode: 'retireStart' };
    expect(saveSimulationInput(s, 'u1', input)).toBe(true);
    expect(s.map.get(inputStorageKeyFor('sim', 1, 'u1'))).not.toContain('currentMonth');
    const back = loadSimulationInput(s, 'u1');
    expect(back).toEqual({ ...input, currentMonth: makeDefaultInput().currentMonth });
  });

  it('何も保存していなければ null', () => {
    expect(loadSimulationInput(mem(), 'u1')).toBeNull();
  });

  it('壊れた値・版が合わない値・形が違う値は null', () => {
    const s = mem();
    const key = inputStorageKeyFor('sim', 1, 'u1');
    s.setItem(key, '{not json');
    expect(loadSimulationInput(s, 'u1')).toBeNull();
    s.setItem(key, JSON.stringify({ version: 99, input: {} }));
    expect(loadSimulationInput(s, 'u1')).toBeNull();
    s.setItem(key, JSON.stringify({ version: 1, input: 'x' }));
    expect(loadSimulationInput(s, 'u1')).toBeNull();
  });

  it('数でない項目は初期値のまま', () => {
    const s = mem();
    s.setItem(inputStorageKeyFor('sim', 1, 'u1'), JSON.stringify({ version: 1, input: { currentAge: 'abc', retireAge: 62 } }));
    const back = loadSimulationInput(s, 'u1');
    expect(back?.currentAge).toBe(makeDefaultInput().currentAge);
    expect(back?.retireAge).toBe(62);
  });

  it('別のアカウントのキーは読まない', () => {
    const s = mem();
    saveSimulationInput(s, 'u1', { ...makeDefaultInput(), currentAge: 40 });
    expect(loadSimulationInput(s, 'u2')).toBeNull();
  });

  it('保存できない置き場なら false', () => {
    const s: InputStorage = { getItem: () => null, setItem: () => { throw new Error('quota'); } };
    expect(saveSimulationInput(s, 'u1', makeDefaultInput())).toBe(false);
  });
});

describe('/pf の保有額の保存', () => {
  it('保存して読むと同じ値が戻る', () => {
    const s = mem();
    expect(savePfHoldings(s, 'u1', { cash: 500, gold: 20 })).toBe(true);
    const back = loadPfHoldings(s, 'u1');
    expect(back?.cash).toBe(500);
    expect(back?.gold).toBe(20);
  });

  it('壊れた値・版が合わない値は null、負の値は 0', () => {
    const s = mem();
    const key = inputStorageKeyFor('pf', 1, 'u1');
    s.setItem(key, 'zzz');
    expect(loadPfHoldings(s, 'u1')).toBeNull();
    s.setItem(key, JSON.stringify({ version: 2, holdings: {} }));
    expect(loadPfHoldings(s, 'u1')).toBeNull();
    s.setItem(key, JSON.stringify({ version: 1, holdings: { cash: -5 } }));
    expect(loadPfHoldings(s, 'u1')?.cash).toBe(0);
  });

  it('別のアカウントのキーは読まない・全部の版の名前を返す', () => {
    const s = mem();
    savePfHoldings(s, 'u1', { cash: 1 });
    expect(loadPfHoldings(s, 'u2')).toBeNull();
    expect(allInputStorageKeys('u1')).toContain(inputStorageKeyFor('pf', 1, 'u1'));
    expect(allInputStorageKeys('u1')).toContain(inputStorageKeyFor('sim', 1, 'u1'));
  });
});
