import { describe, it, expect, vi } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';

vi.mock('../lib/supabase', () => ({ supabase: { auth: { updateUser: vi.fn() } } }));

import NicknameModal from './NicknameModal';

describe('NicknameModal', () => {
  it('スキップは無く、名前が空の間は保存できない', () => {
    const html = renderToStaticMarkup(<NicknameModal onDone={() => {}} />);
    expect(html).not.toContain('スキップ');
    expect(html).not.toContain('今は閉じて');
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*>保存する/);
  });
});
