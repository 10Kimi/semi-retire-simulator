-- 診断の答えを匿名で集める表（FI_project #243、D-128、goal #199）。足すだけ。適用はオーナーが Mac で行う（D-032・D-091）
-- 番号はブランチの間は付けない（D-077）。適用の直前に「その時点の最大の番号＋1」を付ける
-- site_events（人の動き）とは別の表。入れるのは 日付（日だけ）・20問の答えの番号・結果の段階 だけ。
-- sid・ユーザー ID・メール・呼び名・参照元・utm・IP・User-Agent・時刻は持たない。
-- site_events や登録と突き合わせられる列（連番・作成時刻）も作らない。id は無作為の uuid

create table if not exists public.risk_answers_anon (
  id uuid primary key default gen_random_uuid(),
  -- 日だけ（日本時間）。時刻は持たない
  day date not null default ((now() at time zone 'Asia/Tokyo')::date),
  -- 20問の答え（選択肢の番号。0から数える。質問の並びは src/logic/riskDetailQuestions.ts と同じ。
  -- 2人で答える人（#249 の C）も、採用した20問分だけを入れる。配偶者の答え・選んだ受け方は入れない。C8 は9択なので最大8）
  answers smallint[] not null check (
    array_length(answers, 1) = 20
    and array_position(answers, null) is null
    and 0 <= all (answers)
    and 8 >= all (answers)
  ),
  -- 結果の段階（final_level 1〜7）
  level smallint not null check (level between 1 and 7)
);

create index if not exists risk_answers_anon_day_idx on public.risk_answers_anon (day);

-- RLS を有効にし、ポリシーは作らない（公開しない）。ブラウザ（anon・authenticated）からは読めない・書けない。
-- 書くのは api/risk-answers.ts の service key、読むのは集計のスクリプトの service key だけ。
-- 生の行は集計のスクリプト以外で見ない（20問の並びは少人数のうちは個人が推測できうるため）
alter table public.risk_answers_anon enable row level security;
revoke all on public.risk_answers_anon from anon, authenticated;
