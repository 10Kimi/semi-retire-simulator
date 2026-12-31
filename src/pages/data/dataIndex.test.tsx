import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import appSrc from '../../App.tsx?raw'
import prerenderSrc from '../../../scripts/prerender.ts?raw'
import sitemapSrc from '../../../public/sitemap.xml?raw'
import llmsSrc from '../../../public/llms.txt?raw'

vi.mock('../../components/Layout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import DataIndexPage, { dataIndexSchema } from './DataIndexPage'
import { DATA_ARTICLES, DATA_GROUPS, DATA_GUIDES, DATA_GUIDE_HEADING, type DataSlug } from './dataArticles'

const SLUGS = Object.keys(DATA_ARTICLES) as DataSlug[]

const render = (el: React.ReactElement) => renderToStaticMarkup(<MemoryRouter>{el}</MemoryRouter>)

describe('/data 一覧', () => {
  const html = render(<DataIndexPage />)

  it('4つの分け方と10本の題・答え・リンクが出る', () => {
    expect(DATA_GROUPS.map((g) => g.heading)).toEqual(['暴落が怖い', 'どれくらい持つか迷う', '始め方と為替で迷う', '資産の種類がよく分からない'])
    expect(SLUGS).toHaveLength(10)
    expect(DATA_GROUPS.flatMap((g) => g.slugs).sort()).toEqual([...SLUGS].sort())
    for (const s of SLUGS) {
      const a = DATA_ARTICLES[s]
      expect(html).toContain(a.title)
      expect(html).toContain(a.answer)
      expect(html).toContain(`href="${a.path}"`)
    }
  })

  it('最後の見出しと読み物4本へのリンクが出る', () => {
    expect(html).toContain(DATA_GUIDE_HEADING)
    expect(DATA_GUIDES.map((g) => g.path)).toEqual([
      '/tools/risk',
      '/tools/retirement-simulation',
      '/tools/age50s',
      '/tools/retirement',
    ])
    for (const g of DATA_GUIDES) {
      expect(html).toContain(g.title)
      expect(html).toContain(g.answer)
      expect(html).toContain(`href="${g.path}"`)
    }
  })

  it('診断ボタンは page=index', () => {
    expect(html).toContain('utm_content=index')
  })

  it('構造化データは CollectionPage＋ItemList（記事10本＋読み物4本＝14件）とパンくず', () => {
    const d = dataIndexSchema() as { '@type': string; mainEntity: { '@type': string; itemListElement: unknown[] } }
    expect(d['@type']).toBe('CollectionPage')
    expect(d.mainEntity['@type']).toBe('ItemList')
    expect(d.mainEntity.itemListElement).toHaveLength(14)
    expect(html).toContain('BreadcrumbList')
  })
})

describe('Route・prerender・sitemap・llms.txt', () => {
  const app = appSrc
  const paths = ['/data', ...SLUGS.map((s) => `/data/${s}`)]

  it.each(paths)('%s は App.tsx の3つの Route の組すべてにある', (p) => {
    expect(app.split(`<Route path="${p}" `).length - 1).toBe(3)
  })

  it.each(paths)('%s は prerender・sitemap にある', (p) => {
    expect(prerenderSrc).toContain(`'${p}',`)
    expect(sitemapSrc).toContain(`<loc>https://fire.largogk.jp${p}</loc>`)
  })

  it('llms.txt に /data がある', () => {
    expect(llmsSrc).toContain('https://fire.largogk.jp/data)')
  })
})
