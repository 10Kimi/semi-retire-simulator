import { useCallback, useEffect, useRef, useState } from 'react'
import { shouldAnimate, useInView } from './useMotion'

/**
 * 図の動き（0〜1）を、見えたとき1回だけ動かし、replay で繰り返す（FI_project #230）。
 * 最初の値は 1（動き終わった形）。prefers-reduced-motion・prerender はそのまま。
 * 動かせる環境では、マウント後に 0 へ戻し、画面に threshold 以上見えたときに始める（画面の外では動かさない）。
 */
export function useMovie<T extends Element>(ms: number, threshold = 0.8) {
  const [p, setP] = useState(1)
  const raf = useRef(0)
  const seen = useRef(false)

  const play = useCallback(() => {
    cancelAnimationFrame(raf.current)
    if (!shouldAnimate()) {
      setP(1)
      return
    }
    let t0: number | undefined
    const step = (t: number) => {
      t0 ??= t
      const k = Math.min(1, (t - t0) / ms)
      setP(k)
      if (k < 1) raf.current = requestAnimationFrame(step)
    }
    setP(0)
    raf.current = requestAnimationFrame(step)
  }, [ms])

  useEffect(() => {
    if (shouldAnimate() && !seen.current) setP(0)
    return () => cancelAnimationFrame(raf.current)
  }, [])

  const ref = useInView<T>(
    () => {
      if (seen.current) return
      seen.current = true
      play()
    },
    () => {},
    threshold,
  )
  return { p, play, ref }
}
