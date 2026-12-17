/**
 * データのページ用の schema.org ファクトリ（FI_project #202）
 * Article の著者・発行は「お金の仕組み化プログラム」。
 */

const ORIGIN = 'https://fire.largogk.jp'
const SITE_NAME = 'お金の仕組み化プログラム'

export type ArticleParams = {
  headline: string
  description: string
  /** origin からの相対パス */
  path: string
  /** YYYY-MM-DD */
  datePublished: string
  /** YYYY-MM-DD */
  dateModified: string
}

export function articleSchema(p: ArticleParams): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: p.headline,
    description: p.description,
    mainEntityOfPage: `${ORIGIN}${p.path}`,
    datePublished: p.datePublished,
    dateModified: p.dateModified,
    inLanguage: 'ja',
    author: { '@type': 'Organization', name: SITE_NAME, url: ORIGIN },
    publisher: { '@type': 'Organization', name: SITE_NAME, url: ORIGIN },
  }
}

export type FaqItem = { q: string; a: string }

export function faqPageSchema(items: FaqItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((i) => ({
      '@type': 'Question',
      name: i.q,
      acceptedAnswer: { '@type': 'Answer', text: i.a },
    })),
  }
}
