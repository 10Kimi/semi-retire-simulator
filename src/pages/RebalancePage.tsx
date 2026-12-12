import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Layout from '../components/Layout';
import { ASSET_CLASSES, MODEL_ALLOCATIONS, MODEL_META } from '../lib/rb/types';
import type { Holdings, TargetAllocation, DeviationItem, AdjustmentItem, AdjustmentMode } from '../lib/rb/types';
import { calculateDeviation, calculateAddAdjustment, calculateSellAdjustment, estimateMonthsToRebalance, calculateEmergencyFund, applyEmergencyFund, calculatePeriod, isOverThreshold, isOverOneYear, isOverTenYears, formatUnreachable, periodSellRows, formatPeriodSellRow, countOverThreshold, REBALANCE_THRESHOLDS, DEFAULT_REBALANCE_THRESHOLD, getTotalAssets, formatCurrency, formatThousands } from '../lib/rb/logic';
import { fetchTargetAllocation, saveTargetAllocation, fetchRbProfile, saveRbProfile, clearServerLivingCost, todayInJapan, fetchMaReserveRow } from '../lib/rb/db';
import { pickMaReserve, type MaReserve, type MaReserveSource } from '../lib/rb/maReserve';
import { browserAmountStorage } from '../lib/storage/keepSetting';
import KeepAmountsControl from '../components/KeepAmountsControl';
import { allInputStorageKeys } from '../lib/simulator/localInputs';
import { allRbStorageKeys, browserStorage, loadRbAmounts,saveLocalHoldings, saveLocalLivingCost, planLivingCostMove } from '../lib/rb/localAmounts';
import { loadLatestRisk } from '../lib/riskDb';
import MfImportFlow from '../components/rb/MfImportFlow';
import AllocationDisclaimer from '../components/AllocationDisclaimer';
import { supabase } from '../lib/supabase';
import MonthlyProjection from '../components/rb/MonthlyProjection';

type Step = 'input' | 'import' | 'target' | 'result';
type SaveKind = 'snapshot' | 'profile' | 'target';

const SAVE_LABELS: Record<SaveKind, string> = {
  snapshot: '保有残高',
  profile: '生活費の設定',
  target: '目標配分',
};

function AdjustmentList({ items }: { items: AdjustmentItem[] }) {
  return (
    <div className="space-y-2">
      {items.map(item => {
        const isCash = item.key === 'cash';
        let actionLabel: string;
        if (isCash) {
          actionLabel = item.amount > 0 ? '積み増し' : '投資に回す';
        } else {
          actionLabel = item.amount > 0 ? '追加' : '売却';
        }
        return (
          <div key={item.key} className="bg-white border border-gray-200 rounded-lg px-4 py-3 flex justify-between items-center">
            <span className="text-sm">{item.label}</span>
            <span className={`text-sm font-medium ${item.amount > 0 ? 'text-emerald-700' : 'text-red-600'}`}>
              {formatThousands(item.amount)} {actionLabel}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/**
 * 売却が発生するときだけ出す口座順の注記。
 * このツールは資産クラスの金額しか持たないため「どの口座で売るか」は計算できない。
 * 判断の型（実践4-1 の原則）だけを渡して、口座別の実作業はワークシート側に寄せる。
 */
function SellAccountNote() {
  return (
    <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
      <p className="text-sm text-amber-700 mb-1">どの口座で売るか</p>
      <p className="text-xs text-amber-700/80 leading-relaxed">
        ① iDeCo・401k内のスイッチング（非課税）→ ② NISA（非課税・枠は翌年復活）→ ③ 特定口座（課税）の順に検討してください。
        特定口座で売ると含み益に約20%課税されます。口座をまたいで大きく動かすときは、口座別リバランス・ワークシートを使ってください。
      </p>
    </div>
  );
}

const SEVERITY_COLORS: Record<DeviationItem['severity'], string> = {
  ok: 'text-gray-600',
  minor: 'text-blue-600',
  warning: 'text-yellow-700',
  danger: 'text-red-600',
};

const SEVERITY_BG: Record<DeviationItem['severity'], string> = {
  ok: 'bg-white',
  minor: 'bg-blue-50 border border-blue-200',
  warning: 'bg-yellow-50 border border-yellow-300',
  danger: 'bg-red-50 border border-red-200',
};

const SEVERITY_LABELS: Record<DeviationItem['severity'], string> = {
  ok: '',
  minor: '軽微',
  warning: '要注意',
  danger: '大きなズレ',
};

const THRESHOLD_STORAGE_KEY = 'rb.rebalanceThreshold';

function loadThreshold(): number {
  try {
    const v = Number(localStorage.getItem(THRESHOLD_STORAGE_KEY));
    return (REBALANCE_THRESHOLDS as readonly number[]).includes(v) ? v : DEFAULT_REBALANCE_THRESHOLD;
  } catch {
    return DEFAULT_REBALANCE_THRESHOLD;
  }
}

/** /ma の待機資金の出どころの説明（#118）。0 として計算しているときは目立たせる */
function MaReserveNote({ source }: { source: MaReserveSource }) {
  const text: Record<MaReserveSource, string> = {
    server: '待機資金は暴落ルールのために取っておくお金なので、緊急資金と同じく現金から別枠にしています（金額は /ma の値。ここでは変えられません。預金（現金）で持っている前提です）',
    browser: '待機資金は暴落ルールのために取っておくお金なので、緊急資金と同じく現金から別枠にしています（金額はこの端末の /ma の値。ここでは変えられません。預金（現金）で持っている前提です）',
    'browser-stale': '⚠️ 待機資金はこの端末の /ma の値ですが、ほかの端末で /ma を更新したあとのため古い可能性があります。この端末で /ma を開いてパスフレーズを入れると最新になります',
    unavailable: '⚠️ 月次投資配分（/ma）の待機資金を読み込めませんでした。待機資金は 0 として計算しています。ページを再読み込みしてください',
    none: '/ma を使っている場合：この端末では /ma の待機資金を読めませんでした。待機資金は 0 として計算しています（現金をすべて投資に回せる額として扱います）。この端末で /ma を開き、金額を保存するか、パスフレーズで戻してから、このページを開き直すと、現金から別枠にします',
  };
  const warn = source !== 'server' && source !== 'browser';
  return <p className={`text-xs ${warn ? 'text-amber-700' : 'text-gray-500'}`}>{text[source]}</p>;
}

// 共通のメニューを、読み込み中・戻す画面を含む全部の画面の上に出す（FI_project #142）
export default function RebalancePage() {
  return (
    <Layout>
      <RebalancePageContent />
    </Layout>
  );
}

function RebalancePageContent() {
  const { user } = useAuth();
  const [step, setStep] = useState<Step>('input');
  const [overYearOpen, setOverYearOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [optimalLoading, setOptimalLoading] = useState(false);
  const [userRiskLevel, setUserRiskLevel] = useState<number>(4);

  // 残高入力
  const [holdings, setHoldings] = useState<Holdings>(() => {
    const h: Holdings = {};
    ASSET_CLASSES.forEach(ac => { h[ac.key] = 0; });
    return h;
  });

  // 目標配分
  const [target, setTarget] = useState<TargetAllocation>(() => {
    const t: TargetAllocation = {};
    ASSET_CLASSES.forEach(ac => { t[ac.key] = 0; });
    return t;
  });
  const [hasExistingTarget, setHasExistingTarget] = useState(false);
  const [failedSaves, setFailedSaves] = useState<SaveKind[]>([]);

  // 乖離・調整結果
  const [deviation, setDeviation] = useState<DeviationItem[]>([]);
  const [adjustMode, setAdjustMode] = useState<AdjustmentMode>('add');
  const [monthlyAmount, setMonthlyAmount] = useState('');
  const [periodMonthlyAmount, setPeriodMonthlyAmount] = useState('');
  const [periodMonths, setPeriodMonths] = useState('');
  const [threshold, setThreshold] = useState<number>(loadThreshold);
  const [expandedHint, setExpandedHint] = useState<string | null>(null);
  const [selectedPreset, setSelectedPreset] = useState<number | null>(null);
  const [showTargetUpdateBanner, setShowTargetUpdateBanner] = useState(false);

  // 緊急資金設定
  const [monthlyLivingCost, setMonthlyLivingCost] = useState<string>('');
  const [emergencyMonths, setEmergencyMonths] = useState<number>(6);
  // /ma の待機資金（現金から別枠、#118）。/rb では読むだけ
  const [maReserve, setMaReserve] = useState<MaReserve>({ amount: 0, source: 'none' });

  const changeThreshold = (v: number) => {
    setThreshold(v);
    try { localStorage.setItem(THRESHOLD_STORAGE_KEY, String(v)); } catch { /* 保存できなくても表示は続ける */ }
  };

  useEffect(() => {
    const load = async () => {
      if (!user) { setLoading(false); return; }

      const [savedTarget, profile, riskData, maRow] = await Promise.all([
        fetchTargetAllocation(user.id),
        fetchRbProfile(user.id),
        loadLatestRisk(user.id),
        fetchMaReserveRow(user.id),
      ]);
      // 残高と生活費はブラウザから（サーバーには置かない、D-065・#109）
      const storage = browserStorage(user.id);
      // /ma の値は /ma 側の「残さない」の設定に従った置き場から読む（#196）
      setMaReserve(pickMaReserve(maRow.row, browserAmountStorage('ma', user.id), user.id, maRow.failed));
      const local = storage ? loadRbAmounts(storage, user.id) : null;
      if (riskData?.final_level) setUserRiskLevel(riskData.final_level);

      if (savedTarget) {
        setTarget(savedTarget);
        setHasExistingTarget(true);
        // 旧モデル配分の検知: 現在のモデル配分と一致するか確認
        const matchesAnyPreset = Object.keys(MODEL_ALLOCATIONS).some(lv => {
          const preset = MODEL_ALLOCATIONS[Number(lv)];
          return ASSET_CLASSES.every(ac =>
            Math.abs((savedTarget[ac.key] || 0) - (preset[ac.key] || 0)) < 0.01
          );
        });
        if (!matchesAnyPreset) {
          setShowTargetUpdateBanner(true);
        }
      }
      if (local?.holdings) {
        setHoldings(local.holdings);
      }
      // #109 より前にサーバーに保存した生活費が残っていれば、ブラウザへ移してからサーバー側を消す（保存できなければ消さない）
      const move = planLivingCostMove(profile.legacy_monthly_living_cost,local?.monthlyLivingCost ?? null);
      const movedOk = move.saveToLocal == null || (storage != null && saveLocalLivingCost(storage, user.id, move.saveToLocal));
      if (move.clearServer && movedOk) await clearServerLivingCost(user.id);
      if (move.use != null) {
        setMonthlyLivingCost(String(move.use));
      }
      setEmergencyMonths(profile.emergency_months);
      setLoading(false);
    };
    load();
  }, [user]);

  if (loading) {
    return (
      <div className="py-20 flex items-center justify-center">
        <p className="text-gray-600">読み込み中...</p>
      </div>
    );
  }

  const livingCostNum = parseInt(monthlyLivingCost.replace(/[^0-9]/g, '')) || 0;
  const cashAmount = holdings['cash'] || 0;
  const emergency = calculateEmergencyFund(cashAmount, livingCostNum || null, emergencyMonths, maReserve.amount);
  const investableHoldings = applyEmergencyFund(holdings, livingCostNum || null, emergencyMonths, maReserve.amount);
  const totalAssets = getTotalAssets(investableHoldings);

  const handleHoldingChange = (key: string, value: string) => {
    const num = parseInt(value.replace(/[^0-9]/g, '')) || 0;
    setHoldings(prev => ({ ...prev, [key]: num }));
  };

  const handleTargetChange = (key: string, value: string) => {
    const num = parseFloat(value) || 0;
    setTarget(prev => ({ ...prev, [key]: num }));
  };

  const targetSum = ASSET_CLASSES.reduce((sum, ac) => sum + (target[ac.key] || 0), 0);
  const targetValid = Math.abs(targetSum - 100) < 0.01;

  const loadOptimalPF = async () => {
    setOptimalLoading(true);
    const { data } = await supabase
      .from('optimal_portfolios')
      .select('allocations')
      .eq('risk_level', userRiskLevel)
      .single();

    if (data?.allocations) {
      const optimal = data.allocations as Record<string, number>;
      const newTarget: TargetAllocation = {};
      ASSET_CLASSES.forEach(ac => { newTarget[ac.key] = optimal[ac.key] ?? 0; });
      setTarget(newTarget);
      setSelectedPreset(null);
    }
    setOptimalLoading(false);
  };

  const applyPreset = (riskLevel: number) => {
    const preset = MODEL_ALLOCATIONS[riskLevel];
    if (preset) {
      setTarget({ ...preset });
      setSelectedPreset(riskLevel);
    }
  };

  // 指定した項目を保存し、失敗した項目を failedSaves に残す
  const runSaves = async (kinds: SaveKind[]) => {
    if (!user) return;
    // 残高と生活費はブラウザだけに保存し、サーバーには送らない（D-065・#109）。サーバーに送るのは月数と目標配分（割合）だけ
    const storage = browserStorage(user.id);
    const savers: Record<SaveKind, () => Promise<boolean>> = {
      snapshot: async () => storage != null && saveLocalHoldings(storage, user.id, holdings, todayInJapan()),
      profile: async () => {
        const localOk = storage != null && saveLocalLivingCost(storage, user.id, livingCostNum || null);
        const serverOk = await saveRbProfile(user.id, emergencyMonths);
        return localOk && serverOk;
      },
      target: () => saveTargetAllocation(user.id, target),
    };
    const results = await Promise.all(kinds.map(k => savers[k]()));
    const failed = kinds.filter((_, i) => !results[i]);
    setFailedSaves(prev => [...prev.filter(k => !kinds.includes(k)), ...failed]);
  };

  const goToTarget = async () => {
    await runSaves(['snapshot', 'profile']);
    if (hasExistingTarget) {
      goToResult();
    } else {
      setStep('target');
    }
  };

  const goToResult = async () => {
    await runSaves(['target', 'profile']);
    setHasExistingTarget(true);
    setDeviation(calculateDeviation(investableHoldings, target));
    setStep('result');
  };

  const adjustmentItems = adjustMode === 'add'
    ? calculateAddAdjustment(investableHoldings, target, parseInt(monthlyAmount.replace(/[^0-9]/g, '')) || 0)
    : calculateSellAdjustment(investableHoldings, target);

  return (
    <div className="text-gray-900">
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* ヘッダー */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
              リバランス計算
            </h1>
            <p className="text-gray-600 text-sm mt-1">ポートフォリオ乖離チェック</p>
          </div>
        </div>

        {user && <KeepAmountsControl kind="rb" userId={user.id} keys={allRbStorageKeys(user.id)} extraClearKeys={allInputStorageKeys(user.id)} canChoose />}

        {/* ステップインジケーター */}
        <div className="flex items-center gap-2 mb-6">
          {[
            { key: 'input' as Step, label: '残高入力' },
            { key: 'target' as Step, label: '目標配分' },
            { key: 'result' as Step, label: '乖離・調整' },
          ].map((s, i) => (
            <div key={s.key} className="flex items-center gap-2">
              {i > 0 && <div className="w-6 h-px bg-gray-100" />}
              <button
                onClick={() => {
                  if (s.key === 'result' && hasExistingTarget) {
                    setDeviation(calculateDeviation(investableHoldings, target));
                  }
                  setStep(s.key === 'input' ? 'input' : s.key);
                }}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                step === s.key || (step === 'import' && s.key === 'input')
                  ? 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                  : 'bg-white text-gray-500 hover:text-gray-900'
              }`}>
                {s.label}
              </button>
            </div>
          ))}
        </div>

        {/* 保存の失敗の表示・MF取り込み */}
        {failedSaves.length > 0 && (
          <div role="alert" className="mb-4 p-4 rounded-xl border border-red-300 bg-red-50 text-center space-y-2">
            <p className="text-sm text-red-700">
              {failedSaves.map(k => SAVE_LABELS[k]).join('・')}を保存できませんでした。この画面の計算には反映されていますが、次に開いたときは前の内容に戻るか、入れ直しが要ります（保有残高と生活費はこのブラウザに保存します。プライベートブラウズなどでは保存できません）
            </p>
            <button
              onClick={() => runSaves(failedSaves)}
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-bold transition-colors"
            >
              もう一度保存する
            </button>
          </div>
        )}

        {step === 'import' && (
          <MfImportFlow
            onImportComplete={(imported, saved) => {
              setHoldings(imported);
              if (!saved) setFailedSaves(prev => (prev.includes('snapshot') ? prev : [...prev, 'snapshot']));
              setStep('input');
            }}
            onCancel={() => setStep('input')}
          />
        )}

        {/* STEP 1: 残高入力 */}
        {step === 'input' && (
          <>
            {/* 目標配分更新バナー */}
            {showTargetUpdateBanner && (
              <div className="bg-amber-50 border border-amber-300 rounded-2xl p-4 mb-4">
                <p className="text-sm text-amber-800 mb-2">保存した目標配分は、いまのモデル配分と違います。自分で調整した配分ならそのままで大丈夫です。モデル配分を使っていた場合は、/risk か /portfolio で採用し直してください。</p>
                <button
                  onClick={() => { setShowTargetUpdateBanner(false); setStep('target'); }}
                  className="text-xs text-amber-700 hover:text-amber-700 underline"
                >
                  目標配分を再設定する
                </button>
              </div>
            )}

            {/* MFインポートボタン */}
            <button
              onClick={() => setStep('import')}
              className="w-full py-3 mb-4 bg-white border border-gray-200 rounded-2xl text-sm text-gray-700 hover:bg-gray-100 flex items-center justify-center gap-2"
            >
              <span>📋</span> MoneyForwardの資産ページから取り込む
            </button>

            <div className="bg-gray-50 rounded-2xl p-4 mb-4">
              <h2 className="text-sm text-gray-600 mb-1">アセットクラス別 保有額（円）</h2>
              <p className="text-xs text-gray-500 mb-4">
                保有額と生活費はこの端末のブラウザにだけ保存し、サーバーには送りません。別の端末やブラウザでは入れ直してください
              </p>
              <div className="space-y-3">
                {ASSET_CLASSES.map(ac => (
                  <div key={ac.key}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <label className="text-sm">{ac.label}</label>
                        <button
                          onClick={() => setExpandedHint(expandedHint === ac.key ? null : ac.key)}
                          className="text-xs text-gray-500 hover:text-gray-900"
                        >
                          ?
                        </button>
                      </div>
                      <input
                        type="text"
                        inputMode="numeric"
                        defaultValue={holdings[ac.key] ? holdings[ac.key].toLocaleString() : ''}
                        key={`${ac.key}-${holdings[ac.key]}`}
                        onBlur={e => handleHoldingChange(ac.key, e.target.value)}
                        placeholder="0"
                        className="w-40 bg-white border border-gray-200 rounded-lg px-3 py-2 text-right text-sm focus:border-emerald-500 focus:outline-none"
                      />
                    </div>
                    {expandedHint === ac.key && (
                      <p className="text-xs text-gray-500 mt-1 ml-1">{ac.hint}</p>
                    )}
                  </div>
                ))}
              </div>

              {/* 緊急資金設定 */}
              <div className="border-t border-gray-200 mt-4 pt-4">
                <h3 className="text-xs text-gray-600 mb-3">緊急資金・待機資金（リバランス計算から除外）</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-sm">毎月の生活費（税込）</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={monthlyLivingCost}
                      onChange={e => setMonthlyLivingCost(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="例: 300,000"
                      className="w-40 bg-white border border-gray-200 rounded-lg px-3 py-2 text-right text-sm focus:border-emerald-500 focus:outline-none"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <label className="text-sm">緊急避難枠</label>
                    <select
                      value={emergencyMonths}
                      onChange={e => setEmergencyMonths(Number(e.target.value))}
                      className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm focus:border-emerald-500 focus:outline-none"
                    >
                      <option value={3}>3ヶ月</option>
                      <option value={6}>6ヶ月</option>
                      <option value={12}>12ヶ月</option>
                      <option value={24}>24ヶ月</option>
                    </select>
                  </div>
                  {(livingCostNum > 0 || emergency.reserveFund > 0) && (
                    <div className="bg-white border border-gray-200 rounded-lg p-3 space-y-1">
                      {livingCostNum > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">緊急資金</span>
                          <span className="text-orange-600">{formatCurrency(emergency.emergencyFund)}</span>
                        </div>
                      )}
                      {maReserve.source !== 'none' && maReserve.source !== 'unavailable' && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">待機資金（月次投資配分 /ma）</span>
                          <span className="text-amber-700">{formatCurrency(emergency.reserveFund)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">投資可能な現金</span>
                        <span className="text-emerald-700 font-medium">{formatCurrency(emergency.investableCash)}</span>
                      </div>
                      {cashAmount < emergency.emergencyFund + emergency.reserveFund && (
                        <p className="text-xs text-red-600 mt-1">
                          {emergency.reserveFund > 0 ? '緊急資金と待機資金の合計が現金保有額を超えています' : '緊急資金が現金保有額を超えています'}
                        </p>
                      )}
                    </div>
                  )}
                  <MaReserveNote source={maReserve.source} />
                </div>
              </div>

              <div className="border-t border-gray-200 mt-4 pt-4 flex justify-between">
                <span className="text-gray-600">投資可能資産 合計</span>
                <span className="text-lg font-bold text-emerald-700">{formatCurrency(totalAssets)}</span>
              </div>
            </div>

            <button
              onClick={goToTarget}
              disabled={totalAssets === 0}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-2xl font-bold text-lg mb-4 hover:opacity-90 transition-opacity disabled:opacity-40 text-white"
            >
              {hasExistingTarget ? '乖離を計算' : '目標配分を設定'}
            </button>

            {hasExistingTarget && (
              <button
                onClick={() => setStep('target')}
                className="w-full py-3 bg-white border border-gray-200 rounded-2xl text-sm text-gray-600 hover:bg-gray-100"
              >
                目標配分を編集
              </button>
            )}
          </>
        )}

        {/* STEP 2: 目標配分設定 */}
        {step === 'target' && (
          <>
            <div className="bg-gray-50 rounded-2xl p-4 mb-4">
              <h2 className="text-sm text-gray-600 mb-4">モデル配分プリセット（計算上の参考値）</h2>
              <div className="grid grid-cols-4 gap-2 mb-4">
                {[1, 2, 3, 4, 5, 6, 7].map(lv => {
                  const meta = MODEL_META[lv];
                  return (
                    <button
                      key={lv}
                      onClick={() => applyPreset(lv)}
                      className={`py-2 rounded-xl text-sm font-medium transition-colors ${
                        selectedPreset === lv
                          ? 'bg-emerald-600 text-white border border-emerald-500'
                          : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      <div>Lv{lv}</div>
                      <div className="text-xs opacity-70 mt-0.5">{meta.name}</div>
                    </button>
                  );
                })}
              </div>

              {selectedPreset && (
                <div className="bg-white border border-gray-200 rounded-lg p-3 mb-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">期待リターン（計算上の目安）</span>
                    <span className="text-emerald-700 font-medium">{MODEL_META[selectedPreset].expectedReturn}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">ボラティリティ</span>
                    <span className="text-orange-600 font-medium">{MODEL_META[selectedPreset].volatility}%</span>
                  </div>
                </div>
              )}

              <AllocationDisclaimer />
            </div>

            <button
              onClick={loadOptimalPF}
              disabled={optimalLoading}
              className="w-full py-3 mb-4 bg-purple-50 border border-purple-300 rounded-2xl text-sm text-purple-700 hover:bg-purple-100 transition-colors disabled:opacity-50"
            >
              {optimalLoading ? '読込中...' : '理論上の最適PFを読み込む'}
            </button>

            <div className="bg-gray-50 rounded-2xl p-4 mb-4">
              <h2 className="text-sm text-gray-600 mb-4">目標比率（%）</h2>
              <div className="space-y-3">
                {ASSET_CLASSES.map(ac => (
                  <div key={ac.key} className="flex items-center justify-between">
                    <label className="text-sm">{ac.label}</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.5"
                        min="0"
                        max="100"
                        value={target[ac.key] || ''}
                        onChange={e => handleTargetChange(ac.key, e.target.value)}
                        className="w-20 bg-white border border-gray-200 rounded-lg px-3 py-2 text-right text-sm focus:border-emerald-500 focus:outline-none"
                      />
                      <span className="text-gray-500 text-sm">%</span>
                    </div>
                  </div>
                ))}
              </div>

              <div className={`border-t border-gray-200 mt-4 pt-4 flex justify-between ${targetValid ? '' : 'text-red-600'}`}>
                <span>合計</span>
                <span className="font-bold">{targetSum.toFixed(1)}%</span>
              </div>
              {!targetValid && (
                <p className="text-xs text-red-600 mt-1 text-right">合計を100%にしてください</p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setStep('input')}
                className="flex-1 py-3 bg-white border border-gray-200 rounded-2xl text-sm text-gray-600 hover:bg-gray-100"
              >
                戻る
              </button>
              <button
                onClick={goToResult}
                disabled={!targetValid}
                className="flex-[2] py-4 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-2xl font-bold text-lg hover:opacity-90 transition-opacity disabled:opacity-40 text-white"
              >
                乖離を計算
              </button>
            </div>
          </>
        )}

        {/* STEP 3: 乖離表示 + 調整計算 */}
        {step === 'result' && (
          <>
            {/* 乖離サマリー */}
            <div className="bg-gray-50 rounded-2xl p-4 mb-4">
              <h2 className="text-sm text-gray-600 mb-1">総資産</h2>
              <p className="text-2xl font-bold text-emerald-700 mb-4">{formatCurrency(totalAssets)}</p>
              {maReserve.source !== 'server' && maReserve.source !== 'browser' && (
                <div className="-mt-2 mb-4"><MaReserveNote source={maReserve.source} /></div>
              )}

              {/* 戻す目安 */}
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm text-gray-600">戻す目安</span>
                {REBALANCE_THRESHOLDS.map(v => (
                  <button
                    key={v}
                    onClick={() => changeThreshold(v)}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      threshold === v
                        ? 'bg-emerald-600 text-white border border-emerald-500'
                        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    {v === DEFAULT_REBALANCE_THRESHOLD ? `${v}%（標準）` : `${v}%`}
                  </button>
                ))}
              </div>
              <p className="text-xs mb-0.5">
                <span className={SEVERITY_COLORS.ok}>2%未満 そのまま</span>
                <span className="text-gray-400"> ／ </span>
                <span className={SEVERITY_COLORS.minor}>2〜5% 軽微</span>
                <span className="text-gray-400"> ／ </span>
                <span className={SEVERITY_COLORS.warning}>5〜10% 要注意</span>
                <span className="text-gray-400"> ／ </span>
                <span className={SEVERITY_COLORS.danger}>10%以上 大きなズレ</span>
              </p>
              <p className="text-xs text-gray-600 mb-3">戻す目安：{threshold}%以上</p>
              {(() => {
                const n = countOverThreshold(deviation, threshold);
                return n === 0
                  ? <p className="text-sm text-emerald-700 mb-4">戻す目安を超えた資産クラスはありません。今回は何もしなくて大丈夫です</p>
                  : <p className="text-sm text-gray-800 mb-4">{n}つの資産クラスが戻す目安を超えています</p>;
              })()}

              <h2 className="text-sm text-gray-600 mb-3">アセットクラス別 乖離</h2>
              <div className="space-y-2">
                {deviation.map(d => (
                  <div key={d.key} className={`rounded-lg px-4 py-3 ${SEVERITY_BG[d.severity]}`}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium flex items-center gap-2">
                        {d.label}
                        {isOverThreshold(d.deviationRatio, threshold) && (
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-800 border border-gray-400">戻す目安</span>
                        )}
                      </span>
                      <span className="text-sm">{formatCurrency(d.amount)}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex gap-3">
                        <span className="text-gray-500">現在 {d.currentRatio.toFixed(1)}%</span>
                        <span className="text-gray-500">目標 {d.targetRatio.toFixed(1)}%</span>
                      </div>
                      <span className={`font-medium ${SEVERITY_COLORS[d.severity]}`}>
                        {d.deviationRatio >= 0 ? '+' : ''}{d.deviationRatio.toFixed(1)}%
                        {SEVERITY_LABELS[d.severity] && `（${SEVERITY_LABELS[d.severity]}）`}
                      </span>
                    </div>
                    {/* バー表示 */}
                    <div className="mt-2 flex gap-1 h-2">
                      <div
                        className="bg-emerald-500/60 rounded-sm"
                        style={{ width: `${Math.min(d.currentRatio, 100)}%` }}
                      />
                      <div
                        className="bg-gray-200 rounded-sm border border-dashed border-gray-400"
                        style={{ width: `${Math.max(0, d.targetRatio - d.currentRatio)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 調整計算 */}
            <div className="bg-gray-50 rounded-2xl p-4 mb-4">
              <h2 className="text-sm text-gray-600 mb-3">調整計算</h2>

              <div className="grid grid-cols-3 gap-2 mb-4">
                {([
                  { key: 'add' as AdjustmentMode, label: '積立のみ' },
                  { key: 'sell' as AdjustmentMode, label: '売却あり' },
                  { key: 'period' as AdjustmentMode, label: '期間指定' },
                ]).map(m => (
                  <button
                    key={m.key}
                    onClick={() => setAdjustMode(m.key)}
                    className={`py-3 rounded-xl text-sm font-medium transition-all ${
                      adjustMode === m.key
                        ? 'bg-emerald-600 text-white'
                        : 'bg-white text-gray-600 border border-gray-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>

              {/* 積立のみモード */}
              {adjustMode === 'add' && (
                <>
                  <div className="mb-4">
                    <label className="text-sm text-gray-600 mb-2 block">毎月の積立額（円）</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={monthlyAmount}
                      onChange={e => setMonthlyAmount(e.target.value.replace(/[^0-9]/g, ''))}
                      placeholder="例: 500,000"
                      className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-lg focus:border-emerald-500 focus:outline-none"
                    />
                  </div>

                  {monthlyAmount && (() => {
                    const M = parseInt(monthlyAmount.replace(/[^0-9]/g, '')) || 0;
                    const months = estimateMonthsToRebalance(investableHoldings, target, M);
                    if (months === 0) return (
                      <div className="space-y-4">
                        <p className="text-xs text-emerald-700 text-center py-3">目標配分に到達しています</p>
                        {adjustmentItems.length > 0 && (
                          <div>
                            <h4 className="text-sm text-gray-700 font-medium mb-2">今月の積立先</h4>
                            <AdjustmentList items={adjustmentItems} />
                          </div>
                        )}
                      </div>
                    );
                    if (months == null) return null;
                    if (typeof months === 'object') return (
                      <div className="space-y-4">
                        <p className="text-xs text-amber-700">目標が0%の資産クラス（{formatUnreachable(months.unreachable)}）があるため、積立だけでは戻りません。「売却あり」か「期間指定」を使ってください</p>
                        {adjustmentItems.length > 0 && (
                          <div>
                            <h4 className="text-sm text-gray-700 font-medium mb-2">今月の積立先</h4>
                            <AdjustmentList items={adjustmentItems} />
                          </div>
                        )}
                      </div>
                    );
                    const plan = calculatePeriod(investableHoldings, target, months, M);
                    if (!plan) return null;
                    return (
                      <div className="space-y-4">
                        <div>
                          <h4 className="text-sm text-gray-700 font-medium mb-2">毎月の積立先（{isOverTenYears(months) ? '10年超' : `${months}ヶ月`}、計算上の目安）</h4>
                          <AdjustmentList items={plan.monthlyItems} />
                        </div>
                        {plan.monthlyCashContribution > 0 && (
                          <p className="text-xs text-gray-600">現金の取り崩し（毎月）：{formatThousands(plan.monthlyCashContribution)}　目標より多い現金も、不足の資産クラスへ回します</p>
                        )}
                        {plan.monthlyCashDeposit > 0 && (
                          <p className="text-xs text-gray-600">現金のまま置く（毎月）：{formatThousands(plan.monthlyCashDeposit)}</p>
                        )}
                        <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-center">
                          {isOverTenYears(months)
                            ? <p className="text-sm text-gray-700">このペースでは、完了まで<span className="text-amber-700 font-bold">10年を超えます</span>（計算上の目安）</p>
                            : <p className="text-sm text-gray-700">
                                このペースで約 <span className="text-emerald-700 font-bold text-lg">{months}</span> ヶ月後にリバランス完了（計算上の目安）
                              </p>}
                        </div>
                        {isOverOneYear(months) && (
                          <div className="bg-amber-50 border border-amber-200 rounded-lg">
                            <button
                              type="button"
                              onClick={() => setOverYearOpen(o => !o)}
                              aria-expanded={overYearOpen}
                              className="w-full flex justify-between items-center px-4 py-2 text-sm text-amber-700"
                            >
                              <span>⚠ 完了まで1年超</span>
                              <span aria-hidden="true">{overYearOpen ? '−' : '＋'}</span>
                            </button>
                            {overYearOpen && (
                              <p className="px-4 pb-3 text-xs text-amber-800/80 leading-relaxed">完了まで1年を超えます。期間が長いほど、その間に相場が大きく動いたときの影響を受けやすくなります。「期間指定」で短くすることも考えてください（売らずに戻すことを優先するなら、このままでもかまいません）</p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })()}

                  {!monthlyAmount && (
                    <p className="text-xs text-gray-500 text-center py-4">毎月の積立額を入力すると計算結果を表示します</p>
                  )}
                </>
              )}

              {/* 売却ありモード */}
              {adjustMode === 'sell' && (
                <>
                  {adjustmentItems.length > 0
                    ? <AdjustmentList items={adjustmentItems} />
                    : <p className="text-xs text-gray-500 text-center py-4">調整不要です</p>
                  }
                  {adjustmentItems.some(i => i.amount < 0) && (
                    <div className="mt-4"><SellAccountNote /></div>
                  )}
                </>
              )}

              {/* 期間指定モード */}
              {adjustMode === 'period' && (() => {
                const pMonthly = parseInt(periodMonthlyAmount.replace(/[^0-9]/g, '')) || 0;
                const pMonths = parseInt(periodMonths.replace(/[^0-9]/g, '')) || 0;
                const periodResult = pMonths > 0
                  ? calculatePeriod(investableHoldings, target, pMonths, pMonthly)
                  : null;

                const completionDate = periodResult && periodResult.months > 0
                  ? (() => {
                      const d = new Date();
                      d.setMonth(d.getMonth() + periodResult.months);
                      return d.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long' });
                    })()
                  : null;

                return (
                  <>
                    <div className="space-y-3 mb-4">
                      <div>
                        <label className="text-sm text-gray-600 mb-1 block">完了希望期間（ヶ月）</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={periodMonths}
                          onChange={e => setPeriodMonths(e.target.value.replace(/[^0-9]/g, ''))}
                          placeholder="例: 12"
                          className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-lg focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray-600 mb-1 block">毎月の積立額（円・任意）</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={periodMonthlyAmount}
                          onChange={e => setPeriodMonthlyAmount(e.target.value.replace(/[^0-9]/g, ''))}
                          placeholder="例: 300,000"
                          className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-lg focus:border-emerald-500 focus:outline-none"
                        />
                      </div>
                      <p className="text-xs text-gray-600">いつもの積立を先に不足の資産クラスへ回し、足りない分だけを売ります。</p>
                    </div>

                    {periodResult && periodResult.months > 0 && (
                      <div className="mb-4 space-y-1">
                        <div className="text-xs text-gray-700 space-y-0.5">
                          <p>毎月の操作合計：{formatThousands(periodResult.monthlyTotal)}</p>
                          <div className="text-gray-500 pl-2 space-y-0.5">
                            {periodResult.monthlySellContribution > 0 && (
                              <p>売却資金の充当：{formatThousands(periodResult.monthlySellContribution)}</p>
                            )}
                            {periodResult.monthlyCashContribution > 0 && (
                              <p>現金の取り崩し：{formatThousands(periodResult.monthlyCashContribution)}</p>
                            )}
                            <p>積立：{periodResult.monthlyAmount > 0 ? formatThousands(periodResult.monthlyAmount) : 'なし'}</p>
                          </div>
                        </div>
                        {periodResult.monthlySellContribution === 0 && (
                          <p className="text-xs text-emerald-700">→ {periodResult.monthlyCashContribution > 0 ? 'いつもの積立と現金の取り崩しで足ります' : 'いつもの積立で足ります'}（売却なし）</p>
                        )}
                      </div>
                    )}

                    {periodResult && periodResult.months === 0 && (
                      <p className="text-xs text-emerald-700 text-center py-3">目標配分に到達しています</p>
                    )}

                    {periodResult && periodResult.months > 0 && (() => {
                      const N = periodResult.months;
                      const sellRows = periodSellRows(periodResult);
                      const buyOps: AdjustmentItem[] = periodResult.monthlyItems;

                      return (
                        <div className="space-y-4">
                          <h4 className="text-sm text-gray-700 font-medium">今月の操作（計算上の目安）</h4>

                          {sellRows.length > 0 && (
                            <div className="space-y-3">
                              <p className="text-xs text-red-600 mb-2">売却（毎月・分散）</p>
                              <div className="space-y-2">
                                {sellRows.map(r => (
                                  <div key={r.key} className="bg-white border border-gray-200 rounded-lg px-4 py-3 flex justify-between items-center gap-3">
                                    <span className="text-sm">{r.label}</span>
                                    <span className="text-sm font-medium text-red-600 text-right">{formatPeriodSellRow(r, N)}</span>
                                  </div>
                                ))}
                              </div>
                              <SellAccountNote />
                            </div>
                          )}

                          {buyOps.length > 0 && (
                            <div>
                              <p className="text-xs text-emerald-700 mb-2">積立（毎月）</p>
                              <AdjustmentList items={buyOps} />
                            </div>
                          )}

                          {periodResult.monthlyCashDeposit > 0 && (
                            <p className="text-xs text-gray-600">現金のまま置く：{formatThousands(periodResult.monthlyCashDeposit)}</p>
                          )}

                          <div className="bg-white border border-gray-200 rounded-lg px-4 py-3 text-center">
                            <p className="text-sm text-gray-700">
                              完了予定：<span className="text-emerald-700 font-bold">{periodResult.months}ヶ月後</span>
                              {completionDate && <span className="text-gray-500">（{completionDate}）</span>}
                            </p>
                          </div>

                          {periodResult.months > 3 && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
                              <p className="text-sm text-blue-700 mb-1">📊 月次投資アドバイザーについて</p>
                              <p className="text-xs text-blue-600/70">リバランス期間中は /rb の計画を優先してください。完了後、/ma の月次最適化が有効になります。</p>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {periodResult && periodResult.months > 0 && (
                      <MonthlyProjection
                        holdings={investableHoldings}
                        target={target}
                        periodResult={periodResult}
                      />
                    )}

                    {!periodResult && (
                      <p className="text-xs text-gray-500 text-center py-4">完了希望期間を入力すると計算結果を表示します</p>
                    )}
                  </>
                );
              })()}
            </div>

            {/* ナビゲーション */}
            <div className="flex gap-3 mb-4">
              <button
                onClick={() => setStep('input')}
                className="flex-1 py-3 bg-white border border-gray-200 rounded-2xl text-sm text-gray-600 hover:bg-gray-100"
              >
                残高を修正
              </button>
              <button
                onClick={() => setStep('target')}
                className="flex-1 py-3 bg-white border border-gray-200 rounded-2xl text-sm text-gray-600 hover:bg-gray-100"
              >
                目標配分を編集
              </button>
            </div>

            <div className="mb-4">
              <AllocationDisclaimer />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
