// Microsoft Clarity（FI_project #208、goal #199）
// /free と /program だけに入れる。金額が出る画面には入れない（D-065）。
// メールアドレス・名前は identify などで渡さない。
// プロジェクト ID は公開される値（鍵ではない）。空にすると何も読み込まない。
export const CLARITY_PROJECT_ID = 'zvap8eeecf'

type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[][] }

declare global {
  interface Window {
    clarity?: ClarityFn
  }
}

const TARGET_PATHS = new Set(['/free', '/program'])

export function isClarityPath(pathname: string): boolean {
  const p = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
  return TARGET_PATHS.has(p)
}

let loaded = false

export function isClarityLoaded(): boolean {
  return loaded
}

// 対象のページで、ID があるときだけ読み込む。読み込んだら true
export function loadClarity(pathname: string, projectId: string = CLARITY_PROJECT_ID): boolean {
  if (!projectId || typeof window === 'undefined' || !isClarityPath(pathname)) return false
  if (loaded) return true
  loaded = true
  // 公式のスニペットと同じ受け口。読み込んだ script が window.clarity を呼ぶので先に作る
  if (!window.clarity) {
    const c: ClarityFn = (...args: unknown[]) => {
      ;(c.q = c.q || []).push(args)
    }
    window.clarity = c
  }
  const s = document.createElement('script')
  s.async = true
  s.src = `https://www.clarity.ms/tag/${encodeURIComponent(projectId)}`
  document.head.appendChild(s)
  return true
}

// 読み込み済みで対象外のページへ移ったときだけ真。
// 公式の API 文書に stop が無いので、止めるには画面全体を読み直す（読み直した先では読み込まない）
export function shouldReloadToStopClarity(pathname: string, wasLoaded: boolean = loaded): boolean {
  return wasLoaded && !isClarityPath(pathname)
}
