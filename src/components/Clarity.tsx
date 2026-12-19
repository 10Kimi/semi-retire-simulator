import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { loadClarity, shouldReloadToStopClarity } from '../lib/clarity'

// /free・/program だけで Clarity を読み込む。ログイン中・読み込み中は入れない。
// 読み込んだあと対象外のページへ移ったら、読み直して確実に止める
export default function Clarity() {
  const { pathname } = useLocation()
  const { user, loading } = useAuth()
  useEffect(() => {
    if (shouldReloadToStopClarity(pathname)) {
      window.location.reload()
      return
    }
    if (loading || user) return
    loadClarity(pathname)
  }, [pathname, user, loading])
  return null
}
