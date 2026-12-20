// 金額をこの端末に残すかの選択と、この端末の金額を消すボタン（/ma・/rb、FI_project #196）。
// サーバーには何も送らない。切り替え・消したあとは画面の状態を取り直すため再読み込みする。
import { useState } from 'react';
import { clearAmounts, isNoKeep, setNoKeep, type AmountKind } from '../lib/storage/keepSetting';

interface Props {
  kind: AmountKind;
  userId: string;
  /** その人の金額の保存の名前（全部の版） */
  keys: string[];
  /** 「残さない」を選べるか（/ma はパスフレーズを設定している人だけ） */
  canChoose: boolean;
  /** 「消す」だけで一緒に消すキー（シミュレーター・/pf の入力、#198。「残さない」の切り替えには含めない） */
  extraClearKeys?: string[];
  /** 選べないときの案内 */
  unavailableNote?: string;
  /** 消すときに添える文 */
  clearNote?: string;
}

function stores(): { local: Storage; session: Storage } | null {
  try {
    return { local: window.localStorage, session: window.sessionStorage };
  } catch {
    return null;
  }
}

export default function KeepAmountsControl({ kind, userId, keys, extraClearKeys, canChoose, unavailableNote, clearNote }: Props) {
  const s = stores();
  const [noKeep, setNoKeepState] = useState(() => isNoKeep(s?.local ?? null, kind, userId));
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  if (!s) return null;

  const toggle = (on: boolean) => {
    if (setNoKeep(s.local, s.session, kind, userId, on, keys)) {
      setNoKeepState(on);
      window.location.reload();
    } else {
      setMessage('切り替えられませんでした（このブラウザに保存できません）。金額はそのままです');
    }
  };
  const clear = () => {
    if (clearAmounts(s.local, s.session, [...keys, ...(extraClearKeys ?? [])])) window.location.reload();
    else {
      setConfirming(false);
      setMessage('消しきれませんでした。ブラウザのサイトのデータを消してください');
    }
  };

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-2xl p-4 mb-4 text-sm text-gray-700">
      {canChoose ? (
        <label className="flex items-start gap-2">
          <input type="checkbox" className="mt-1" checked={noKeep} onChange={(e) => toggle(e.target.checked)} />
          <span>この端末に金額を残さない（タブを閉じると消えます）</span>
        </label>
      ) : (
        unavailableNote && <p className="text-gray-600">{unavailableNote}</p>
      )}
      <div className="mt-2">
        {!confirming ? (
          <button type="button" className="text-xs text-gray-600 underline" onClick={() => setConfirming(true)}>
            この端末の金額を消す
          </button>
        ) : (
          <div className="bg-white border border-gray-200 rounded-lg p-3">
            <p>この端末に残っている金額（シミュレーションと PF診断の入力も含む）を消します。サーバーには何も送りません。{clearNote}</p>
            <div className="flex gap-2 mt-2">
              <button type="button" className="px-3 py-1 rounded bg-red-700 text-white" onClick={clear}>
                消す
              </button>
              <button type="button" className="px-3 py-1 rounded bg-gray-100 text-gray-900" onClick={() => setConfirming(false)}>
                やめる
              </button>
            </div>
          </div>
        )}
      </div>
      {message && <p className="text-red-600 mt-2">{message}</p>}
    </div>
  );
}
