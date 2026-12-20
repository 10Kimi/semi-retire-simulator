import type { RiskAnswer } from '../types/risk';
import { DETAIL_TOTAL_QUESTIONS } from '../logic/riskDetailQuestions';
import { calculateDetailResult } from '../logic/riskDetailScoring';

const STORAGE_KEY = 'risk_simple_answers';

/** 回答データをこの端末（localStorage）に保存。未ログインの結果を /pf の段階の比較に使うほか、ログインのメールから戻ったときの復元にも使う */
export function saveAnswersToStorage(answers: RiskAnswer[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
  } catch {
    /* quota exceeded etc. — ignore */
  }
}

/** この端末に残した回答を読む。無い・壊れているときは null */
export function loadAnswersFromStorage(): RiskAnswer[] | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RiskAnswer[]) : null;
  } catch {
    return null;
  }
}

/** 保存できたあとの後始末 */
export function clearAnswersStorage() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}

/**
 * 回答（20問そろっているもの）から最終レベル（1〜7）を出す。足りない・壊れているときは null。
 * 未ログインの /pf が、この端末に残した /risk の回答から段階を比べるのに使う（FI_project #215）。
 */
export function levelFromAnswers(answers: RiskAnswer[] | null): number | null {
  if (!answers || answers.length !== DETAIL_TOTAL_QUESTIONS) return null;
  try {
    const level = calculateDetailResult(answers).finalLevel;
    return Number.isInteger(level) && level >= 1 && level <= 7 ? level : null;
  } catch {
    return null;
  }
}
