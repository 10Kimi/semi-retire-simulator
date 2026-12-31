import { useEffect, useRef, useState } from 'react';
import { track } from '@vercel/analytics';
import { trackEvent } from '../../lib/siteEvents';
import FreeSignupModal from '../free/FreeSignupModal';
import { isSignupFormReady } from '../../lib/freeSignup';
import {
  RISK_POPUP_DELAY_MS,
  canAutoShowPopup,
  markPopupClosed,
  type SignupSource,
} from '../../lib/riskPopup';
import type { RiskResult } from '../../types/risk';
import type { RiskMode } from '../../logic/riskCouple';
import { RISK_LEVEL_DEFS, getRiskLevelDef } from '../../logic/riskScoring';
import { MODEL_ALLOCATIONS, MODEL_META, ASSET_CLASSES } from '../../lib/rb/types';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { adoptModelAllocation } from '../../lib/rb/db';
import AllocationDisclaimer from '../AllocationDisclaimer';
import { useIsPremium } from '../../hooks/useIsPremium';
import { RISK_TIER_DEFS, levelToTier, limitingAxisText, tierView } from '../../logic/riskTiers';

interface Props {
  result: RiskResult;
  onRetry: () => void;
  /** 名前を聞く画面を出している間は true。登録のポップアップを重ねず、閉じてから数え始める */
  holdPopup?: boolean;
  /** 診断の受け方（FI_project #249）。省略は自分のお金だけ */
  mode?: RiskMode;
  /** 2人とも答えたか（couple_both で、途中で「自分の分だけ」にしなかった） */
  bothAnswered?: boolean;
}

/** 呼び方：自分のお金だけなら「あなた」、ご夫婦・パートナーのお金なら「お二人」 */
function ownerWord(mode: RiskMode | undefined): string {
  return !mode || mode === 'self' ? 'あなた' : 'お二人';
}

/** ご夫婦・パートナーで受けた人への一言（どちらの答えで決まったかは出さない） */
function CoupleNote({ mode, bothAnswered }: { mode?: RiskMode; bothAnswered?: boolean }) {
  if (!mode || mode === 'self') return null;
  return (
    <div className="text-center text-xs text-gray-600 space-y-1" data-testid="couple-note">
      {mode === 'couple_both' && bothAnswered && (
        <p>お二人とも続けやすい水準に合わせています。</p>
      )}
      <p>見直すときも、同じ選び方で受けてください。</p>
    </div>
  );
}

function LevelBar({ level, label }: { level: number; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-xs text-gray-500 w-20 text-right shrink-0">{label}</span>
      <div className="flex-1 h-3 bg-gray-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-500 rounded-full transition-all duration-500"
          style={{ width: `${(level / 7) * 100}%` }}
        />
      </div>
      <span className="text-sm font-bold text-gray-800 w-6 text-center">{level}</span>
    </div>
  );
}

/**
 * 無料の利用者は3段階、有料の利用者（is_premium）は7段階とモデル配分（FI_project #101、D-062）。
 * 計算・保存（final_level 1〜7）はどちらも同じ。
 * 有料かどうかを読み込んでいる間はどちらも出さない（有料の人に3段階が一瞬出ないように、/pf と同じ）。
 */
export default function RiskResultDisplay({ result, onRetry, holdPopup, mode, bothAnswered }: Props) {
  const { isPremium, loading } = useIsPremium();
  const view = tierView(loading, isPremium);
  if (view === 'loading') {
    return <p className="text-sm text-gray-500 text-center py-10">結果を読み込み中...</p>;
  }
  return view === 'levels7'
    ? <PremiumRiskResult result={result} onRetry={onRetry} mode={mode} bothAnswered={bothAnswered} />
    : <FreeRiskResult result={result} onRetry={onRetry} holdPopup={holdPopup} mode={mode} bothAnswered={bothAnswered} />;
}

export function FreeRiskResult({ result, onRetry, holdPopup = false, mode, bothAnswered }: Props) {
  const { capacityScore, toleranceScore, finalLevel, gapMessage } = result;
  const tier = levelToTier(finalLevel);

  // メール登録のポップアップ（FI_project #215）。結果を先に見せ、5秒後に1回だけ出す。
  // 閉じたらこのタブでは出さない。登録した端末には次から出さない
  const formReady = isSignupFormReady();
  const [popup, setPopup] = useState<{ source: SignupSource } | null>(null);
  const openedRef = useRef(false); // 開いた（または開こうとした）ら自動では出さない
  useEffect(() => {
    if (holdPopup || !canAutoShowPopup(formReady)) return;
    const t = setTimeout(() => {
      if (openedRef.current) return;
      openedRef.current = true;
      track('risk_signup_popup_shown');
      trackEvent('signup_popup_shown');
      setPopup({ source: 'risk_popup' });
    }, RISK_POPUP_DELAY_MS);
    return () => clearTimeout(t);
  }, [formReady, holdPopup]);
  const openByButton = () => {
    openedRef.current = true;
    trackEvent('signup_cta_click');
    setPopup({ source: 'risk_button' });
  };
  const closePopup = () => {
    markPopupClosed(); // 「閉じた」の記録はモーダル側（FreeSignupModal）
    setPopup(null);
  };

  // 結果を下まで見た（一番下の印が画面に入った）。1回だけ（#243）
  const bottomRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = bottomRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        trackEvent('risk_result_bottom');
        io.disconnect();
      }
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div className="animate-fade-in space-y-6">
      {popup && (
        <FreeSignupModal
          onClose={closePopup}
          source={popup.source}
          heading={
            <>
              {ownerWord(mode)}は「{tier.name}」。
              <br />
              では、今の持ち方は、それに合っていますか？
            </>
          }
          description="長く続けるために、先に決めておく6つのことを、動画6本で無料でお届けします。1日1本ずつ、メールで届きます。"
          buttonLabel="メールで受け取る →"
          showPrivacyNote
        />
      )}
      {/* メインの段階表示 */}
      <div className="text-center">
        <p className="text-xs text-gray-500 mb-2">{ownerWord(mode)}のリスク許容度</p>
        <div className={`inline-flex items-center gap-3 px-6 py-4 rounded-xl ${tier.color}`}>
          <span className={`text-3xl font-bold ${tier.textColor}`}>{tier.name}</span>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          1年の値動きのめやす: {tier.volatility}
        </p>
      </div>

      {/* どちらが結果を決めたか（数字は出さない） */}
      <div className="bg-gray-50 rounded-xl border border-gray-200 p-5 space-y-3">
        <p className="text-sm text-gray-700 leading-relaxed">{limitingAxisText(capacityScore, toleranceScore)}</p>
        <p className="text-sm text-gray-700 leading-relaxed">{gapMessage}</p>
      </div>

      {/* 3段階の一覧 */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-bold text-gray-800 mb-3">リスク許容度の3つの段階</h3>
        <div className="space-y-1.5">
          {[...RISK_TIER_DEFS].reverse().map((def) => {
            const isActive = def.key === tier.key;
            return (
              <div
                key={def.key}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition-colors ${
                  isActive ? `${def.color} ${def.textColor} font-semibold` : 'text-gray-500'
                }`}
              >
                <span className="w-20">{def.name}</span>
                <span className="text-gray-400">{def.volatility}</span>
                {isActive && <span className="ml-auto text-xs font-bold">← {ownerWord(mode)}</span>}
              </div>
            );
          })}
        </div>
        <p className="text-xs text-gray-500 mt-3 leading-relaxed">
          ここでは方向（安定・バランス・成長）までを示しています。同じ段階の中のどの位置か、何をどれだけ持つかは、有料のプログラムで扱います。
        </p>
      </div>

      {/* 解説ページを通らずに診断した人の受け皿（FI_project #193）。有料の画面には出さない */}
      <div className="bg-blue-50 rounded-xl border border-blue-100 p-5 text-center">
        <h3 className="text-base font-bold text-gray-800 mb-2">
          次は、今の持ち方が
          <br className="sm:hidden" />
          この段階に合っているか
        </h3>
        <p className="text-sm text-gray-700 leading-relaxed mb-4 text-left">
          今の持ち方の確かめ方から、暴落の日の備えまでを、動画6本で無料で解説しています。メールで1日1本ずつお届けします。
        </p>
        {formReady ? (
          <button
            type="button"
            onClick={openByButton}
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
          >
            無料で受け取る →
          </button>
        ) : (
          <Link
            to="/free"
            className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
          >
            無料で受け取る →
          </Link>
        )}
      </div>

      <CoupleNote mode={mode} bothAnswered={bothAnswered} />

      <div className="text-center">
        <button
          onClick={onRetry}
          className="text-sm text-gray-500 hover:text-gray-700 underline"
        >
          もう一度診断する
        </button>
      </div>
      <div ref={bottomRef} aria-hidden="true" />
    </div>
  );
}

export function PremiumRiskResult({ result, onRetry, mode, bothAnswered }: Props) {
  const { capacityScore, toleranceScore, finalLevel, gapMessage, levelDef } = result;
  const { user } = useAuth();
  const [adopt, setAdopt] = useState<'idle' | 'saving' | 'done' | 'failed'>('idle');

  const handleAdopt = async () => {
    if (!user || adopt === 'saving') return;
    setAdopt('saving');
    const ok = await adoptModelAllocation(user.id, finalLevel);
    setAdopt(ok ? 'done' : 'failed');
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* メインレベル表示 */}
      <div className="text-center">
        <p className="text-xs text-gray-500 mb-2">{ownerWord(mode)}のリスク許容度</p>
        <div className={`inline-flex items-center gap-3 px-6 py-4 rounded-xl ${levelDef.color}`}>
          <span className={`text-3xl font-bold ${levelDef.textColor}`}>
            レベル {finalLevel}
          </span>
          <span className={`text-lg font-semibold ${levelDef.textColor}`}>
            {levelDef.name}
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-2">
          1年の値動きのめやす: {levelDef.volatility}
        </p>
      </div>

      {/* スコア内訳 */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-bold text-gray-800 mb-4">スコア内訳</h3>
        <div className="space-y-3">
          <LevelBar level={capacityScore} label="投資余力" />
          <LevelBar level={toleranceScore} label="投資許容度" />
        </div>
        <div className="mt-3 pt-3 border-t border-gray-100">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 w-20 text-right shrink-0">最終レベル</span>
            <span className="text-xs text-gray-400">= min({capacityScore}, {toleranceScore})</span>
            <span className="ml-auto text-sm font-bold text-gray-800">{finalLevel}</span>
          </div>
        </div>
      </div>

      {/* ギャップメッセージ */}
      <div className="bg-gray-50 rounded-xl border border-gray-200 p-5">
        <p className="text-sm text-gray-700 leading-relaxed">{gapMessage}</p>
      </div>

      {/* 7段階レベル一覧 */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-bold text-gray-800 mb-3">リスクレベル一覧</h3>
        <div className="space-y-1.5">
          {RISK_LEVEL_DEFS.map((def) => {
            const isActive = def.level === finalLevel;
            return (
              <div
                key={def.level}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs transition-colors ${
                  isActive
                    ? `${def.color} ${def.textColor} font-semibold`
                    : 'text-gray-500'
                }`}
              >
                <span className="w-5 text-center font-mono">{def.level}</span>
                <span className="w-20">{def.name}</span>
                <span className="text-gray-400">{def.volatility}</span>
                {isActive && (
                  <span className="ml-auto text-xs font-bold">← {ownerWord(mode)}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* モデル配分 */}
      <div className="bg-white rounded-xl border border-gray-200 p-5">
        <h3 className="text-sm font-bold text-gray-800 mb-3">
          Lv{finalLevel} {levelDef.name} のモデル配分（計算上の参考値）
        </h3>
        <div className="space-y-1.5 mb-3">
          {ASSET_CLASSES
            .filter(ac => (MODEL_ALLOCATIONS[finalLevel]?.[ac.key] ?? 0) > 0)
            .map(ac => (
              <div key={ac.key} className="flex justify-between text-sm px-2 py-1.5 bg-gray-50 rounded">
                <span className="text-gray-700">{ac.label}</span>
                <span className="font-medium text-gray-800">{MODEL_ALLOCATIONS[finalLevel][ac.key]}%</span>
              </div>
            ))}
        </div>
        {MODEL_META[finalLevel] && (
          <div className="flex gap-4 text-xs text-gray-500 border-t border-gray-100 pt-3">
            <span>期待リターン: {MODEL_META[finalLevel].expectedReturn}%</span>
            <span>リスク: {MODEL_META[finalLevel].volatility}%</span>
          </div>
        )}
      </div>

      {/* このPFを採用する（目標配分に設定） */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 text-center space-y-3">
        {adopt === 'done' ? (
          <>
            <p className="text-sm font-medium text-emerald-700">
              ✓ 採用しました。あなたの目標配分に設定されました
            </p>
            <p className="text-xs text-gray-500 leading-relaxed">
              次は、今の保有をこの配分に寄せる「リバランス」です。口座（NISA・iDeCo・特定など）ごとに、どの資産を売買するかを整理していきます。
            </p>
            <Link
              to="/portfolio"
              className="inline-block text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              配分をカスタマイズする →
            </Link>
          </>
        ) : (
          <>
            <button
              onClick={handleAdopt}
              disabled={adopt === 'saving' || !user}
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {adopt === 'saving' ? '保存中...' : 'このPFを採用する'}
            </button>
            {adopt === 'failed' && (
              <p role="alert" className="text-sm text-red-700">
                保存できませんでした。もう一度お試しください
              </p>
            )}
            <p className="text-xs text-gray-500">
              このLv{finalLevel}のモデル配分を、あなたの目標配分として保存します
            </p>
            <Link
              to="/portfolio"
              className="inline-block text-sm text-blue-600 hover:text-blue-800 font-medium"
            >
              その前に配分をカスタマイズする →
            </Link>
          </>
        )}
      </div>

      <AllocationDisclaimer variant="light" />

      {/* Capacity vs Tolerance 詳細 */}
      {result.gapType !== 'balanced' && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-bold text-gray-800 mb-3">
            {result.gapType === 'capacity_higher'
              ? '投資余力 > 投資許容度'
              : '投資許容度 > 投資余力'}
          </h3>
          <div className="flex gap-4">
            <div className="flex-1 text-center">
              <p className="text-xs text-gray-500 mb-1">投資余力</p>
              <p className="text-lg font-bold text-gray-800">{capacityScore}</p>
              <p className="text-xs text-gray-400">
                {getRiskLevelDef(capacityScore).name}
              </p>
            </div>
            <div className="flex items-center text-gray-300 text-lg">vs</div>
            <div className="flex-1 text-center">
              <p className="text-xs text-gray-500 mb-1">投資許容度</p>
              <p className="text-lg font-bold text-gray-800">{toleranceScore}</p>
              <p className="text-xs text-gray-400">
                {getRiskLevelDef(toleranceScore).name}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* やり直し */}
      <CoupleNote mode={mode} bothAnswered={bothAnswered} />

      <div className="text-center">
        <button
          onClick={onRetry}
          className="text-sm text-gray-500 hover:text-gray-700 underline"
        >
          もう一度診断する
        </button>
      </div>
    </div>
  );
}
