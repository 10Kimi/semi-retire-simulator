import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import type { RiskResult } from '../../types/risk';
import { getRiskLevelDef } from '../../logic/riskScoring';

vi.mock('../../hooks/useIsPremium', () => ({
  useIsPremium: () => ({ isPremium: false, loading: false, refresh: () => {} }),
}));
vi.mock('../../contexts/AuthContext', () => ({
  useAuth: () => ({ user: { id: 'u1' } }),
}));
vi.mock('../../lib/rb/db', () => ({ adoptModelAllocation: vi.fn() }));

import RiskModeSelect from './RiskModeSelect';
import RiskSpouseHandover from './RiskSpouseHandover';
import RiskResultDisplay from './RiskResultDisplay';

const r: RiskResult = {
  capacityScore: 4,
  toleranceScore: 4,
  finalLevel: 4,
  gapType: 'balanced',
  gapMessage: 'テスト',
  levelDef: getRiskLevelDef(4),
};

function result(mode?: 'self' | 'couple_proxy' | 'couple_both', bothAnswered = false) {
  return renderToStaticMarkup(
    <MemoryRouter>
      <RiskResultDisplay result={r} onRetry={() => {}} mode={mode} bothAnswered={bothAnswered} />
    </MemoryRouter>,
  );
}

describe('RiskModeSelect', () => {
  it('3つの選択肢と、31問の案内が出る', () => {
    const html = renderToStaticMarkup(<RiskModeSelect onSelect={() => {}} />);
    expect(html).toContain('これから運用を考えるお金は、どれですか？');
    expect(html).toContain('A：自分のお金だけ');
    expect(html).toContain('B：ご夫婦・パートナーのお金（運用は自分が任されている）');
    expect(html).toContain('C：ご夫婦・パートナーのお金（2人で決めている）');
    expect(html).toContain('あとで配偶者・パートナーの方にも答えてもらいます');
  });
});

describe('RiskSpouseHandover', () => {
  it('交代の文と、自分の分だけで結果を見る入口が出る', () => {
    const html = renderToStaticMarkup(<RiskSpouseHandover onContinue={() => {}} onSkip={() => {}} />);
    expect(html).toContain('ここから、配偶者・パートナーの方に代わってください');
    expect(html).toContain('相談せずに、お一人で答えてください');
    expect(html).toContain('今回は自分の分だけで結果を見る');
  });
});

describe('結果の画面（couple）', () => {
  it('A は今のまま（あなた・追加の文なし）', () => {
    const html = result('self');
    expect(html).toContain('あなたのリスク許容度');
    expect(html).not.toContain('同じ選び方で受けてください');
  });
  it('B は「お二人の」と見直しの文。2人の答えの文は出ない', () => {
    const html = result('couple_proxy');
    expect(html).toContain('お二人のリスク許容度');
    expect(html).toContain('見直すときも、同じ選び方で受けてください');
    expect(html).not.toContain('お二人とも続けやすい水準');
  });
  it('C で2人とも答えたときだけ「お二人とも続けやすい水準」', () => {
    expect(result('couple_both', true)).toContain('お二人とも続けやすい水準に合わせています');
    expect(result('couple_both', false)).not.toContain('お二人とも続けやすい水準');
  });
});
