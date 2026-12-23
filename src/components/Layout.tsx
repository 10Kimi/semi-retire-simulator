import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import UserStatusBar from './UserStatusBar';
import Footer from './Footer';
import PasswordChangeModal from './PasswordChangeModal';
import PaidTabs from './PaidTabs';
import MobileMenuPanel from './MobileMenuPanel';
import { useAuth } from '../contexts/AuthContext';
import { useIsPremium } from '../hooks/useIsPremium';
import { brandTarget, paidToolsTarget, showPaidTabs } from '../lib/nav';

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const { user, signOut } = useAuth();
  const premium = useIsPremium();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const closeMenu = () => setIsMenuOpen(false);

  // 「有料版のツール」の行き先。読み込み中は null（決まるまでリンクにしない）
  const paidTarget = paidToolsTarget(premium);
  const tabsVisible = showPaidTabs(premium, location.pathname);

  const isActive = (path: string) =>
    path === '/data' ? location.pathname.startsWith('/data') : location.pathname === path;

  const navLinkClass = (active: boolean) =>
    `whitespace-nowrap text-xs lg:text-sm px-2 py-1 lg:px-3 lg:py-1.5 rounded-md font-medium transition-colors ${
      active ? 'bg-blue-50 text-blue-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800'
    }`;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="relative bg-white border-b border-gray-200 px-3 py-2 md:px-4 md:py-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 md:gap-4 min-w-0">
          <div className="shrink-0">
            <Link to={brandTarget(!!user)} className="block text-sm md:text-lg font-bold text-gray-800 no-underline">
              お金の仕組み化プログラム
            </Link>
            <p className="text-xs text-gray-500 hidden sm:block">Wealth Program</p>
          </div>
        </div>

        {/* デスクトップ ログイン/ステータスバー (md 以上) */}
        <div className="hidden md:flex">
          <UserStatusBar variant="light" />
        </div>

        {/* モバイル ハンバーガーボタン (md 未満) */}
        <button
          type="button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          aria-label={isMenuOpen ? 'メニューを閉じる' : 'メニューを開く'}
          aria-expanded={isMenuOpen}
          className="md:hidden p-2 text-gray-600 hover:text-gray-900"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* デスクトップ ナビ (md 以上)。1行（FI_project #236。#142 の6つ並びを置き換え） */}
        <nav aria-label="メインメニュー" className="hidden md:flex w-full gap-1 lg:gap-2">
          <Link to="/data" className={navLinkClass(isActive('/data'))}>
            長期運用に役立つ記事
          </Link>
          <Link to="/tools" className={navLinkClass(isActive('/tools'))}>
            ツールの解説
          </Link>
          <Link to="/risk" className={navLinkClass(false)}>
            リスク診断
          </Link>
          <Link to="/pf" className={navLinkClass(false)}>
            PF診断
          </Link>
          <Link to="/" className={navLinkClass(false)}>
            シミュレーション
          </Link>
          {paidTarget ? (
            <Link to={paidTarget} className={navLinkClass(false)}>
              有料版のツール
            </Link>
          ) : (
            <span aria-disabled="true" className={navLinkClass(false)}>
              有料版のツール
            </span>
          )}
        </nav>

        {/* モバイル ドロップダウンメニュー */}
        {isMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-white border-b border-gray-200 shadow-md z-50 max-h-[80vh] overflow-y-auto">
            <MobileMenuPanel
              user={user}
              paidTarget={paidTarget}
              onClose={closeMenu}
              onPasswordChange={() => setShowPasswordModal(true)}
              onSignOut={() => {
                signOut();
              }}
            />
          </div>
        )}
      </header>
      {tabsVisible && <PaidTabs pathname={location.pathname} />}
      {showPasswordModal && <PasswordChangeModal onClose={() => setShowPasswordModal(false)} />}
      <div className="flex-1">{children}</div>
      <Footer />
    </div>
  );
}
