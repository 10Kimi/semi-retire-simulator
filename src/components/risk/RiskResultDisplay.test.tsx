import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import type { RiskResult } from '../../types/risk';
import { getRiskLevelDef } from '../../logic/riskScoring';

// 無料は3段階、有料（is_premium）は7段階とモデル配分（FI_project #101、D-062）
const premium = { value: false, loading: false };
vi.mock('../../hooks/useIsPremium', () => ({
  useIsPremium: () => ({ isPremium: premium.value, loading: premium.loading, refresh: () => {} }),
}));
vi.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'u1' } }),
}));
vi.mock('../../lib/rb/db', () => ({
  adoptModelAllocation: vi.fn(),
}));

import RiskResultDisplay from './RiskResultDisplay';

function result(finalLevel: number, capacityScore = finalLevel, toleranceScore = finalLevel): RiskResult {
  return {
    capacityScore,
    toleranceScore,
    finalLevel,
    gapType: capacityScore === toleranceScore ? 'balanced' : capacityScore > toleranceScore ? 'capacity_higher' : 'tolerance_higher',
    gapMessage: 'テスト用のメッセージ',
    levelDef: getRiskLevelDef(finalLevel),
  };
}

function render(r: RiskResult): string {
  return renderToStaticMarkup(
    <MemoryRouter>
      <RiskResultDisplay result={r} onRetry={() => {}} />
    </MemoryRouter>,
  );
}

describe('RiskResultDisplay', () => {
  beforeEach(() => { premium.value = false; premium.loading = false; });

  it('有料かどうかを読み込んでいる間は、3段階も7段階も出さない', () => {
    premium.value = true;
    premium.loading = true;
    const html = render(result(5, 6, 5));
    expect(html).toContain('読み込み中');
    expect(html).not.toContain('バランス');
    expect(html).not.toContain('レベル 5');
  });

  it('無料：3段階の名前を出し、レベル番号・モデル配分・採用ボタンは出さない', () => {
    const html = render(result(5, 6, 5));
    expect(html).toContain('バランス');
    expect(html).toContain('安定重視');
    expect(html).toContain('成長重視');
    expect(html).not.toContain('レベル 5');
    expect(html).not.toContain('やや積極型');
    expect(html).not.toContain('モデル配分');
    expect(html).not.toContain('このPFを採用する');
    expect(html).not.toContain('min(');
  });

  it('無料：「リスク許容度の3つの段階」の一覧は 成長重視 → バランス → 安定重視 の順', () => {
    const html = render(result(5, 6, 5));
    const sec = html.slice(html.indexOf('リスク許容度の3つの段階'));
    const g = sec.indexOf('成長重視');
    const b = sec.indexOf('バランス');
    const s = sec.indexOf('安定重視');
    expect(g).toBeGreaterThan(-1);
    expect(g).toBeLessThan(b);
    expect(b).toBeLessThan(s);
  });

  it('無料：Lv6・Lv7 はどちらも成長重視', () => {
    expect(render(result(6))).toContain('成長重視');
    expect(render(result(7))).toContain('成長重視');
  });

  it('無料の解説動画の案内の枠は無料の結果にだけ出す。ボタンは /free へ移らず同じポップアップを開く（#215）', () => {
    const free = render(result(5, 6, 5));
    expect(free).toContain('次は、今の持ち方が');
    expect(free).toContain('無料で受け取る →');
    expect(free).not.toContain('href="/free"');
    premium.value = true;
    const paid = render(result(5, 6, 5));
    expect(paid).not.toContain('無料で受け取る →');
    expect(paid).not.toContain('href="/free"');
  });

  it('ポップアップは結果を先に見せる：最初の描画では出ていない（5秒後に出る）', () => {
    expect(render(result(5, 6, 5))).not.toContain('data-testid="free-signup-modal"');
  });

  it('ポップアップは有料の結果には出さない（コンポーネントごと別）', () => {
    premium.value = true;
    expect(render(result(5, 6, 5))).not.toContain('メールで受け取る');
  });

  it('有料：7段階・モデル配分・採用ボタンのまま', () => {
    premium.value = true;
    const html = render(result(5, 6, 5));
    expect(html).toContain('レベル 5');
    expect(html).toContain('やや積極型');
    expect(html).toContain('モデル配分');
    expect(html).toContain('このPFを採用する');
    expect(html).not.toContain('リスク許容度の3つの段階');
  });
});
