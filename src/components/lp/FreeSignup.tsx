import { Link } from 'react-router-dom';

/**
 * 解説ページ（/tools/*）から登録用 LP（/free）へ進む部品（FI_project #193）。
 * 「まず測ろう」と話している途中のボタンは /risk のまま、読み終わりのボタンとポップアップをこれにする。
 */

/** 読み終わりのボタン。すぐ診断したい人のために、下に /risk への小さいリンクを置く */
export function FreeSignupCTA() {
  return (
    <div className="text-center">
      <Link
        to="/free"
        className="inline-block bg-blue-600 hover:bg-blue-700 text-white text-lg font-bold px-6 md:px-10 py-5 rounded-lg transition-colors [word-break:auto-phrase]"
      >
        診断2つと解説動画3本を無料で受け取る →
      </Link>
      <p className="mt-4">
        <Link to="/risk" className="text-sm text-gray-500 hover:text-gray-700 underline">
          先に診断だけ受ける
        </Link>
      </p>
    </div>
  );
}

/** 右下のポップアップ。出す・閉じるの判定は各ページが持つ */
export function FreeSignupPopup({ eyebrow, onDismiss }: { eyebrow?: string; onDismiss: () => void }) {
  return (
    <div className="fixed bottom-6 right-6 z-50 bg-white shadow-2xl rounded-xl p-6 max-w-sm border border-gray-100">
      <button
        onClick={onDismiss}
        aria-label="閉じる"
        className="absolute top-3 right-4 text-gray-400 hover:text-gray-600 text-lg"
      >
        ✕
      </button>
      {eyebrow && <p className="text-sm text-gray-500 mb-1">{eyebrow}</p>}
      <p className="font-bold text-gray-900 mb-4 pr-6">
        診断2つと解説動画3本を、
        <br />
        無料でお届けしています
      </p>
      <Link
        to="/free"
        onClick={onDismiss}
        className="block text-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-lg transition-colors"
      >
        無料で受け取る →
      </Link>
    </div>
  );
}
