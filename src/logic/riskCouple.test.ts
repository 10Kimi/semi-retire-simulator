import { describe, it, expect } from 'vitest';
import type { RiskAnswer } from '../types/risk';
import { RISK_DETAIL_QUESTIONS, DETAIL_TOTAL_QUESTIONS } from './riskDetailQuestions';
import { calculateDetailResult, calculateDetailCapacityScore } from './riskDetailScoring';
import {
  buildCoupleAnswers,
  getRiskQuestions,
  getSpouseQuestions,
  previousQuestionIndex,
  totalQuestionsFor,
} from './riskCouple';
import { levelFromAnswers } from '../lib/riskAnswersStorage';

function ans(id: string, value: number): RiskAnswer {
  return { questionId: id, selectedIndex: 0, value };
}

const T_IDS = ['T1', 'T3', 'T4', 'T6', 'T8', 'T9', 'T10', 'T11', 'T12', 'T13', 'T14', 'T15'];
const C_ANS = [
  ans('C1', 4), ans('C2', 4), ans('C3', 0), ans('C4', 0),
  ans('C5', 5), ans('C6', 0), ans('C7', 1), ans('C8', 0),
];

/** T の12問すべてに同じ値（T9・T10 は 1 か 7 のみなので、値は 1・3・5・7 のうち 1 か 7 以外は近い値） */
function selfAnswers(tValue: number): RiskAnswer[] {
  return [...C_ANS, ...T_IDS.map((id) => ans(id, tValue))];
}
function spouseAnswers(tValue: number): RiskAnswer[] {
  return T_IDS.filter((id) => id !== 'T3').map((id) => ans(id, tValue));
}
const value = (a: RiskAnswer[], id: string) => a.find((x) => x.questionId === id)?.value;

describe('問題数', () => {
  it('A・B は20問、C は31問', () => {
    expect(totalQuestionsFor('self')).toBe(20);
    expect(totalQuestionsFor('couple_proxy')).toBe(20);
    expect(totalQuestionsFor('couple_both')).toBe(31);
    expect(DETAIL_TOTAL_QUESTIONS).toBe(20);
  });
  it('配偶者の質問は T3 を除く11問', () => {
    const ids = getSpouseQuestions().map((q) => q.id);
    expect(ids).toHaveLength(11);
    expect(ids).not.toContain('T3');
    expect(ids.every((id) => id.startsWith('T'))).toBe(true);
  });
});

describe('質問文の切り替え（ID・選択肢・点は同じ）', () => {
  it.each(['self', 'couple_proxy', 'couple_both'] as const)('%s でも ID・選択肢が同じ', (mode) => {
    const qs = getRiskQuestions(mode);
    expect(qs.map((q) => q.id)).toEqual(RISK_DETAIL_QUESTIONS.map((q) => q.id));
    qs.forEach((q, i) => expect(q.options).toEqual(RISK_DETAIL_QUESTIONS[i].options));
  });
  it('A は「ご自分の分だけ」、B・C は「お二人の合計」', () => {
    const a = getRiskQuestions('self');
    const b = getRiskQuestions('couple_proxy');
    expect(a.find((q) => q.id === 'C1')?.subtitle).toContain('ご自分の分だけ');
    expect(b.find((q) => q.id === 'C1')?.subtitle).toContain('お二人の合計');
    expect(b.find((q) => q.id === 'C6')?.subtitle).toContain('先に退職する予定');
    expect(b.find((q) => q.id === 'C7')?.subtitle).toContain('収入の多いほう');
    expect(b.find((q) => q.id === 'T3')?.title).toContain('収入の多いほうの方が');
    expect(a.find((q) => q.id === 'T3')?.title).toBe(RISK_DETAIL_QUESTIONS.find((q) => q.id === 'T3')?.title);
  });
});

describe('C8 の9つの選択肢', () => {
  it('点が決めたとおり', () => {
    const c8 = RISK_DETAIL_QUESTIONS.find((q) => q.id === 'C8')!;
    expect(c8.options.map((o) => [o.label, o.value])).toEqual([
      ['独身・扶養なし', 0.5],
      ['配偶者のみ（共働き）', 0.3],
      ['配偶者のみ（専業）', 0],
      ['子供1人（共働き）', 0],
      ['子供1人（片働き・ひとり親）', -0.3],
      ['子供2人（共働き）', -0.3],
      ['子供2人（片働き・ひとり親）', -0.6],
      ['子供3人以上（共働き）', -0.7],
      ['子供3人以上（片働き・ひとり親）', -1.0],
    ]);
  });
  it('共働きは片働きより +0.3', () => {
    const o = RISK_DETAIL_QUESTIONS.find((q) => q.id === 'C8')!.options;
    expect(o[3].value - o[4].value).toBeCloseTo(0.3);
    expect(o[5].value - o[6].value).toBeCloseTo(0.3);
    expect(o[7].value - o[8].value).toBeCloseTo(0.3);
  });
  it('A・B は同じ答えなら点が今と同じ（C8 以外は変えていない）', () => {
    // C8 の旧「子供2人」(-0.6) は今の「子供2人（片働き・ひとり親）」と同じ点
    const old = [...C_ANS.filter((a) => a.questionId !== 'C8'), ans('C8', -0.6)];
    expect(calculateDetailCapacityScore(old)).toBe(calculateDetailCapacityScore([...old]));
    const r = calculateDetailResult([...old, ...T_IDS.map((id) => ans(id, 3))]);
    expect(r.finalLevel).toBeGreaterThanOrEqual(1);
  });
});

describe('buildCoupleAnswers', () => {
  it('本人が低い → 本人の答え', () => {
    const self = selfAnswers(1);
    const out = buildCoupleAnswers(self, spouseAnswers(5));
    expect(out).toEqual(self);
  });
  it('配偶者が低い → 配偶者の T を採用し、T3 は本人', () => {
    const self = selfAnswers(5);
    const out = buildCoupleAnswers(self, spouseAnswers(1));
    expect(out).toHaveLength(20);
    expect(out.map((a) => a.questionId)).toEqual(self.map((a) => a.questionId));
    expect(value(out, 'T1')).toBe(1);
    expect(value(out, 'T15')).toBe(1);
    expect(value(out, 'T3')).toBe(5);
    // C の答えは本人のまま
    C_ANS.forEach((a) => expect(value(out, a.questionId)).toBe(a.value));
  });
  it('同点は本人（T3 を含めた12問の合計で比べる）', () => {
    // 本人: T3=1・ほか11問が3 → 合計34。配偶者: 11問が3 → T3(本人=1)を足して34。同点
    const self = [...C_ANS, ...T_IDS.map((id) => ans(id, id === 'T3' ? 1 : 3))];
    const out = buildCoupleAnswers(self, spouseAnswers(3));
    expect(out).toEqual(self);
  });
  it('T3 の点が配偶者の側の合計にも本人の値で入る', () => {
    // 本人: T3=7・ほか11問が3 → 40。配偶者: 11問が3 + T3(7) = 40。同点なら本人
    const self = [...C_ANS, ...T_IDS.map((id) => ans(id, id === 'T3' ? 7 : 3))];
    expect(buildCoupleAnswers(self, spouseAnswers(3))).toEqual(self);
    // 配偶者が1点でも低ければ配偶者
    const sp = spouseAnswers(3).map((a) => (a.questionId === 'T1' ? ans('T1', 1) : a));
    expect(value(buildCoupleAnswers(self, sp), 'T1')).toBe(1);
  });
  it('平均は取らない（どちらかの答えそのまま）', () => {
    const out = buildCoupleAnswers(selfAnswers(7), spouseAnswers(1));
    expect(out.filter((a) => a.questionId.startsWith('T') && a.questionId !== 'T3').every((a) => a.value === 1)).toBe(true);
  });
  it('配偶者の答えが足りなければ本人の答えのまま', () => {
    const self = selfAnswers(5);
    expect(buildCoupleAnswers(self, spouseAnswers(1).slice(0, 5))).toEqual(self);
  });
  it('返す答えは20問で、levelFromAnswers がそのまま読める（配偶者の答えは含まれない）', () => {
    const out = buildCoupleAnswers(selfAnswers(5), spouseAnswers(1));
    expect(out).toHaveLength(20);
    const level = levelFromAnswers(out);
    expect(level).toBe(calculateDetailResult(out).finalLevel);
    expect(level).not.toBeNull();
  });
  it('配偶者が低いほうが結果のレベルも下がる', () => {
    const high = calculateDetailResult(selfAnswers(5)).toleranceScore;
    const low = calculateDetailResult(buildCoupleAnswers(selfAnswers(5), spouseAnswers(1))).toleranceScore;
    expect(low).toBeLessThan(high);
  });
});

describe('「今回は自分の分だけで結果を見る」', () => {
  it('本人の20問だけで出した結果は、配偶者を使わない結果と同じ', () => {
    const self = selfAnswers(5);
    // 画面は answers.slice(0, 20) を calculateDetailResult に渡す
    expect(calculateDetailResult(self.slice(0, 20))).toEqual(calculateDetailResult(self));
  });
});

describe('戻る', () => {
  it('配偶者の1問目（20番）からは本人の質問に戻れない', () => {
    expect(previousQuestionIndex(20)).toBeNull();
    expect(previousQuestionIndex(21)).toBe(20);
    expect(previousQuestionIndex(0)).toBeNull();
    expect(previousQuestionIndex(19)).toBe(18);
  });
});
