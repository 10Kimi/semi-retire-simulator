import { useState, useCallback, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import Layout from '../components/Layout';
import RiskProgressBar from '../components/risk/RiskProgressBar';
import RiskQuestionStep from '../components/risk/RiskQuestionStep';
import RiskSectionTransition from '../components/risk/RiskSectionTransition';
import RiskModeSelect from '../components/risk/RiskModeSelect';
import RiskSpouseHandover from '../components/risk/RiskSpouseHandover';
import {
  loadAnswersFromStorage,
  clearAnswersStorage,
  saveAnswersToStorage,
} from '../lib/riskAnswersStorage';
import RiskResultDisplay from '../components/risk/RiskResultDisplay';
import NicknameModal from '../components/NicknameModal';
import {
  DETAIL_CAPACITY_QUESTIONS,
  DETAIL_TOTAL_QUESTIONS,
} from '../logic/riskDetailQuestions';
import {
  type RiskMode,
  COUPLE_TOTAL_QUESTIONS,
  buildCoupleAnswers,
  getRiskQuestions,
  getSpouseQuestions,
  previousQuestionIndex,
  totalQuestionsFor,
} from '../logic/riskCouple';
import { calculateDetailResult } from '../logic/riskDetailScoring';
import { saveRiskResult, loadLatestRisk } from '../lib/riskDb';
import { trackEvent, resetPageOnce, sendRiskAnswers } from '../lib/siteEvents';
import { useAuth } from '../contexts/AuthContext';
import type { RiskAnswer, RiskResult } from '../types/risk';
import { SEOHead } from '../components/seo/SEOHead';
import { JsonLd } from '../components/seo/JsonLd';
import { softwareApplicationSchema } from '../lib/seo/schemas';

type Phase =
  | 'loading'
  | 'simple_only_redirect'
  | 'mode_select'
  | 'spouse_handover'
  | 'questions'
  | 'section_transition'
  | 'result';

type PendingSave = {
  res: RiskResult;
  answers: RiskAnswer[];
  /** ログイン前に localStorage へ退避した回答か（保存できたら消す） */
  fromStorage: boolean;
};

/** 本人の問題数（保存・計算に使う20問）。2人で答えるときは配偶者の11問が後ろに付く */
const TOTAL_QUESTIONS = DETAIL_TOTAL_QUESTIONS;
const CAPACITY_COUNT = DETAIL_CAPACITY_QUESTIONS.length;

export default function RiskPage() {
  const { user, loading: authLoading } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [phase, setPhase] = useState<Phase>('loading');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [mode, setMode] = useState<RiskMode>('self');
  const [bothAnswered, setBothAnswered] = useState(false);
  const [answers, setAnswers] = useState<(RiskAnswer | null)[]>(
    () => new Array(COUPLE_TOTAL_QUESTIONS).fill(null)
  );
  const [result, setResult] = useState<RiskResult | null>(null);
  const [saving, setSaving] = useState(false);
  const [failedSave, setFailedSave] = useState<PendingSave | null>(null);
  const [restored, setRestored] = useState(false);
  const [showNicknameModal, setShowNicknameModal] = useState(false);

  const persistResult = useCallback(async (userId: string, save: PendingSave) => {
    setSaving(true);
    setFailedSave(null);
    const id = await saveRiskResult(
      userId,
      save.res.capacityScore,
      save.res.toleranceScore,
      save.res.finalLevel,
      save.answers,
      'detail'
    );
    setSaving(false);
    if (!id) {
      setFailedSave(save);
      return;
    }
    if (save.fromStorage) clearAnswersStorage();
  }, []);

  const questions = useMemo(
    () => [...getRiskQuestions(mode), ...(mode === 'couple_both' ? getSpouseQuestions() : [])],
    [mode]
  );
  const totalQuestions = totalQuestionsFor(mode);
  const isSpouseStep = questionIndex >= TOTAL_QUESTIONS;
  const currentQuestion = questions[questionIndex];
  const selectedAnswer = answers[questionIndex];

  // 初期判定: ログイン済みで過去 version='simple' のみのユーザーは強制リダイレクト画面に遷移
  // マジックリンク復元中（show_result=1）は別 useEffect で処理するため、ここではスキップ
  useEffect(() => {
    if (authLoading) return;
    if (phase !== 'loading') return;
    if (searchParams.get('show_result') === '1' && user) return;

    if (!user) {
      setPhase('mode_select');
      return;
    }

    let cancelled = false;
    loadLatestRisk(user.id)
      .then((data) => {
        if (cancelled) return;
        if (data && data.version === 'simple') {
          setPhase('simple_only_redirect');
        } else {
          setPhase('mode_select');
        }
      })
      .catch(() => {
        if (cancelled) return;
        setPhase('mode_select');
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, user, phase, searchParams]);

  // マジックリンクから着地（?show_result=1）
  useEffect(() => {
    if (authLoading || restored) return;
    if (searchParams.get('show_result') !== '1') return;
    if (!user) return;

    const saved = loadAnswersFromStorage();
    if (saved && saved.length === TOTAL_QUESTIONS) {
      setRestored(true);
      const res = calculateDetailResult(saved);
      setResult(res);
      setPhase('result');
      if (!user.user_metadata?.full_name) {
        setShowNicknameModal(true);
      }

      persistResult(user.id, { res, answers: saved, fromStorage: true });

      setSearchParams({}, { replace: true });
    } else {
      // 復元データ無効（localStorage 空 / 長さ不一致 / 別ブラウザ着地など）
      // URL から show_result を消し、初期判定 useEffect の通常フロー
      // （loadLatestRisk → simple_only_redirect or questions）に委ねる
      setRestored(true);
      setSearchParams({}, { replace: true });
    }
  }, [authLoading, user, searchParams, restored, setSearchParams, persistResult]);

  const showResult = useCallback(
    async (validAnswers: RiskAnswer[]) => {
      const res = calculateDetailResult(validAnswers);
      setResult(res);
      setPhase('result');
      trackEvent('risk_result'); // 結果が出たことだけ。点数・段階は送らない（#242）
      // 答えの番号と段階は、sid も付けず別の受け口へ匿名で1回だけ（#243、D-128）
      sendRiskAnswers(
        validAnswers.map((a) => a.selectedIndex),
        res.finalLevel
      );
      if (user && !user.user_metadata?.full_name) {
        setShowNicknameModal(true);
      }

      if (user) {
        await persistResult(user.id, { res, answers: validAnswers, fromStorage: false });
      } else {
        // 未ログイン：結果はその場で出す（FI_project #215）。回答はこの端末にだけ残し、/pf の段階の比較に使う
        saveAnswersToStorage(validAnswers);
      }
    },
    [user, persistResult]
  );

  const startDiagnosis = useCallback(() => {
    setAnswers(new Array(COUPLE_TOTAL_QUESTIONS).fill(null));
    setQuestionIndex(0);
    setBothAnswered(false);
    setPhase('mode_select');
  }, []);

  const handleModeSelect = useCallback((m: RiskMode) => {
    setMode(m);
    setAnswers(new Array(COUPLE_TOTAL_QUESTIONS).fill(null));
    setQuestionIndex(0);
    setBothAnswered(false);
    setPhase('questions');
  }, []);

  /** 本人の20問だけで結果を出す（A・B、または C で「今回は自分の分だけ」） */
  const finishSelf = useCallback(
    (all: (RiskAnswer | null)[]) => {
      const own = all.slice(0, TOTAL_QUESTIONS).filter((a): a is RiskAnswer => a !== null);
      setBothAnswered(false);
      showResult(own);
    },
    [showResult]
  );

  const handleSelect = useCallback(
    (index: number, value: number) => {
      setAnswers((prev) => {
        const next = [...prev];
        next[questionIndex] = {
          questionId: currentQuestion.id,
          selectedIndex: index,
          value,
        };
        return next;
      });
    },
    [questionIndex, currentQuestion]
  );

  const handleNext = useCallback(() => {
    if (!answers[questionIndex]) return;

    // 道のりの計測：N問目に答えた（番号だけ。答えの中身は送らない、FI_project #242）
    trackEvent('risk_answer', { step: questionIndex + 1 });

    const nextIndex = questionIndex + 1;

    if (nextIndex >= totalQuestions) {
      if (mode === 'couple_both') {
        // 2人とも答えた：T の12問の合計点が低いほうの答えで20問分を作る
        const own = answers.slice(0, TOTAL_QUESTIONS).filter((a): a is RiskAnswer => a !== null);
        const spouse = answers.slice(TOTAL_QUESTIONS).filter((a): a is RiskAnswer => a !== null);
        setBothAnswered(true);
        showResult(buildCoupleAnswers(own, spouse));
      } else {
        finishSelf(answers);
      }
      return;
    }

    if (mode === 'couple_both' && nextIndex === TOTAL_QUESTIONS) {
      setQuestionIndex(nextIndex);
      setPhase('spouse_handover');
      return;
    }

    if (questionIndex < CAPACITY_COUNT && nextIndex >= CAPACITY_COUNT) {
      setQuestionIndex(nextIndex);
      setPhase('section_transition');
      return;
    }

    setQuestionIndex(nextIndex);
  }, [questionIndex, answers, showResult, finishSelf, mode, totalQuestions]);

  const handleBack = useCallback(() => {
    // 配偶者の1問目からは、本人の質問・答えに戻れない
    const prev = previousQuestionIndex(questionIndex);
    if (prev === null) return;
    setQuestionIndex(prev);
    setPhase('questions');
  }, [questionIndex]);

  const handleSectionContinue = useCallback(() => {
    setPhase('questions');
  }, []);

  const handleRetry = useCallback(() => {
    resetPageOnce('/risk'); // やり直しは、また1問目から数える（#242）
    setQuestionIndex(0);
    setAnswers(new Array(COUPLE_TOTAL_QUESTIONS).fill(null));
    setResult(null);
    setFailedSave(null);
    setRestored(false);
    setBothAnswered(false);
    setPhase('mode_select');
  }, []);

  if (authLoading && searchParams.get('show_result') === '1') {
    return (
      <>
        <SEOHead
          title="リスク許容度診断｜20問で資産運用の適正レベルを判定"
          description="Risk Capacity（財務体力）とRisk Tolerance（心理耐性）の両軸で、あなたのリスク許容度を3段階（安定重視・バランス・成長重視）で判定します。米国大学の学術調査ベースで日本向けに設計した20問・約5分。"
          canonical="/risk"
        />
      <Layout>
        <main className="max-w-lg mx-auto px-4 py-20 text-center">
          <p className="text-sm text-gray-500">ログインを確認中...</p>
        </main>
      </Layout>
      </>
    );
  }

  return (
    <>
      <SEOHead
        title="リスク許容度診断｜20問で資産運用の適正レベルを判定"
        description="Risk Capacity（財務体力）とRisk Tolerance（心理耐性）の両軸で、あなたのリスク許容度を3段階（安定重視・バランス・成長重視）で判定します。米国大学の学術調査ベースで日本向けに設計した20問・約5分。"
        canonical="/risk"
      />
      <JsonLd
        data={softwareApplicationSchema({
          name: 'リスク許容度診断',
          description:
            '20問の質問で投資家としてのリスク許容度（安定重視・バランス・成長重視の3段階）を判定する診断ツール。米国大学の学術調査ベースで日本向けに設計。',
          url: '/risk',
        })}
      />
    <Layout>
      <main className="max-w-lg mx-auto px-4 py-6 md:py-10">
        {/* 初期判定中 */}
        {phase === 'loading' && (
          <p className="text-center text-sm text-gray-500 py-20">読み込み中...</p>
        )}

        {/* 過去 simple のみユーザー向け案内（強制リダイレクト UX） */}
        {phase === 'simple_only_redirect' && (
          <div className="space-y-6 py-8">
            <h1 className="text-lg md:text-xl font-bold text-gray-800">
              詳細診断（20問）に統一しています
            </h1>
            <div className="text-sm text-gray-700 leading-loose space-y-4">
              <p>以前、簡易診断を受けていただきありがとうございます。</p>
              <p>
                サイトのリニューアルに伴い、現在は詳細診断（20問・米国大学の学術調査ベース）に統一しました。
              </p>
              <p>
                過去の簡易診断結果は保管されません。お手数ですが、改めて詳細診断をお受けください。
              </p>
            </div>
            <button
              onClick={startDiagnosis}
              className="w-full bg-blue-600 text-white text-sm font-semibold rounded-lg py-3 md:py-2.5 hover:bg-blue-700 transition-colors min-h-[44px]"
            >
              詳細診断を始める →
            </button>
          </div>
        )}

        {/* Header */}
        {phase !== 'result' && phase !== 'loading' && phase !== 'simple_only_redirect' && (
          <div className="text-center mb-6">
            <h1 className="text-lg md:text-xl font-bold text-gray-800 mb-1">
              リスク許容度診断
            </h1>
            <p className="text-xs text-gray-500">
              {phase === 'mode_select'
                ? '約5分 ・ 全20問（ご夫婦・パートナーの2人で答える場合は31問）'
                : `約5分 ・ 全${totalQuestions}問`}
            </p>
          </div>
        )}

        {/* 診断を始める前の1行（FI_project #243、D-128） */}
        {((phase === 'questions' && questionIndex === 0) || phase === 'mode_select') && (
          <p className="text-xs text-gray-500 text-center mb-4" data-testid="risk-anon-notice">
            答えは、名前やメールと結びつけず、サービスの改善のために集計します
          </p>
        )}

        {phase === 'mode_select' && <RiskModeSelect onSelect={handleModeSelect} />}

        {phase === 'spouse_handover' && (
          <RiskSpouseHandover
            onContinue={() => setPhase('questions')}
            onSkip={() => finishSelf(answers)}
          />
        )}

        {/* Progress bar */}
        {(phase === 'questions' || phase === 'section_transition') && (
          <RiskProgressBar current={questionIndex + 1} total={totalQuestions} />
        )}

        {/* Section label */}
        {phase === 'questions' && currentQuestion && (
          <div className="mb-4">
            <span
              className={`inline-block text-xs px-2 py-0.5 rounded-full font-medium ${
                currentQuestion.section === 'capacity'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-purple-100 text-purple-700'
              }`}
            >
              {currentQuestion.section === 'capacity' ? '投資余力' : '投資許容度'}
            </span>
            {isSpouseStep && (
              <span className="ml-2 inline-block text-xs px-2 py-0.5 rounded-full font-medium bg-amber-100 text-amber-700">
                配偶者・パートナーの方
              </span>
            )}
          </div>
        )}

        {/* Questions */}
        {phase === 'questions' && currentQuestion && (
          <RiskQuestionStep
            key={currentQuestion.id}
            question={currentQuestion}
            selectedIndex={selectedAnswer?.selectedIndex ?? null}
            onSelect={handleSelect}
            onNext={handleNext}
            onBack={handleBack}
            isFirst={previousQuestionIndex(questionIndex) === null}
          />
        )}

        {phase === 'section_transition' && (
          <RiskSectionTransition onContinue={handleSectionContinue} />
        )}

        {phase === 'result' && result && (
          <>
            {saving && (
              <p className="text-center text-xs text-gray-400 mb-4">
                結果を保存中...
              </p>
            )}
            {failedSave && user && (
              <div role="alert" className="bg-red-50 border border-red-200 rounded-xl p-4 mb-4 text-center space-y-2">
                <p className="text-sm text-red-700">
                  診断結果を保存できませんでした。保存するまで、各ツールにはこの結果が反映されません
                </p>
                <button
                  onClick={() => persistResult(user.id, failedSave)}
                  className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition-colors"
                >
                  もう一度保存する
                </button>
              </div>
            )}
            <RiskResultDisplay
              result={result}
              onRetry={handleRetry}
              holdPopup={showNicknameModal}
              mode={mode}
              bothAnswered={bothAnswered}
            />
            {showNicknameModal && (
              <NicknameModal onDone={() => setShowNicknameModal(false)} />
            )}
          </>
        )}
      </main>
    </Layout>
    </>
  );
}
