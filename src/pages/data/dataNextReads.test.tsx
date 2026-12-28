import { describe, it, expect, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router-dom'

vi.mock('../../components/Layout', () => ({
  default: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

import { DataNextReads } from './DataNextReads'
import { DATA_ARTICLES, NEXT_READS, type DataSlug } from './dataArticles'

const SOURCES = import.meta.glob('./*Page.tsx', { query: '?raw', import: 'default', eager: true }) as Record<string, string>
const SLUGS = Object.keys(DATA_ARTICLES) as DataSlug[]
const PAGE_FILES: Record<DataSlug, string> = {
  'bouraku-yameta-tsuzuketa': 'BourakuYametaTsuzuketaPage.tsx',
  'saikou-no-tsuki-nogasu': 'SaikouNoTsukiNogasuPage.tsx',
  'bouraku-kaifuku-nannen': 'BourakuKaifukuNannenPage.tsx',
  'kabu-wariai-saiaku-geraku': 'KabuWariaiSaiakuGerakuPage.tsx',
  'rebalance-shinai': 'RebalanceShinaiPage.tsx',
  'hoyuu-nensuu-genponware': 'HoyuuNensuuGenponwarePage.tsx',
  'ikkatsu-tsumitate-dotchi': 'IkkatsuTsumitateDotchiPage.tsx',
  'endaka-beikokukabu': 'EndakaBeikokukabuPage.tsx',
  'saiken-towa': 'SaikenTowaPage.tsx',
  'sp500-orukan-dake': 'Sp500OrukanDakePage.tsx',
}
const render = (el: React.ReactElement) => renderToStaticMarkup(<MemoryRouter>{el}</MemoryRouter>)

describe('記事の終わり：次に読む', () => {
  it('3本・自分自身を含まない・重複なし', () => {
    for (const s of SLUGS) {
      const list = NEXT_READS[s]
      expect(list).toHaveLength(3)
      expect(list).not.toContain(s)
      expect(new Set(list).size).toBe(3)
    }
  })

  it('どの記事も、ほかの記事の少なくとも1本からリンクされている', () => {
    for (const s of SLUGS) {
      expect(SLUGS.filter((o) => o !== s && NEXT_READS[o].includes(s)).length).toBeGreaterThan(0)
    }
  })

  it('部品は3本と「ほかの質問を見る（全10本）」（→ /data）を出す', () => {
    for (const s of SLUGS) {
      const html = render(<DataNextReads slug={s} />)
      expect(html).toContain('次に読む')
      expect(html).toContain('ほかの質問を見る（全10本）')
      expect(html).toContain('href="/data"')
      expect(html).toContain('何から考えればいいか迷う人は：')
      expect(html).toContain('href="/tools/risk"')
      for (const n of NEXT_READS[s]) expect(html).toContain(`href="/data/${n}"`)
      expect(html).not.toContain(`href="/data/${s}"`)
    }
  })

  it('10本すべてのページが DataNextReads を使い、パンくずは記事の一覧の下', () => {
    for (const s of SLUGS) {
      const src = SOURCES[`./${PAGE_FILES[s]}`]
      expect(src).toBeTruthy()
      expect(src).toContain(`<DataNextReads slug="${s}" />`)
      expect(src).not.toContain("name: 'ツール'")
      expect(src).toContain('DATA_INDEX_NAME')
      expect(src).not.toContain('あわせて読む')
    }
  })
})
