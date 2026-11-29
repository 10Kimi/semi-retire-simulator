import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Layout from '../components/Layout'
import MarkdownContent from '../components/MarkdownContent'
import { SEOHead } from '../components/seo/SEOHead'
import termsText from '../content/terms.md?raw'

// 申し込みの前の同意のページ（#146）。
// 「次へ」の先は Stripe Checkout ができるまで仮（別の cc-task）。
// 同意の記録は Stripe の consent_collection.terms_of_service に任せる（DB には持たない）。
export default function ApplyPage() {
  const [agreed, setAgreed] = useState(false)
  const [proceeded, setProceeded] = useState(false)
  const [read, setRead] = useState(false)
  const boxRef = useRef<HTMLDivElement>(null)

  // 最後まで来たら（または最初から収まっていたら）押せるようにする。一度来たら押せるまま
  const checkEnd = useCallback(() => {
    const el = boxRef.current
    if (!el) return
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) setRead(true)
  }, [])
  useEffect(() => {
    checkEnd()
  }, [checkEnd])

  return (
    <>
      <SEOHead
        title="お申し込みの前に | ウェルスプログラム"
        description="ウェルスプログラムのお申し込みの前に、利用規約の全文をご確認ください。"
        canonical="/apply"
        noindex
      />
      <Layout>
        <main className="py-12 md:py-16">
          <div className="max-w-3xl mx-auto px-4 md:px-6 space-y-6 text-gray-800">
            <h1 className="text-2xl md:text-3xl font-bold">お申し込みの前に</h1>
            <p className="leading-relaxed">
              お支払いの前に、利用規約の全文をご確認ください。同意いただいた方だけ、お支払いの画面に進めます。
            </p>

            <section className="rounded-lg border border-gray-200 bg-white p-5 space-y-4">
              <div
                ref={boxRef}
                onScroll={checkEnd}
                tabIndex={0}
                aria-label="利用規約の全文"
                className="max-h-96 overflow-y-auto rounded border border-gray-200 p-4"
              >
                <MarkdownContent>{termsText}</MarkdownContent>
              </div>
              <p className="text-sm">
                {read ? 'お読みいただきありがとうございます。' : '最後までお読みいただくと、同意できます。'}
                <Link to="/terms" target="_blank" rel="noopener noreferrer" className="text-blue-700 underline mx-1">
                  利用規約（別のタブで開きます）
                </Link>
                でも読めます。
              </p>
            </section>

            <label className={`flex items-start gap-3 ${read ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'}`}>
              <input
                type="checkbox"
                className="mt-1 h-5 w-5"
                checked={agreed}
                disabled={!read}
                onChange={(e) => {
                  setAgreed(e.target.checked)
                  if (!e.target.checked) setProceeded(false)
                }}
              />
              <span className="text-sm md:text-base">利用規約に同意する</span>
            </label>

            <button
              type="button"
              disabled={!agreed}
              onClick={() => setProceeded(true)}
              className="w-full md:w-auto px-8 py-3 rounded-md font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
            >
              次へ（お支払いへ）
            </button>

            {proceeded && (
              <p role="status" className="rounded-md bg-amber-50 border border-amber-200 p-4 text-sm">
                （仮の行き先）お支払いの画面は準備中です。ここから Stripe Checkout に進む予定です。
              </p>
            )}
          </div>
        </main>
      </Layout>
    </>
  )
}
