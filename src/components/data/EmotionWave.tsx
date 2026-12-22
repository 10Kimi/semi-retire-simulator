import { useCallback, useEffect, useRef, useState } from 'react'
import { shouldAnimate, useInView } from './useMotion'

/**
 * 感情の波（FI_project #229）。ほかのデータのページでも使えるよう、ページに依存しない。
 * - 約13秒で1回。丸が進み、その場所の気持ちの言葉が下に出る。「もう一度見る」で最初から
 * - 動き終わったら、山と谷の言葉が残る
 * - prefers-reduced-motion・prerender は最初から動き終わった形。画面の外では動かさない
 */

const W = 360
const H = 300
const DURATION = 13000

/** 波の高さ（0〜1）。0 が上、1 が下 */
const wave = (u: number) => 0.5 - 0.34 * Math.sin(u * Math.PI * 3.1 - 0.35) * (1 + 0.12 * u) - 0.06 * u
const px = (a: number) => 14 + (W - 28) * a
const py = (a: number) => 52 + (H - 96) * wave(a)

/** 進んだ位置ごとの、気持ちの言葉。fear は赤で出す */
export const EMOTIONS: { at: number; text: string; fear: boolean }[] = [
  { at: 0.02, text: 'そろそろ、始めようかな', fear: false },
  { at: 0.13, text: 'もっと買いたい！', fear: false },
  { at: 0.29, text: '大丈夫、すぐ戻るはず', fear: false },
  { at: 0.4, text: '今回は、違うかも……', fear: true },
  { at: 0.52, text: 'もう売りたい', fear: true },
  { at: 0.66, text: 'また下がるかも', fear: true },
  { at: 0.8, text: 'やっぱり、買いたい！', fear: false },
  { at: 0.93, text: 'え、また下がるの？', fear: false },
]

export const EMOTION_SUMMARY = '高い所で買いたくなり、安い所で売りたくなる'

export function emotionAt(u: number) {
  return [...EMOTIONS].reverse().find((e) => e.at <= u + 0.001) ?? EMOTIONS[0]
}

function Label({ a, text, color, below }: { a: number; text: string; color: string; below: boolean }) {
  const cx = px(a)
  return (
    <text
      x={Math.max(6, Math.min(W - 6, cx))}
      y={py(a) + (below ? 34 : -20)}
      textAnchor={cx < 70 ? 'start' : cx > W - 70 ? 'end' : 'middle'}
      fontSize="16"
      fontWeight="800"
      fill={color}
      stroke="#fff"
      strokeWidth="5"
      paintOrder="stroke"
    >
      {text}
    </text>
  )
}

export default function EmotionWave() {
  const [u, setU] = useState(1)
  const raf = useRef(0)
  const played = useRef(false)

  const play = useCallback(() => {
    cancelAnimationFrame(raf.current)
    if (!shouldAnimate()) {
      setU(1)
      return
    }
    let t0: number | undefined
    const step = (t: number) => {
      t0 ??= t
      const k = Math.min(1, (t - t0) / DURATION)
      setU(k)
      if (k < 1) raf.current = requestAnimationFrame(step)
    }
    setU(0)
    raf.current = requestAnimationFrame(step)
  }, [])

  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  const ref = useInView<HTMLElement>(
    () => {
      if (played.current) return
      played.current = true
      play()
    },
    () => {},
    0.7,
  )

  const done = u >= 1
  const cur = emotionAt(u)
  let drawn = ''
  let full = ''
  for (let i = 0; i <= 120; i++) {
    const a = i / 120
    const c = `${i ? 'L' : 'M'}${px(a).toFixed(1)} ${py(a).toFixed(1)}`
    full += c
    if (a <= u) drawn += c
  }
  const color = cur.fear ? '#c81e1e' : '#0b4bd6'

  return (
    <figure className="my-6 not-prose" ref={ref} aria-label="相場の上下と、気持ちの動き">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="相場の山で「もっと買いたい」、下り坂で「すぐ戻るはず」「今回は違うかも」、谷で「もう売りたい」、上り坂で「また下がるかも」と気持ちが動く図"
        className="block w-full h-auto max-w-full"
      >
        <path d={full} fill="none" stroke="#e2e8f0" strokeWidth="4" />
        <path d={drawn} fill="none" stroke="#155dfc" strokeWidth="4" strokeLinejoin="round" />
        {(done || u > 0.24) && <Label a={0.202} text="もっと買いたい！" color="#0b4bd6" below={false} />}
        {(done || u > 0.6) && <Label a={0.52} text="もう売りたい" color="#c81e1e" below />}
        {done && <Label a={0.846} text="もっと買いたい！" color="#0b4bd6" below={false} />}
        {!done ? (
          <>
            <circle cx={px(u)} cy={py(u)} r="10" fill={color} stroke="#fff" strokeWidth="3" />
            <text x={W / 2} y={H - 8} textAnchor="middle" fontSize="20" fontWeight="800" fill={color}>
              「{cur.text}」
            </text>
          </>
        ) : (
          <text x={W / 2} y={H - 8} textAnchor="middle" fontSize="16" fontWeight="700" fill="#0f172a">
            {EMOTION_SUMMARY}
          </text>
        )}
      </svg>
      <figcaption className="flex justify-between items-center gap-3 mt-1">
        <span className="text-sm text-slate-600">気持ちの動きを説明するための図です。</span>
        <button
          type="button"
          onClick={play}
          className="flex-none min-h-[44px] px-[18px] rounded-full border border-slate-400 bg-white text-[15px] font-bold text-slate-900 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-slate-900"
        >
          もう一度見る
        </button>
      </figcaption>
      <p className="sr-only">
        気持ちの動き：{EMOTIONS.map((e) => e.text).join(' → ')}。{EMOTION_SUMMARY}。
      </p>
    </figure>
  )
}
