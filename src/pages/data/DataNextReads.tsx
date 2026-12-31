import { Link } from 'react-router-dom'
import { trackEvent } from '../../lib/siteEvents'
import { DataH2 } from '../../components/data/DataParts'
import { DataArticleCard } from './DataArticleCard'
import { DATA_ARTICLES, DATA_GUIDES, DATA_INDEX_PATH, NEXT_READS, type DataSlug } from './dataArticles'

/** 記事の終わり：「次に読む」3本＋「ほかの質問を見る（全10本）」 */
export function DataNextReads({ slug }: { slug: DataSlug }) {
  const total = Object.keys(DATA_ARTICLES).length
  return (
    <>
      <DataH2 slim>次に読む</DataH2>
      <div
        onClick={(e) => {
          if ((e.target as HTMLElement).closest('a')) trackEvent('article_next_read')
        }}
      >
        {NEXT_READS[slug].map((s) => (
          <DataArticleCard key={s} article={DATA_ARTICLES[s]} />
        ))}
      </div>
      <Link
        to={DATA_INDEX_PATH}
        className="mb-6 mt-6 block rounded-xl border-2 border-[#155dfc] py-[13px] text-center font-bold text-[#155dfc] no-underline"
      >
        ほかの質問を見る（全{total}本）
      </Link>
      <p className="mb-6 text-center text-[15px] leading-[1.7] text-slate-600">
        何から考えればいいか迷う人は：
        <Link to={DATA_GUIDES[0].path} className="text-[#155dfc] underline">
          {DATA_GUIDES[0].title} →
        </Link>
      </p>
    </>
  )
}
