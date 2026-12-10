import { describe, it, expect, vi } from 'vitest';
import type { ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

// ヘッダー・フッターのリンクを数えないように、本文だけを描画する
vi.mock('../../components/Layout', () => ({ default: ({ children }: { children: ReactNode }) => <>{children}</> }));

import RiskToleranceLPPage from './RiskToleranceLPPage';
import RetirementSimulationLPPage from './RetirementSimulationLPPage';
import Age50sLPPage from './Age50sLPPage';
import RetirementLPPage from './RetirementLPPage';
import { FreeSignupPopup } from '../../components/lp/FreeSignup';

const render = (node: ReactNode) => renderToStaticMarkup(<MemoryRouter>{node}</MemoryRouter>);
const count = (html: string, s: string) => html.split(s).length - 1;

// 途中の「測ろう」のボタンは /risk、読み終わりは /free（FI_project #193）
// risk の数には、/free のボタンの下の「先に診断だけ受ける」の1つを含む
describe('解説ページのボタンの行き先', () => {
  it.each([
    ['/tools/risk', <RiskToleranceLPPage />, 3],
    ['/tools/retirement-simulation', <RetirementSimulationLPPage />, 1],
    ['/tools/age50s', <Age50sLPPage />, 1],
    ['/tools/retirement', <RetirementLPPage />, 3],
  ])('%s：/free は1つ、最後のボタンより後に診断の大きいボタンは無い', (_path, page, risk) => {
    const html = render(page);
    expect(count(html, 'href="/free"')).toBe(1);
    expect(count(html, 'href="/risk"')).toBe(risk);
    expect(count(html, '先に診断だけ受ける')).toBe(1);
    expect(count(html.slice(html.indexOf('href="/free"')), 'href="/risk"')).toBe(1);
  });

  it('ポップアップは /free に進む', () => {
    const html = render(<FreeSignupPopup onDismiss={() => {}} />);
    expect(html).toContain('href="/free"');
    expect(html).not.toContain('href="/risk"');
  });
});
