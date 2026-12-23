import { describe, it, expect } from 'vitest';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { FreeSignupDialog } from './FreeSignupModal';

function render(props: Partial<React.ComponentProps<typeof FreeSignupDialog>> = {}): string {
  return renderToStaticMarkup(
    <MemoryRouter>
      <FreeSignupDialog onClose={() => {}} {...props} />
    </MemoryRouter>,
  );
}

describe('FreeSignupDialog', () => {
  it('/free の見た目・文は今のまま（既定）', () => {
    const html = render();
    expect(html).toContain('診断2つと解説動画6本を無料で受け取る');
    expect(html).toContain('メールアドレスを登録する →');
    expect(html).not.toContain('いつでも配信停止できます');
    expect(html).not.toContain('プライバシーポリシー');
    expect(html).toContain('name="fields[email]"');
  });

  it('/risk のポップアップの文（見出し・説明・ボタン・小さい文字とプライバシーポリシーのリンク）', () => {
    const html = render({
      heading: (
        <>
          あなたは「バランス」。
          <br />
          では、今の持ち方は、それに合っていますか？
        </>
      ),
      description: '長く続けるために、先に決めておく6つのことを、動画6本で無料でお届けします。1日1本ずつ、メールで届きます。',
      buttonLabel: 'メールで受け取る →',
      showPrivacyNote: true,
      source: 'risk_popup',
    });
    expect(html).toContain('あなたは「バランス」。');
    expect(html).toContain('では、今の持ち方は、それに合っていますか？');
    expect(html).toContain('1日1本ずつ、メールで届きます。');
    expect(html).toContain('メールで受け取る →');
    expect(html).toContain('いつでも配信停止できます。');
    expect(html).toContain('href="/privacy"');
    expect(html).not.toContain('診断2つと解説動画3本');
  });

  it('呼び名とメールアドレスはどちらも必須', () => {
    const html = render();
    expect(html).toContain('本名でなくても大丈夫です');
    for (const n of ['name', 'email']) {
      const tag = html.match(new RegExp(`<input[^>]*name="fields\\[${n}\\]"[^>]*>`))?.[0] ?? '';
      expect(tag).toContain('required=""');
    }
  });

  it('段階・回答・金額は登録の送信欄に入らない（隠し欄は出どころの5つだけ）', () => {
    const html = render({ source: 'risk_popup' });
    const names = [...html.matchAll(/name="(fields\[[^"]+\])"/g)].map((m) => m[1]);
    expect(names).not.toContain('fields[level]');
    expect(names.filter((n) => n !== 'fields[email]' && n !== 'fields[name]').length).toBe(5);
  });
});
