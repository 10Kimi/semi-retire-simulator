import { useCallback, useEffect, useId, useRef } from 'react'
import { WRITE_LINE_D } from '../../pages/data/boukakuWriteLine'
import { shouldAnimate, useInView } from './useMotion'

/**
 * 矢印が書き込みながら見せるグラフ（3本目、FI_project #232）。
 * 1995〜2026年の円建て S&P500。ドットコム（−36%・6.6年）とリーマン（−58%・5.9年）の「戻るまで」を、
 * 黄色の矢印で書き込む。約15秒、見えたら1回だけ動き、「もう一度見る」で動き直す。
 * - prefers-reduced-motion・prerender は、書き終わった形のまま動かさない（最初の描画が書き終わった形）
 * - 動かすのは画面に見えたときだけ。線・矢印は stroke-dashoffset、矢じりと指のカーソルは位置を毎コマ更新する
 * - id は useId で作り、同じページのほかの図とぶつけない
 */

const END = 15 // 秒
/** 矢印5本の出る時間 [始まり, 終わり]（秒） */
const SPANS: [number, number][] = [
  [3.6, 4.3],
  [5.0, 6.6],
  [7.8, 8.5],
  [9.2, 10.8],
  [12.2, 13.4],
]

/** 矢印の線（0・2：まっすぐな帯、1・3・4：戻るまでの弧） */
const ARROWS = [
  { d: 'M14,192Q73.0,195 132,191', w: 4, dash: false },
  { d: 'M57.0,308.6C61.0,246.60000000000002 113.8,246.0 119.8,303.0', w: 3, dash: true },
  { d: 'M112,98Q166.0,101 220,97', w: 4, dash: false },
  { d: 'M132.6,293.1C136.6,215.10000000000002 183.1,214.2 189.1,287.2', w: 3, dash: true },
  { d: 'M318.0,146.5C326.0,126.5 346.0,142.5 345.0,194.5', w: 3, dash: true },
] as const

/** 矢じりがある矢印（番号）と、書き終わったときの位置と向き（度） */
const HEADS: Record<number, { x: number; y: number; deg: number }> = {
  1: { x: 119.8, y: 303.0, deg: 84 },
  3: { x: 189.1, y: 287.2, deg: 85.3 },
  4: { x: 345.0, y: 194.5, deg: 91.1 },
}

const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x))

export default function WriteGraph() {
  const uid = useId().replace(/:/g, '')
  const svgRef = useRef<SVGSVGElement>(null)
  const raf = useRef(0)
  const seen = useRef(false)

  /** 時刻 t（0〜END 秒）の形に、図の中身を直接そろえる */
  const draw = useCallback((t: number) => {
    const root = svgRef.current
    if (!root) return
    const q = <T extends Element>(k: string) => root.querySelector<T>(`[data-k="${k}"]`)
    const op = (k: string, o: number) => q(k)?.setAttribute('opacity', String(o))
    const ln = q<SVGPathElement>('ln')
    const dot = q<SVGCircleElement>('dot')
    if (!ln || !dot) return
    const LL = ln.getTotalLength()
    const k = ease(t / 3)
    ln.style.strokeDasharray = String(LL)
    ln.style.strokeDashoffset = String(LL * (1 - k))
    const d = ln.getPointAtLength(LL * k)
    dot.setAttribute('cx', String(d.x))
    dot.setAttribute('cy', String(d.y))
    op('g0', ease((t - 3) / 0.4))
    op('g1', ease((t - 7.2) / 0.4))
    op('b0', ease((t - 6.5) / 0.4))
    op('b1', ease((t - 10.7) / 0.4))
    op('qq', ease((t - 13.4) / 0.3))
    const msg = q<HTMLElement>('msg')
    if (msg) msg.style.opacity = t > 13.8 ? '1' : '0'

    const paths = [0, 1, 2, 3, 4].map((i) => q<SVGPathElement>(`p${i}`))
    const lens = paths.map((p) => p?.getTotalLength() ?? 0)
    const at = (i: number, f: number) => paths[i]!.getPointAtLength(lens[i] * f)
    SPANS.forEach(([a, b], i) => {
      const p = paths[i]
      if (!p) return
      const e = ease((t - a) / (b - a))
      p.style.strokeDasharray = `${lens[i]} ${lens[i] + 20}`
      p.style.strokeDashoffset = String(lens[i] * (1 - e))
      p.style.visibility = e > 0 ? 'visible' : 'hidden'
      if (i % 2 || i === 4) {
        const pt = at(i, e)
        const pv = at(i, Math.max(0, e - 0.04))
        const deg = (Math.atan2(pt.y - pv.y, pt.x - pv.x) * 180) / Math.PI
        q(`h${i}`)?.setAttribute('transform', `translate(${pt.x},${pt.y}) rotate(${deg})`)
        op(`h${i}`, e > 0.05 ? 1 : 0)
      }
    })

    // 指のカーソル：矢印の始まりへ移り、矢印の先を追いかける
    let c = { x: 300, y: 330 }
    let prev = c
    let ta = 3
    for (let i = 0; i < 5; i++) {
      const [a, b] = SPANS[i]
      const s = at(i, 0)
      const f = at(i, 1)
      if (t < a) {
        const m = ease((t - ta) / (a - ta))
        c = { x: prev.x + (s.x - prev.x) * m, y: prev.y + (s.y - prev.y) * m }
        break
      }
      if (t <= b) {
        c = at(i, ease((t - a) / (b - a)))
        break
      }
      prev = c = { x: f.x + 3, y: f.y + 4 }
      ta = b + (i % 2 ? 0.5 : 0.1)
    }
    q('cu')?.setAttribute('transform', `translate(${c.x},${c.y})`)
    op('cu', t < 2.8 ? 0 : t > 14.2 ? Math.max(0, 1 - (t - 14.2) / 0.5) : ease((t - 2.8) / 0.3))
  }, [])

  /** 書き終わった形に戻す（インラインの指定を外し、最初の描画と同じにする） */
  const finish = useCallback(() => {
    const root = svgRef.current
    if (!root) return
    draw(END)
    const msg = root.querySelector<HTMLElement>('[data-k="msg"]')
    if (msg) msg.style.opacity = '1'
  }, [draw])

  const go = useCallback(() => {
    cancelAnimationFrame(raf.current)
    if (!shouldAnimate()) {
      finish()
      return
    }
    let t0: number | undefined
    const f = (n: number) => {
      t0 ??= n
      const t = Math.min(END, (n - t0) / 1000)
      draw(t)
      if (t < END) raf.current = requestAnimationFrame(f)
    }
    raf.current = requestAnimationFrame(f)
  }, [draw, finish])

  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  const ref = useInView<HTMLElement>(
    () => {
      if (seen.current) return
      seen.current = true
      go()
    },
    () => {},
    0.6,
  )

  return (
    <figure ref={ref} className="my-8" aria-label="ドットコムとリーマンの下落が、元の高さに戻るまで">
      <svg
        ref={svgRef}
        viewBox="0 62 360 368"
        role="img"
        aria-label="S&P500の円建ての推移。1999年からのドットコムの下落は36%で、戻るまで6.6年。2007年からのリーマンの下落は58%で、戻るまで5.9年。"
        className="block w-full h-auto max-w-full"
        style={{ touchAction: 'auto' }}
      >
        <line x1="14" x2="346" y1="408" y2="408" stroke="#cbd5e1" />
        {(
          [
            [2000, 61.7],
            [2010, 157.2],
            [2020, 252.7],
          ] as const
        ).map(([yr, x]) => (
          <text key={yr} x={x} y={425} textAnchor="middle" fontSize={12} fill="#5b6675">
            {yr}
          </text>
        ))}
        <path data-k="ln" d={WRITE_LINE_D} fill="none" stroke="#155dfc" strokeWidth={2.6} strokeLinejoin="round" />
        <circle data-k="dot" cx={318} cy={152.5} r={4.5} fill="#155dfc" />
        <g data-k="g0">
          <circle cx={57} cy={308.6} r={4.5} fill="#fff" stroke="#c81e1e" strokeWidth={2.5} />
          <text x={14} y={186} fontSize={14} fontWeight={700} fill="#0f172a">
            1999年 ドットコム
          </text>
          <text x={14} y={217} fontSize={28} fontWeight={800} fill="#c81e1e">
            −36%
          </text>
        </g>
        <text data-k="b0" x={14} y={236} fontSize={15} fontWeight={800} fill="#155dfc">
          戻るまで 6.6年
        </text>
        <g data-k="g1">
          <circle cx={132.6} cy={293.1} r={4.5} fill="#fff" stroke="#c81e1e" strokeWidth={2.5} />
          <text x={112} y={92} fontSize={14} fontWeight={700} fill="#0f172a">
            2007年 リーマン
          </text>
          <text x={112} y={123} fontSize={28} fontWeight={800} fill="#c81e1e">
            −58%
          </text>
        </g>
        <text data-k="b1" x={112} y={142} fontSize={15} fontWeight={800} fill="#155dfc">
          戻るまで 5.9年
        </text>
        {ARROWS.map((a, i) => (
          <g key={i}>
            <mask id={`${uid}-m${i}`} maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="440">
              <path data-k={`p${i}`} d={a.d} fill="none" stroke="#fff" strokeWidth={9} />
            </mask>
            <path
              d={a.d}
              fill="none"
              stroke="#f0b400"
              strokeWidth={a.w}
              strokeLinecap="round"
              strokeDasharray={a.dash ? '6 6' : undefined}
              mask={`url(#${uid}-m${i})`}
            />
            {HEADS[i] && (
              <path
                data-k={`h${i}`}
                d="M0,0L-9,-5L-9,5Z"
                fill="#f0b400"
                transform={`translate(${HEADS[i].x},${HEADS[i].y}) rotate(${HEADS[i].deg})`}
              />
            )}
          </g>
        ))}
        <text data-k="qq" x={345} y={222.5} textAnchor="middle" fontSize={30} fontWeight={800} fill="#f0b400">
          ?
        </text>
        <path
          data-k="cu"
          d="M0,0L0,17L4.2,13.2L7,19.5L10,18.2L7.2,12L12.6,11.6Z"
          fill="#0f172a"
          stroke="#fff"
          strokeWidth={1.4}
          opacity={0}
        />
      </svg>
      <p data-k="msg" className="mt-[6px] mb-[14px] text-xl font-extrabold text-center">
        次の暴落。戻るまで、待てますか？
      </p>
      <button
        type="button"
        onClick={go}
        className="w-full min-h-12 rounded-3xl border border-slate-400 bg-white text-[15px] font-bold leading-[1.3] text-slate-900 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-slate-900"
      >
        もう一度見る
      </button>
      <p className="sr-only">
        図の代わりの文：1995年から2026年までの円建ての S&amp;P500。1999年のドットコムの下落は36%で、元の高さに戻るまで6.6年。2007年のリーマン・ショックの下落は58%で、戻るまで5.9年。「次の暴落。戻るまで、待てますか？」
      </p>
    </figure>
  )
}
