import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { trackPageView } from '../lib/metaPixel'

// ルートが変わるたびに PageView。ログイン中・読み込み中は何もしない
export default function MetaPixel() {
  const { pathname } = useLocation()
  const { user, loading } = useAuth()
  useEffect(() => {
    if (loading || user) return
    trackPageView(pathname)
  }, [pathname, user, loading])
  return null
}
