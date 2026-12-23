import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { trackEvent } from '../../lib/siteEvents'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { track } from '@vercel/analytics'
import { FREE_SIGNUP_SUBMIT_URL } from '../../lib/freeSignup'
import { ATTRIBUTION_FIELDS, getAttribution } from '../../lib/attribution'
import { markSignedUp, type SignupSource } from '../../lib/riskPopup'

interface Props {
  onClose: () => void
  /** 登録の出どころ（計測用。既定は /free） */
  source?: SignupSource
  /** 見出し。既定は /free の文 */
  heading?: ReactNode
  /** 見出しの下の説明（無ければ出さない） */
  description?: string
  /** ボタンの文。既定は /free の文 */
  buttonLabel?: string
  /** 配信停止とプライバシーポリシーの小さい文字を出すか（/free では出さない＝今のまま） */
  showPrivacyNote?: boolean
}

/** /free の登録フォーム（MailerLite の埋め込みフォームと同じ送信先。FI_project #201）。出どころの5欄は隠しフィールドで送る。/risk の結果のポップアップでも使い回す（#215） */
export default function FreeSignupModal(props: Props) {
  return createPortal(<FreeSignupDialog {...props} />, document.body)
}

/** 中身（portal なし。文言のテスト用に分けてある） */
export function FreeSignupDialog({
  onClose,
  source = 'free',
  heading = '診断2つと解説動画3本を無料で受け取る',
  description,
  buttonLabel = 'メールアドレスを登録する →',
  showPrivacyNote = false,
}: Props) {
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const attribution = getAttribution()

  // 道のりの計測：フォームを開いた（FI_project #242）
  useEffect(() => {
    trackEvent('signup_form_open')
  }, [])

  // 閉じた（✕・外側）。入力したことだけを数え、中身は送らない（#243）
  function close() {
    trackEvent('signup_dismissed')
    onClose()
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (busy) return
    if (!name.trim()) {
      setError('呼び名を入れてください。')
      return
    }
    setBusy(true)
    setError('')
    try {
      const fd = new FormData(e.currentTarget)
      fd.set('fields[name]', name.trim())
      fd.set('ml-submit', '1')
      fd.set('anticsrf', 'true')
      const res = await fetch(FREE_SIGNUP_SUBMIT_URL, { method: 'POST', body: fd })
      const json = (await res.json().catch(() => null)) as { success?: boolean } | null
      if (!res.ok || !json || json.success !== true) throw new Error('submit failed')
      track('free_signup_submitted', { source })
      trackEvent('signup_submitted')
      markSignedUp()
      navigate('/free/thanks')
    } catch {
      setError('登録できませんでした。メールアドレスをご確認のうえ、もう一度お試しください。')
      setBusy(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="メールアドレスを登録する"
      data-testid="free-signup-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <form onSubmit={onSubmit} className="relative w-full max-w-md bg-white rounded-2xl shadow-xl p-6">
        <button
          type="button"
          onClick={close}
          aria-label="閉じる"
          className="absolute top-3 right-4 text-gray-400 hover:text-gray-600 text-lg"
        >
          ✕
        </button>
        <p className="font-bold text-gray-800 pr-6">{heading}</p>
        {description && <p className="mt-2 text-sm text-gray-600 leading-relaxed">{description}</p>}
        <label className="block mt-4 text-sm font-bold text-gray-700" htmlFor="free-signup-name">
          呼び名
          <span className="ml-2 text-xs font-normal text-gray-500">本名でなくても大丈夫です</span>
        </label>
        <input
          id="free-signup-name"
          name="fields[name]"
          type="text"
          required
          maxLength={30}
          autoComplete="nickname"
          data-clarity-mask="true"
          value={name}
          onChange={(e) => {
            setName(e.target.value)
            trackEvent('signup_name_typed') // 入力したことだけ。中身は渡さない
          }}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-3 text-base"
        />
        <label className="block mt-4 text-sm font-bold text-gray-700" htmlFor="free-signup-email">
          メールアドレス
        </label>
        <input
          id="free-signup-email"
          name="fields[email]"
          type="email"
          required
          autoComplete="email"
          data-clarity-mask="true"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value)
            trackEvent('signup_email_typed') // 入力したことだけ。中身は渡さない
          }}
          className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-3 text-base"
        />
        {ATTRIBUTION_FIELDS.map((k) => (
          <input key={k} type="hidden" name={`fields[${k}]`} value={attribution[k]} />
        ))}
        <input type="hidden" name="ml-submit" value="1" />
        <input type="hidden" name="anticsrf" value="true" />
        {error && (
          <p role="alert" className="mt-3 text-sm text-red-600">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="mt-5 block w-full text-center bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white font-bold rounded-full shadow-lg transition-colors text-lg px-6 py-4"
        >
          {busy ? '送信中…' : buttonLabel}
        </button>
        {showPrivacyNote && (
          <p className="mt-3 text-xs text-gray-500 leading-relaxed">
            いつでも配信停止できます。
            <a href="/privacy" className="text-blue-600 underline mx-1">
              プライバシーポリシー
            </a>
          </p>
        )}
      </form>
    </div>
  )
}
