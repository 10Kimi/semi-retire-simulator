import type { RiskAnswer, RiskQuestion } from '../types/risk';
import { RISK_DETAIL_QUESTIONS } from './riskDetailQuestions';

/**
 * 診断の受け方（FI_project #249）。選択は問題数に数えず、保存もしない。
 * - self：自分のお金だけ（20問）
 * - couple_proxy：ご夫婦・パートナーのお金で、運用は自分が任されている（20問）
 * - couple_both：ご夫婦・パートナーのお金を2人で決めている（本人20問＋配偶者11問＝31問）
 */
export type RiskMode = 'self' | 'couple_proxy' | 'couple_both';

export const BASE_QUESTION_COUNT = 20;
export const SPOUSE_QUESTION_COUNT = 11;
export const COUPLE_TOTAL_QUESTIONS = BASE_QUESTION_COUNT + SPOUSE_QUESTION_COUNT;

export function totalQuestionsFor(mode: RiskMode): number {
  return mode === 'couple_both' ? COUPLE_TOTAL_QUESTIONS : BASE_QUESTION_COUNT;
}

type Override = { title?: string; subtitle?: string };

const SELF: Record<string, Override> = {
  C1: { subtitle: 'ご自分の分だけでお答えください' },
  C2: { subtitle: 'ボーナス・コミッション含む総額。ご自分の分だけでお答えください' },
  C3: { subtitle: 'ご自分が負担する分でお答えください' },
  C4: { subtitle: '教育費・親族への金銭的支援等。ご自分が負担する分でお答えください' },
};

const COUPLE: Record<string, Override> = {
  C1: { subtitle: 'お二人の合計でお答えください' },
  C2: { subtitle: 'ボーナス・コミッション含む総額。お二人の合計でお答えください' },
  C3: { subtitle: 'お二人の負債の合計が、お二人の金融資産の合計の何割かでお答えください' },
  C4: {
    subtitle:
      '教育費・親族への金銭的支援等。お二人の支出の合計が、お二人の金融資産の合計の何割かでお答えください',
  },
  C6: { subtitle: '先に退職する予定の方の年齢でお答えください' },
  C7: { subtitle: '収入の多いほうの方の収入源に最も近いものを選んでください' },
  T3: {
    title:
      '収入の多いほうの方が万一失業した場合、今の生活水準を維持できる期間はどのくらいですか？（もう一方の収入も含め、緊急資金ベース）',
  },
};

/** 受け方に合わせて文だけを替えた本人の20問（質問の ID・選択肢・点は同じ） */
export function getRiskQuestions(mode: RiskMode): RiskQuestion[] {
  const table = mode === 'self' ? SELF : COUPLE;
  return RISK_DETAIL_QUESTIONS.map((q) => (table[q.id] ? { ...q, ...table[q.id] } : q));
}

/** 配偶者・パートナーが答える T の質問（T3 を除く11問。T3 は家計の話なので本人の答えを使う） */
export function getSpouseQuestions(): RiskQuestion[] {
  return RISK_DETAIL_QUESTIONS.filter((q) => q.section === 'tolerance' && q.id !== 'T3');
}

/**
 * 「戻る」で行ける質問の番号。行けないときは null。
 * 配偶者の1問目（本人の20問のすぐ後）からは、本人の質問・答えに戻れない。
 */
export function previousQuestionIndex(index: number): number | null {
  if (index <= 0 || index === BASE_QUESTION_COUNT) return null;
  return index - 1;
}

const T_IDS = ['T1', 'T3', 'T4', 'T6', 'T8', 'T9', 'T10', 'T11', 'T12', 'T13', 'T14', 'T15'];

/**
 * 本人の20問と配偶者の11問から、保存・計算に使う20問分を作る（純粋関数）。
 * T の12問（T3 は本人）の合計点が低いほうの答えを採る。同点は本人。平均は取らない。
 * 返す順は本人の20問と同じ。どちらの答えを採ったかは返さない。
 */
export function buildCoupleAnswers(self: RiskAnswer[], spouse: RiskAnswer[]): RiskAnswer[] {
  const selfT3 = self.find((a) => a.questionId === 'T3');
  const spouseById = new Map(spouse.map((a) => [a.questionId, a]));
  const spouseFull = T_IDS.map((id) => (id === 'T3' ? selfT3 : spouseById.get(id)));
  const selfFull = T_IDS.map((id) => self.find((a) => a.questionId === id));
  // 足りない答えがあれば本人の答えのまま返す
  if (spouseFull.some((a) => !a) || selfFull.some((a) => !a)) return self;
  const sum = (xs: (RiskAnswer | undefined)[]) => xs.reduce((s, a) => s + (a?.value ?? 0), 0);
  if (!(sum(spouseFull) < sum(selfFull))) return self;
  const replace = new Map(spouseFull.map((a) => [a!.questionId, a!]));
  return self.map((a) => replace.get(a.questionId) ?? a);
}
