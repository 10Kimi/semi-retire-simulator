import { Link } from 'react-router-dom';
import type { User } from '@supabase/supabase-js';

/** スマホのメニューの1行（題＋補足）。FI_project #236 の見本の形 */
function MenuItem({
  to,
  title,
  note,
  sub,
  onClick,
  strong,
}: {
  to: string;
  title: string;
  note?: string;
  sub: string;
  onClick: () => void;
  strong?: boolean;
}) {
  return (
    <Link to={to} onClick={onClick} className="block py-2 text-gray-900 no-underline">
      <b className={`flex items-baseline justify-between gap-2 ${strong ? 'text-lg text-blue-700' : 'text-base'}`}>
        <span>{title}</span>
        {note && <small className="shrink-0 text-xs font-normal text-gray-500">{note}</small>}
      </b>
      <span className="block text-[13.5px] text-gray-500">{sub}</span>
    </Link>
  );
}

const groupLabel = 'px-1 pt-3 text-[13px] font-bold text-gray-500';

/**
 * スマホのメニューの中身（FI_project #236）。
 * 記事／プログラム（ツールの解説・無料版3つ）／線／有料版1行・ログイン。
 * paidTarget は paidToolsTarget の結果。null（読み込み中）の間は行き先を決めずリンクにしない。
 */
export default function MobileMenuPanel({
  user,
  paidTarget,
  onClose,
  onPasswordChange,
  onSignOut,
}: {
  user: User | null;
  paidTarget: string | null;
  onClose: () => void;
  onPasswordChange: () => void;
  onSignOut: () => void;
}) {
  return (
    <nav aria-label="メニュー" className="flex flex-col px-5 py-2">
      <div className="border-b border-gray-200 pb-2">
        <MenuItem to="/data" onClick={onClose} strong title="長期運用に役立つ記事" sub="お金の不安を、質問から探す" />
      </div>

      <div className="pb-1">
        <p className="mt-3 border-l-[5px] border-blue-600 pl-2.5 text-[17px] font-extrabold leading-normal">
          お金の仕組み化プログラム
        </p>
        <div className="pl-3.5">
          <MenuItem to="/tools" onClick={onClose} title="ツールの解説" sub="無料と有料のちがいも、ここで" />
          <p className={groupLabel}>無料版</p>
          <MenuItem to="/risk" onClick={onClose} title="リスク診断" note="5分・登録なし" sub="あなたに合う揺れを、3段階で" />
          <MenuItem to="/pf" onClick={onClose} title="PF診断" sub="今の持ち方が、揺れに合っているか" />
          <MenuItem to="/" onClick={onClose} title="シミュレーション" note="ログインが必要" sub="お金が何年もつか" />
        </div>
      </div>

      <div className="mt-2 border-t border-gray-200 pl-3.5">
        <p className={groupLabel}>有料版</p>
        {paidTarget ? (
          <MenuItem
            to={paidTarget}
            onClick={onClose}
            title="有料版のツールを開く"
            note="購入した方"
            sub="7段階の診断から、リバランスまで"
          />
        ) : (
          <div aria-disabled="true" className="py-2 text-gray-400">
            <b className="block text-base">有料版のツールを開く</b>
            <span className="block text-[13.5px]">7段階の診断から、リバランスまで</span>
          </div>
        )}
      </div>

      <div className="border-t border-gray-200 mt-2 pt-3 pb-4">
        {!user ? (
          <Link
            to="/"
            onClick={onClose}
            className="block text-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-colors"
          >
            ログイン
          </Link>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-gray-500 truncate">{user.user_metadata?.full_name || user.email}</p>
            <button
              type="button"
              onClick={() => {
                onPasswordChange();
                onClose();
              }}
              className="w-full border border-gray-300 text-gray-700 hover:bg-gray-100 font-bold py-3 rounded-lg transition-colors"
            >
              パスワード変更
            </button>
            <button
              type="button"
              onClick={() => {
                onSignOut();
                onClose();
              }}
              className="w-full bg-gray-600 hover:bg-gray-700 text-white font-bold py-3 rounded-lg transition-colors"
            >
              ログアウト
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
