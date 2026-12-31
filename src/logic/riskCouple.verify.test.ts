// 検算役（実装のコードを見ずに仕様から手計算した期待値）のケース。FI_project #249
import { describe, it, expect } from 'vitest';
import { buildCoupleAnswers } from './riskCouple';
import { calculateDetailResult } from './riskDetailScoring';

const TIDS = ['T1', 'T3', 'T4', 'T6', 'T8', 'T9', 'T10', 'T11', 'T12', 'T13', 'T14', 'T15'];
const SIDS = TIDS.filter((i) => i !== 'T3');
const mk = (id: string, v: number) => ({ questionId: id, selectedIndex: v - 1, value: v });
const cbase: [string, number][] = [
  ['C1', 5], ['C2', 5], ['C3', 0], ['C4', 0], ['C5', 4], ['C6', 0], ['C7', 1], ['C8', 0.3],
];
const selfA = (t: number[]) => [...cbase.map(([i, v]) => mk(i, v)), ...TIDS.map((id, k) => mk(id, t[k]))];
const spA = (t: number[]) => SIDS.map((id, k) => mk(id, t[k]));
const val = (a: { questionId: string; value: number }[], id: string) =>
  a.find((x) => x.questionId === id)!.value;

// [名前, 本人12, 配偶者11（T1,T4,T6,T8,T9,T10,T11,T12,T13,T14,T15）, 採用側, toleranceScore, 本人の和, 配偶者の和（T3は本人）]
const cases: [string, number[], number[], string, number, number, number][] = [
  ['A 本人12/配偶78', Array(12).fill(1), Array(11).fill(7), 'self', 1, 12, 78],
  ['B 本人84/配偶18(.5繰上)', Array(12).fill(7), Array(11).fill(1), 'spouse', 2, 84, 18],
  ['C 同点41', [4, 4, 4, 4, 4, 1, 1, 4, 3, 4, 4, 4], [5, 3, 4, 4, 1, 1, 4, 3, 4, 4, 4], 'self', 3, 41, 41],
  ['D 配偶高42', [4, 4, 4, 4, 4, 1, 1, 4, 3, 4, 4, 4], [5, 4, 4, 4, 1, 1, 4, 3, 4, 4, 4], 'self', 3, 41, 42],
  ['E 配偶低40', [4, 4, 4, 4, 4, 1, 1, 4, 3, 4, 4, 4], [3, 4, 4, 4, 1, 1, 4, 3, 4, 4, 4], 'spouse', 3, 41, 40],
  ['F T3だけ高(本人T3=7)', [4, 7, 4, 4, 4, 1, 1, 4, 3, 4, 4, 4], [3, 4, 4, 4, 1, 1, 4, 3, 4, 4, 4], 'spouse', 4, 44, 43],
  ['G1 T9/T10 配偶1,1', [4, 4, 4, 4, 4, 7, 7, 4, 3, 4, 4, 4], [4, 4, 4, 4, 1, 1, 4, 3, 4, 4, 4], 'spouse', 3, 53, 41],
  ['G2 T9/T10 配偶1,7', [4, 4, 4, 4, 4, 7, 7, 4, 3, 4, 4, 4], [4, 4, 4, 4, 1, 7, 4, 3, 4, 4, 4], 'spouse', 4, 53, 47],
  ['G3 T9/T10 7,7同点', [4, 4, 4, 4, 4, 7, 7, 4, 3, 4, 4, 4], [5, 3, 4, 4, 7, 7, 4, 3, 4, 4, 4], 'self', 4, 53, 53],
  ['H1 配偶18', [7, 1, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7], [7, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], 'spouse', 2, 78, 18],
  ['H2 配偶17', [7, 1, 7, 7, 7, 7, 7, 7, 7, 7, 7, 7], [6, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], 'spouse', 1, 78, 17],
  ['I 両方最大', Array(12).fill(7), Array(11).fill(7), 'self', 7, 84, 84],
  ['J 両方最小', Array(12).fill(1), Array(11).fill(1), 'self', 1, 12, 12],
  ['K 本人66/配偶70', [5, 5, 5, 5, 5, 7, 7, 5, 7, 5, 5, 5], [6, 6, 6, 6, 7, 7, 5, 7, 5, 5, 5], 'self', 6, 66, 70],
  ['L 本人66/配偶62(4.5繰上)', [5, 5, 5, 5, 5, 7, 7, 5, 7, 5, 5, 5], [5, 5, 5, 5, 7, 7, 5, 7, 4, 4, 3], 'spouse', 5, 66, 62],
];

describe('検算役の手計算ケース（採用側・toleranceScore）', () => {
  it.each(cases)('%s', (_name, s, p, side, tol, eS, eP) => {
    const self = selfA(s);
    const sp = spA(p);
    const out = buildCoupleAnswers(self, sp);
    const sSum = TIDS.reduce((x, id) => x + val(self, id), 0);
    const pSum = SIDS.reduce((x, id) => x + val(sp, id), 0) + val(self, 'T3');
    expect([sSum, pSum]).toEqual([eS, eP]);
    const allSp = SIDS.every((id) => val(out, id) === val(sp, id));
    const allSelf = SIDS.every((id) => val(out, id) === val(self, id));
    if (side === 'spouse') {
      expect(allSp).toBe(true);
    } else {
      expect(allSelf).toBe(true);
    }
    expect(calculateDetailResult(out).toleranceScore).toBe(tol);
    expect(val(out, 'T3')).toBe(val(self, 'T3'));
    cbase.forEach(([i, v]) => expect(val(out, i)).toBe(v));
    expect(out).toHaveLength(20);
  });
});

describe('C8 の点が capacityScore に通る（検算役の手計算）', () => {
  it.each([
    [0.5, 6], [0.3, 6], [0, 6], [-0.3, 6], [-0.6, 5], [-0.7, 5], [-1.0, 5],
  ])('C8=%s → capacity %s', (c8, exp) => {
    const self = selfA(Array(12).fill(4)).map((a) => (a.questionId === 'C8' ? { ...a, value: c8 } : a));
    const out = buildCoupleAnswers(self, spA(Array(11).fill(4)));
    expect(calculateDetailResult(out).capacityScore).toBe(exp);
  });
});
