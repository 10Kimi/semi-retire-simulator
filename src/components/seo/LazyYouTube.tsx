import { useState } from 'react'

type Props = {
  videoId: string
  title: string
  /** 表示用の長さ（例：「2分」） */
  durationLabel: string
  /** 最初の画像に出す文 */
  posterText: string
  onPlay?: () => void
  /** テスト用：最初から再生中（iframe）の形で描く */
  startPlaying?: boolean
}

/**
 * 押したときだけ YouTube を読み込む埋め込み。
 * 押す前は文字と色だけの画像（YouTube への通信なし）。枠は 16:9 で高さを先に取る。
 */
export default function LazyYouTube({ videoId, title, durationLabel, posterText, onPlay, startPlaying = false }: Props) {
  const [playing, setPlaying] = useState(startPlaying)

  return (
    <div className="relative w-full overflow-hidden rounded-lg bg-[#0d1117]" style={{ aspectRatio: '16 / 9' }}>
      {playing ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&playsinline=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          aria-label={`${title}（${durationLabel}）を再生する`}
          onClick={() => {
            setPlaying(true)
            onPlay?.()
          }}
          className="absolute inset-0 flex h-full w-full flex-col items-center justify-center gap-3 px-4 text-center text-white focus:outline-none focus-visible:ring-4 focus-visible:ring-blue-400"
        >
          <span className="text-sm font-bold leading-snug md:text-xl">{posterText}</span>
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 md:h-16 md:w-16" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 fill-[#0d1117]">
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className="text-xs text-gray-300 md:text-sm">{durationLabel}</span>
        </button>
      )}
    </div>
  )
}
