import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

vi.mock('../components/Layout', () => ({ default: ({ children }: { children: React.ReactNode }) => <>{children}</> }));

import PreorderPage, { ProgramPage } from './PreorderPage';
import { SALES_START, isOnSale } from '../lib/salesPhase';

function render(path: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/preorder" element={<PreorderPage />} />
        <Route path="/program" element={<ProgramPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(() => {
  vi.useRealTimers();
});

describe('販売の切り替え（FI_project #184、D-112）', () => {
  it('2027-01-01 0:00（日本時間）から販売中になる', () => {
    expect(isOnSale(SALES_START - 1)).toBe(false);
    expect(isOnSale(SALES_START)).toBe(true);
    expect(new Date(SALES_START).toISOString()).toBe('2026-12-31T15:00:00.000Z');
  });
});

describe('/program（販売ページ、§13-54）', () => {
  it('販売開始の前は、お知らせ登録のボタンで /apply へのリンクは無い', () => {
    vi.useFakeTimers();
    vi.setSystemTime(SALES_START - 60_000);
    const html = render('/program');
    expect(html).toContain('販売開始のお知らせを受け取る');
    expect(html).not.toContain('href="/apply"');
  });

  it('販売を始めたら、申し込むボタンが /apply につながる', () => {
    vi.useFakeTimers();
    vi.setSystemTime(SALES_START);
    const html = render('/program');
    expect(html).toContain('申し込む');
    expect(html).toContain('href="/apply"');
    expect(html).toContain('49,800円');
    expect(html).not.toContain('販売開始のお知らせを受け取る');
  });

  it('紹介の割引（44,800円）は書かない', () => {
    vi.useFakeTimers();
    vi.setSystemTime(SALES_START);
    const html = render('/program');
    expect(html).not.toContain('44,800');
    expect(html).not.toContain('紹介コード');
  });
});

describe('/preorder', () => {
  it('販売開始の前は、今までどおりお知らせ登録のページ', () => {
    vi.useFakeTimers();
    vi.setSystemTime(SALES_START - 60_000);
    expect(render('/preorder')).toContain('販売開始のお知らせを受け取る');
  });

  it('販売を始めたら /program に転送する（お知らせ登録の中身は出さない）', () => {
    vi.useFakeTimers();
    vi.setSystemTime(SALES_START);
    // <Navigate> は描画のあとに移るので、静的な描画では何も出ない
    expect(render('/preorder')).toBe('');
  });
});
