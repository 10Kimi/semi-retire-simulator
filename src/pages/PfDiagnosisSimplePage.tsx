import { useState, useEffect, useCallback } from 'react';
import { trackEvent } from '../lib/siteEvents';
import Layout from '../components/Layout';
import { ASSET_CLASSES } from '../logic/portfolioAllocation';
import {
  calculatePfDiagnosis,
  analyzePfGap,
  type PfHoldings,
  type PfDiagnosisResult,
  type PfGapResult,
} from '../logic/pfSimple';
import { loadAssetClassParams, buildMarketDataFromParams } from '../lib/assetClassParamsDb';
import { loadLatestRisk } from '../lib/riskDb';
import { buildPfSaveInput, savePfWithSnapshot } from '../lib/diagnosisDb';
import { useAuth } from '../contexts/AuthContext';
import { browserInputStorage, loadPfHoldings, savePfHoldings } from '../lib/simulator/localInputs';
import { useIsPremium } from '../hooks/useIsPremium';
import { loadAnswersFromStorage, levelFromAnswers } from '../lib/riskAnswersStorage';
import { tierView } from '../logic/riskTiers';
import { PfAssessmentBadge, PfResultView } from '../components/pf/PfResultView';
import { SEOHead } from '../components/seo/SEOHead';
import { JsonLd } from '../components/seo/JsonLd';
import { softwareApplicationSchema } from '../lib/seo/schemas';

type Phase = 'input' | 'result';

// 資産クラスをカテゴリで分類
export const CATEGORIES = [
  { label: '株式', keys: ['japan_equity', 'us_equity', 'developed_equity', 'emerging_equity'] },
  { label: '債券', keys: ['japan_bond', 'developed_bond', 'emerging_bond'] },
  { label: 'REIT', keys: ['japan_reit', 'developed_reit', 'emerging_reit'] },
  { label: 'その他', keys: ['commodity', 'gold', 'cash'] },
];

export default function PfDiagnosisSimplePage() {
  const { user } = useAuth();
  // 無料は3段階、有料（is_premium）は7段階（FI_project #101、D-062）。計算・保存は7段階のまま。
  // 有料かどうかを読み込んでいる間は「読み込み中」にして、有料の人に3段階が一瞬出ないようにする
  const { isPremium, loading: premiumLoading } = useIsPremium();
  const view = tierView(premiumLoading, isPremium);

  // 保有額はこの端末のブラウザに保存し、次に開いたとき戻す（#198）。読めなければ 0
  const [holdings, setHoldings] = useState<PfHoldings>(() => {
    const storage = user ? browserInputStorage() : null;
    const saved = storage && user ? loadPfHoldings(storage, user.id) : null;
    if (saved) return saved;
    const init: PfHoldings = {};
    for (const ac of ASSET_CLASSES) init[ac.key] = 0;
    return init;
  });
  const userId = user?.id;
  useEffect(() => {
    const storage = userId ? browserInputStorage() : null;
    if (storage && userId) savePfHoldings(storage, userId, holdings);
  }, [holdings, userId]);
  const [phase, setPhase] = useState<Phase>('input');
  const [diagResult, setDiagResult] = useState<PfDiagnosisResult | null>(null);
  const [gapResult, setGapResult] = useState<PfGapResult | null>(null);
  const [assessmentLevel, setAssessmentLevel] = useState<number | null>(null);
  const [assessmentId, setAssessmentId] = useState<string | null>(null);
  const [assessedAt, setAssessedAt] = useState<string | null>(null);
  const [marketData, setMarketData] = useState<{
    assetReturns: Record<string, number>;
    assetRisks: Record<string, number>;
    correlationMatrix: Record<string, Record<string, number>>;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  // 初期読み込み: リスク診断スコア + 市場データ
  useEffect(() => {
    async function init() {
      // リスク診断スコアを読み込み。未ログインは、この端末に残した /risk の回答から出す（FI_project #215）
      if (!user) {
        const level = levelFromAnswers(loadAnswersFromStorage());
        if (level !== null) setAssessmentLevel(level);
      } else {
        const latest = await loadLatestRisk(user.id);
        if (latest) {
          setAssessmentLevel(latest.final_level);
          setAssessmentId(latest.id);
          setAssessedAt(latest.created_at);
        }
      }

      // 市場データを読み込み
      const params = await loadAssetClassParams();
      if (params && params.length > 0) {
        setMarketData(buildMarketDataFromParams(params));
      }

      setLoading(false);
    }
    init();
  }, [user]);

  const handleInputChange = useCallback((key: string, value: string) => {
    const num = value === '' ? 0 : parseFloat(value);
    if (isNaN(num) || num < 0) return;
    trackEvent('pf_start'); // 入力を始めたことだけ。金額・割合は送らない（#242）
    setHoldings(prev => ({ ...prev, [key]: num }));
  }, []);

  const totalAmount = ASSET_CLASSES.reduce((sum, ac) => sum + (holdings[ac.key] ?? 0), 0);

  const handleCalculate = useCallback(() => {
    const result = calculatePfDiagnosis(
      holdings,
      marketData?.assetReturns,
      marketData?.assetRisks,
      marketData?.correlationMatrix,
    );
    setDiagResult(result);

    if (assessmentLevel !== null) {
      setGapResult(analyzePfGap(result.riskLevel, assessmentLevel));
    }

    setPhase('result');
    trackEvent('pf_result');

    // Supabase保存（fire-and-forget・失敗してもUIは止めない）
    // 金額は送らず割合だけ（D-065）
    if (user) {
      void savePfWithSnapshot(buildPfSaveInput({
        holdings,
        expectedReturn: result.expectedReturn,
        volatility: result.volatility,
        riskLevel: result.riskLevel,
        assessmentLevel,
        assessmentId,
        assessedAt,
      }));
    }
  }, [holdings, marketData, assessmentLevel, assessmentId, assessedAt, user]);

  const handleRetry = useCallback(() => {
    setPhase('input');
    setDiagResult(null);
    setGapResult(null);
  }, []);

  if (loading || view === 'loading') {
    return (
      <>
        <SEOHead
          title="ポートフォリオ診断｜現在の資産配分のリスク量を計算"
          description="保有資産を13アセットクラスで入力すると、ボラティリティと期待リターンを算出。あなたのリスク許容度とのギャップも可視化します。"
          canonical="/pf"
        />
      <Layout>
        <main className="max-w-2xl mx-auto px-4 py-10 text-center">
          <p className="text-sm text-gray-500">データを読み込み中...</p>
        </main>
      </Layout>
      </>
    );
  }

  return (
    <>
      <SEOHead
        title="ポートフォリオ診断｜現在の資産配分のリスク量を計算"
        description="保有資産を13アセットクラスで入力すると、ボラティリティと期待リターンを算出。あなたのリスク許容度とのギャップも可視化します。"
        canonical="/pf"
      />
      <JsonLd
        data={softwareApplicationSchema({
          name: 'ポートフォリオ診断',
          description:
            '13アセットクラスで保有資産を入力すると、ボラティリティ・期待リターン・リスクレベルを計算する診断ツール。',
          url: '/pf',
        })}
      />
    <Layout>
      <main className="max-w-2xl mx-auto px-4 py-6 md:py-10">
        {phase === 'input' && (
          <div className="animate-fade-in">
            <div className="text-center mb-6">
              <h1 className="text-lg md:text-xl font-bold text-gray-800 mb-1">
                ポートフォリオ診断
              </h1>
              <p className="text-xs text-gray-500">
                現在の保有資産を入力して、ポートフォリオのリスクレベルを診断します
              </p>
            </div>

            {/* リスク診断スコア表示 */}
            {assessmentLevel !== null && (
              <PfAssessmentBadge assessmentLevel={assessmentLevel} isPremium={view === 'levels7'} />
            )}
            {assessmentLevel === null && (
              <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
                <p className="text-xs text-gray-500">
                  リスク診断がまだ完了していません。先に
                  <a href="/risk" className="text-blue-600 hover:text-blue-800 font-medium"> リスク診断 </a>
                  を行うと、ギャップ分析が表示されます。
                </p>
              </div>
            )}

            {/* 資産入力フォーム */}
            <p className="text-xs text-gray-500 mb-1">
              リスク許容度診断と同じ範囲（ご自分の分だけ／お二人の合計）のお金で入れてください。
            </p>
            <p className="text-xs text-gray-500 mb-3">
              {user
                ? '入力はこの端末のブラウザに保存されます（別の端末・ブラウザでは引き継がれません）。'
                : '入力した金額は、保存も送信もしません。'}
            </p>
            <div className="space-y-6">
              {CATEGORIES.map(cat => (
                <div key={cat.label}>
                  <h3 className="text-sm font-bold text-gray-700 mb-2 border-b border-gray-200 pb-1">
                    {cat.label}
                  </h3>
                  <div className="space-y-2">
                    {cat.keys.map(key => {
                      const ac = ASSET_CLASSES.find(a => a.key === key);
                      if (!ac) return null;
                      return (
                        <div key={key} className="flex items-center gap-3">
                          <label className="text-xs text-gray-600 w-44 shrink-0">
                            {ac.label}
                          </label>
                          <div className="flex-1 flex items-center gap-1">
                            <input
                              type="number"
                              min="0"
                              step="1"
                              value={holdings[key] || ''}
                              onChange={e => handleInputChange(key, e.target.value)}
                              placeholder="0"
                              className="w-full border border-gray-300 rounded px-3 py-2 text-sm text-right min-h-[44px]"
                            />
                            <span className="text-xs text-gray-400 shrink-0">万円</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            {/* 合計 + 計算ボタン */}
            <div className="mt-6 pt-4 border-t border-gray-200">
              <div className="flex justify-between items-center mb-4">
                <span className="text-sm font-bold text-gray-700">合計</span>
                <span className="text-lg font-bold text-gray-800">
                  {totalAmount.toLocaleString()} 万円
                </span>
              </div>
              <button
                onClick={handleCalculate}
                disabled={totalAmount === 0}
                className="w-full py-3 bg-blue-600 text-white text-sm font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors min-h-[44px]"
              >
                診断する
              </button>
            </div>
          </div>
        )}

        {phase === 'result' && diagResult && (
          <PfResultView
            diagResult={diagResult}
            gapResult={gapResult}
            assessmentLevel={assessmentLevel}
            isPremium={view === 'levels7'}
            onRetry={handleRetry}
          />
        )}
      </main>
    </Layout>
    </>
  );
}
