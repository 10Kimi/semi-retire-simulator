import { Link } from 'react-router-dom'
import type { DataArticle, DataGuide } from './dataArticles'

/** 一覧と「次に読む」で使う、記事1本分の行（題＋1行の答え＋›） */
export function DataArticleCard({ article }: { article: DataArticle | DataGuide }) {
  return (
    <Link
      to={article.path}
      className="relative block border-b border-slate-200 py-5 pr-[26px] pl-[2px] text-slate-900 no-underline"
    >
      <b className="block text-lg leading-[1.5]">{article.title}</b>
      <span className="mt-1 block text-[15px] leading-[1.65] text-slate-500">{article.answer}</span>
      <span aria-hidden="true" className="absolute right-1 top-1/2 -translate-y-[55%] text-[26px] text-[#155dfc]">
        ›
      </span>
    </Link>
  )
}
