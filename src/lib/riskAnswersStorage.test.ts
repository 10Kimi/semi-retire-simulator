import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  clearAnswersStorage,
  levelFromAnswers,
  loadAnswersFromStorage,
  saveAnswersToStorage,
} from './riskAnswersStorage';
import { RISK_DETAIL_QUESTIONS } from '../logic/riskDetailQuestions';
import { calculateDetailResult } from '../logic/riskDetailScoring';
import type { RiskAnswer } from '../types/risk';

function memoryStorage() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
}

/** 全問、選択肢の index 番目を選んだ回答 */
function answersAt(pick: 'first' | 'last'): RiskAnswer[] {
  return RISK_DETAIL_QUESTIONS.map((q) => {
    const i = pick === 'first' ? 0 : q.options.length - 1;
    return { questionId: q.id, selectedIndex: i, value: q.options[i].value };
  });
}

describe('riskAnswersStorage（FI_project #215）', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage());
  });

  it('保存した回答を読み出せ、消せる', () => {
    const a = answersAt('first');
    saveAnswersToStorage(a);
    expect(loadAnswersFromStorage()).toEqual(a);
    clearAnswersStorage();
    expect(loadAnswersFromStorage()).toBeNull();
  });

  it('新しく保存すると置き換わる（もう一度診断する）', () => {
    saveAnswersToStorage(answersAt('first'));
    const b = answersAt('last');
    saveAnswersToStorage(b);
    expect(loadAnswersFromStorage()).toEqual(b);
  });

  it('壊れた値は null', () => {
    localStorage.setItem('risk_simple_answers', '{oops');
    expect(loadAnswersFromStorage()).toBeNull();
    localStorage.setItem('risk_simple_answers', '"x"');
    expect(loadAnswersFromStorage()).toBeNull();
  });

  it('levelFromAnswers は20問そろっていれば /risk と同じレベルを返す', () => {
    for (const pick of ['first', 'last'] as const) {
      const a = answersAt(pick);
      expect(levelFromAnswers(a)).toBe(calculateDetailResult(a).finalLevel);
    }
  });

  it('levelFromAnswers は無い・足りないときは null（/pf は「先にリスク診断」の案内を出す）', () => {
    expect(levelFromAnswers(null)).toBeNull();
    expect(levelFromAnswers(answersAt('first').slice(0, 5))).toBeNull();
  });
});
