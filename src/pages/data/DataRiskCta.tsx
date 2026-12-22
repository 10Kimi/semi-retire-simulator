import { Link } from 'react-router-dom'
import { track } from '@vercel/analytics'

export const RISK_CTA_LINE1 = 'あなたの配分は、暴落に耐えられますか？'
export const RISK_CTA_LINE2 = 'まず、あなたのリスク許容度を5分で診断 →'
export const RISK_CTA_NOTE = '無料・登録なし'

// データのページ共通の診断ボタン。page は track の page と utm_content に使う
export function DataRiskCta({ page }: { page: string }) {
  return (
    <div className="text-center py-6">
      <Link
        to={`/risk?utm_source=data&utm_medium=page&utm_content=${page}`}
        onClick={() => track('data_to_risk', { page })}
        className="inline-block max-w-full bg-blue-600 hover:bg-blue-700 text-white font-bold px-5 md:px-8 py-4 rounded-lg transition-colors"
      >
        <span className="block text-sm md:text-base">{RISK_CTA_LINE1}</span>
        <span className="block text-base md:text-lg">{RISK_CTA_LINE2}</span>
      </Link>
      <p className="mt-2 text-xs text-gray-500">{RISK_CTA_NOTE}</p>
    </div>
  )
}
