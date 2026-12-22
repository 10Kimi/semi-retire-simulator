import { useEffect, useRef, useState } from 'react'

/**
 * データのページの図の動きの共通部品（FI_project #229）。
 * - 動かすのは「画面に見えたとき」だけ（画面の外では動かさない）
 * - prefers-reduced-motion なら動かさず、動き終わった形にする
 * - prerender（navigator.webdriver）でも動かさない。HTML には動き終わった形が入る
 */

export function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

export function shouldAnimate(): boolean {
  return typeof window !== 'undefined' && !prefersReducedMotion() && !navigator.webdriver
}

/** 要素が（threshold 以上）見えたときに1回だけ onVisible を呼ぶ。見えなくなったら onHidden */
export function useInView<T extends Element>(
  onVisible: () => void,
  onHidden: () => void,
  threshold: number,
): React.RefObject<T | null> {
  const ref = useRef<T>(null)
  const cb = useRef({ onVisible, onHidden })
  cb.current = { onVisible, onHidden }
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (e) => {
        if (e[0].isIntersecting) cb.current.onVisible()
        else cb.current.onHidden()
      },
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return ref
}

/** 配列 target へなめらかに近づく値（ms かけて）。動かさない設定のときは即座に target */
export function useTween(target: number[], ms: number): number[] {
  const [cur, setCur] = useState(target)
  const curRef = useRef(target)
  useEffect(() => {
    if (curRef.current === target) return
    const from = curRef.current
    if (!shouldAnimate() || from.length !== target.length) {
      curRef.current = target
      setCur(target)
      return
    }
    let raf = 0
    let t0: number | undefined
    const step = (t: number) => {
      t0 ??= t
      const k = Math.min(1, (t - t0) / ms)
      const next = k >= 1 ? target : target.map((v, i) => from[i] + (v - from[i]) * k)
      curRef.current = next
      setCur(next)
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, ms])
  return cur
}
