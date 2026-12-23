import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { PAID_TABS } from '../lib/nav'

/**
 * 有料版の画面の上に出す5つのタブ（FI_project #236）。中身はただのリンク（nav＋aria-current）。
 * 横にはみ出さないよう、動かせるのはこの nav の中だけ。今のタブが見える位置に来る。
 */
export default function PaidTabs({ pathname }: { pathname: string }) {
  const currentRef = useRef<HTMLAnchorElement | null>(null)

  useEffect(() => {
    currentRef.current?.scrollIntoView?.({ inline: 'center', block: 'nearest' })
  }, [pathname])

  return (
    <nav
      aria-label="有料版のツール"
      className="w-full min-w-0 max-w-full overflow-x-auto overscroll-x-contain bg-white border-b border-gray-200 px-2"
    >
      <ul className="flex w-max min-w-full list-none m-0 p-0">
        {PAID_TABS.map((t) => {
          const current = t.to === pathname
          return (
            <li key={t.to} className="shrink-0">
              <Link
                to={t.to}
                ref={current ? currentRef : undefined}
                aria-current={current ? 'page' : undefined}
                className={`block whitespace-nowrap px-3 py-3 text-[15px] border-b-[3px] ${
                  current
                    ? 'border-blue-600 font-bold text-blue-700'
                    : 'border-transparent text-gray-600 hover:text-gray-800'
                }`}
              >
                {t.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
