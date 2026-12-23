import { Link } from 'react-router-dom'
import { track } from '@vercel/analytics'
import { trackEvent } from '../../lib/siteEvents'

export const RISK_CTA_QUESTION = 'あなたに合う揺れは、どれくらい？'
export const RISK_CTA_LINE1 = 'あなたのリスク許容度を'
export const RISK_CTA_LINE2 = '診断してみる（5分）→'
export const RISK_CTA_NOTE = '無料・登録なし'

// データのページ共通の診断ボタン。page は track の page と utm_content に使う
// 問いの文はボタンの外。ボタンの2行はそれぞれ折り返さない（最長12字×16px＝192px で 320px 幅にも収まる）
export function DataRiskCta({ page }: { page: string }) {
  return (
    <div className="text-center py-6">
      <p className="mb-3 font-bold text-gray-900 text-sm md:text-base">{RISK_CTA_QUESTION}</p>
      <Link
        to={`/risk?utm_source=data&utm_medium=page&utm_content=${page}`}
        onClick={() => {
          track('data_to_risk', { page })
          trackEvent('article_to_risk')
        }}
        className="inline-block max-w-full bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 md:px-8 py-4 rounded-lg transition-colors"
      >
        <span className="block whitespace-nowrap text-base">{RISK_CTA_LINE1}</span>
        <span className="block whitespace-nowrap text-base md:text-lg">{RISK_CTA_LINE2}</span>
      </Link>
      <p className="mt-2 text-xs text-gray-500">{RISK_CTA_NOTE}</p>
    </div>
  )
}
