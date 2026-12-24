import Layout from '../../components/Layout'
import { SEOHead } from '../../components/seo/SEOHead'
import { JsonLd } from '../../components/seo/JsonLd'
import { DataH2, HERO_BLUE, HERO_YELLOW } from '../../components/data/DataParts'
import { breadcrumbListSchema } from '../../lib/seo/schemas'
import { DataRiskCta } from './DataRiskCta'
import { DataArticleCard } from './DataArticleCard'
import {
  DATA_ARTICLES,
  DATA_GROUPS,
  DATA_GUIDES,
  DATA_GUIDE_HEADING,
  DATA_INDEX_NAME, DATA_INDEX_PATH,
} from './dataArticles'

const TITLE = '長期運用に役立つ記事｜お金の不安を、質問から探す'
const DESCRIPTION =
  '暴落が怖い、株は何割まで持っていい、まとまったお金は一度に入れる？分ける？ 長期運用の迷いに、50年以上のデータを分析して解説する記事を、質問から探せます。'

const ORIGIN = 'https://fire.largogk.jp'

/** 一覧ページの構造化データ：CollectionPage＋ItemList */
export function dataIndexSchema(): Record<string, unknown> {
  const items = [...DATA_GROUPS.flatMap((g) => g.slugs).map((s) => DATA_ARTICLES[s]), ...DATA_GUIDES]
  return {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: DATA_INDEX_NAME,
    description: DESCRIPTION,
    url: `${ORIGIN}${DATA_INDEX_PATH}`,
    inLanguage: 'ja',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: items.map((it, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: it.title,
        url: `${ORIGIN}${it.path}`,
      })),
    },
  }
}

export default function DataIndexPage() {
  return (
    <>
      <SEOHead title={TITLE} description={DESCRIPTION} canonical={DATA_INDEX_PATH} />
      <JsonLd data={dataIndexSchema()} />
      <JsonLd data={breadcrumbListSchema([{ name: DATA_INDEX_NAME }])} />
      <Layout>
        <article className="bg-white pb-12 md:pb-20 overflow-x-clip text-slate-900 text-[17px] leading-[1.8]">
          <div className="text-white" style={{ background: HERO_BLUE }}>
            <div className="max-w-3xl mx-auto px-[18px] md:px-6 pt-9 pb-[30px]">
              <p className="font-bold mb-2">{DATA_INDEX_NAME}</p>
              <h1 className="text-[34px] md:text-[40px] font-bold leading-[1.35] mb-3">
                お金の不安を、
                <br />
                <span className="whitespace-nowrap" style={{ color: HERO_YELLOW }}>
                  質問から探す
                </span>
              </h1>
              <p className="text-base leading-[1.7]">50年以上のデータを分析して解説します。</p>
            </div>
          </div>
          <div className="max-w-3xl mx-auto px-[18px] md:px-6">
            {DATA_GROUPS.map((g) => (
              <section key={g.heading}>
                <DataH2 slim>{g.heading}</DataH2>
                <div>
                  {g.slugs.map((s) => (
                    <DataArticleCard key={s} article={DATA_ARTICLES[s]} />
                  ))}
                </div>
              </section>
            ))}
            <section>
              <DataH2 slim>{DATA_GUIDE_HEADING}</DataH2>
              <div>
                {DATA_GUIDES.map((g) => (
                  <DataArticleCard key={g.path} article={g} />
                ))}
              </div>
            </section>
            <div className="mt-12">
              <DataRiskCta page="index" />
            </div>
          </div>
        </article>
      </Layout>
    </>
  )
}
