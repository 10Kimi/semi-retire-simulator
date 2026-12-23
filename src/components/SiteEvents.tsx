import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { normalizePage } from '../../api/_lib/eventSpec'
import { readMarks, resetPageOnce, scrollPercent, trackEvent } from '../lib/siteEvents'

// ページを開いたことと、記事（/data/ の記事）を25・50・75・100% まで読んだことを記録する（FI_project #242）。
// 送るかどうかの判断（開発・Preview・webdriver・?notrack）は trackEvent の中
export default function SiteEvents() {
  const { pathname } = useLocation()
  useEffect(() => {
    const page = normalizePage(pathname)
    if (!page) return
    resetPageOnce(page)
    trackEvent('page_view')

    if (!page.startsWith('/data/')) return
    const onScroll = () => {
      const el = document.documentElement
      const pct = scrollPercent(window.scrollY, window.innerHeight, el.scrollHeight)
      for (const name of readMarks(pct)) trackEvent(name)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])
  return null
}
