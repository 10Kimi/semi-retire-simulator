import { useState } from 'react';
import { supabase } from '../lib/supabase';

interface Props {
  onDone: () => void;
}

export default function NicknameModal({ onDone }: Props) {
  const [nickname, setNickname] = useState('');
  const [saving, setSaving] = useState(false);

  const [failed, setFailed] = useState(false);

  const handleSave = async () => {
    if (!nickname.trim() || saving) return;
    setSaving(true);
    setFailed(false);
    const ok = await supabase.auth
      .updateUser({ data: { full_name: nickname.trim() } })
      .then(({ error }) => !error)
      .catch(() => false);
    setSaving(false);
    if (ok) onDone();
    else setFailed(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="w-full max-w-sm bg-white rounded-xl shadow-lg border border-gray-200 p-6">
        <h2 className="text-lg font-bold text-gray-800 mb-2">
          どのようにお呼びすればいいですか？
        </h2>
        <p className="text-xs text-gray-500 mb-4">本名でなくても、呼び名で大丈夫です。</p>

        <input
          type="text"
          value={nickname}
          onChange={e => setNickname(e.target.value)}
          placeholder="例: きみ"
          maxLength={30}
          className="w-full border border-gray-300 rounded px-3 py-2 text-sm mb-4 focus:border-blue-500 focus:outline-none"
          autoFocus
        />

        {failed && (
          <p role="alert" className="text-sm text-red-600 mb-3">
            保存できませんでした。もう一度お試しください。
          </p>
        )}
        <button
          onClick={handleSave}
          disabled={saving || !nickname.trim()}
          className="w-full py-3 md:py-2 text-sm font-semibold text-white bg-blue-600 rounded hover:bg-blue-700 disabled:opacity-50 min-h-[44px]"
        >
          {saving ? '保存中...' : '保存する'}
        </button>
        {/* スキップは無い（オーナー、2026-12-22）。保存に失敗したときだけ、結果を見られなくならないように閉じられる */}
        {failed && (
          <button
            onClick={onDone}
            className="w-full mt-2 py-2 text-xs text-gray-500 underline min-h-[44px]"
          >
            今は閉じて結果を見る
          </button>
        )}
      </div>
    </div>
  );
}
