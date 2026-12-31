-- 自前の道のり計測（FI_project #242、goal #199）。足すだけ。適用はオーナーが Mac で行う（D-032・D-091）
-- 番号はブランチの間は付けない（D-077）。適用の直前に「その時点の最大の番号＋1」を付ける
-- 記録するのは人数と動きだけ。答えの中身・診断の段階・点数・金額・メール・名前・ログインの ID・IP・User-Agent は持たない

create table if not exists public.site_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  -- タブごとの乱数（sessionStorage）。日をまたいで人を追わない
  sid text not null check (sid ~ '^[A-Za-z0-9_-]{8,40}$'),
  name text not null check (name in (
    'page_view',
    'read_25', 'read_50', 'read_75', 'read_100',
    'article_to_risk', 'article_next_read',
    'risk_answer', 'risk_result', 'risk_result_bottom',
    'pf_start', 'pf_result',
    'signup_popup_shown', 'signup_cta_click', 'signup_form_open', 'signup_dismissed',
    'signup_name_typed', 'signup_email_typed', 'signup_submitted',
    'program_apply_click', 'apply_checkout_click'
  )),
  page text not null check (char_length(page) between 1 and 80 and page ~ '^/[a-z0-9/-]*$'),
  -- 診断の N 問目（risk_answer のときだけ 1〜31。2人で答える人は31問）。答えの中身は入れない
  step smallint check (step between 1 and 31),
  -- 参照元のホスト名だけ（URL・パスは入れない）
  ref_host text check (char_length(ref_host) <= 100),
  utm_source text check (char_length(utm_source) <= 100),
  utm_medium text check (char_length(utm_medium) <= 100),
  utm_content text check (char_length(utm_content) <= 100),
  check (step is null or name = 'risk_answer')
);

create index if not exists site_events_created_at_idx on public.site_events (created_at);
create index if not exists site_events_name_page_idx on public.site_events (name, page, created_at);

-- RLS を有効にし、ポリシーは作らない。ブラウザ（anon・authenticated）からは読めない・書けない。
-- 書くのは api/event.ts の service key、読むのは集計スクリプトの service key だけ
alter table public.site_events enable row level security;
revoke all on public.site_events from anon, authenticated;
