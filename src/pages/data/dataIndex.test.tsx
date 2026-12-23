import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

vi.mock('../../components/Layout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import DataIndexPage, { dataIndexSchema } from './DataIndexPage'
import { DATA_ARTICLES, DATA_GROUPS, type DataSlug } from './dataArticles'

const root = resolve(__dirname, '../../..')
const read = (p: string) => readFileSync(resolve(root, p), 'utf-8')
const SLUGS = Object.keys(DATA_ARTICLES) as DataSlug[]

const render = (el: React.ReactElement) => renderToStaticMarkup(<MemoryRouter>{el}</MemoryRouter>)

describe('/data 一覧', () => {
  const html = render(<DataIndexPage />)

  it('3つの分け方と8本の題・答え・リンクが出る', () => {
    expect(DATA_GROUPS.map((g) => g.heading)).toEqual(['暴落が怖い', 'どれくらい持つか迷う', '始め方と為替で迷う'])
    expect(SLUGS).toHaveLength(8)
    expect(DATA_GROUPS.flatMap((g) => g.slugs).sort()).toEqual([...SLUGS].sort())
    for (const s of SLUGS) {
      const a = DATA_ARTICLES[s]
      expect(html).toContain(a.title)
      expect(html).toContain(a.answer)
      expect(html).toContain(`href="${a.path}"`)
    }
  })

  it('診断ボタンは page=index', () => {
    expect(html).toContain('utm_content=index')
  })

  it('構造化データは CollectionPage＋ItemList（8件）とパンくず', () => {
    const d = dataIndexSchema() as { '@type': string; mainEntity: { '@type': string; itemListElement: unknown[] } }
    expect(d['@type']).toBe('CollectionPage')
    expect(d.mainEntity['@type']).toBe('ItemList')
    expect(d.mainEntity.itemListElement).toHaveLength(8)
    expect(html).toContain('BreadcrumbList')
  })
})

describe('Route・prerender・sitemap・llms.txt', () => {
  const app = read('src/App.tsx')
  const paths = ['/data', ...SLUGS.map((s) => `/data/${s}`)]

  it.each(paths)('%s は App.tsx の3つの Route の組すべてにある', (p) => {
    expect(app.split(`<Route path="${p}" `).length - 1).toBe(3)
  })

  it.each(paths)('%s は prerender・sitemap にある', (p) => {
    expect(read('scripts/prerender.ts')).toContain(`'${p}',`)
    expect(read('public/sitemap.xml')).toContain(`<loc>https://fire.largogk.jp${p}</loc>`)
  })

  it('llms.txt に /data がある', () => {
    expect(read('public/llms.txt')).toContain('https://fire.largogk.jp/data)')
  })
})
