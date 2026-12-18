import { describe, it, expect } from 'vitest'
import { isPixelPath } from './metaPixel'

describe('isPixelPath', () => {
  it.each(['/', '/free', '/free/thanks', '/risk', '/data/bouraku-yameta-tsuzuketa', '/tools/risk', '/tools/risk/'])(
    '公開のページ %s は読み込む',
    (p) => expect(isPixelPath(p)).toBe(true),
  )
  it.each(['/portfolio', '/ma', '/rb', '/pf', '/apply', '/reset-password', '/unknown'])(
    '%s は読み込まない',
    (p) => expect(isPixelPath(p)).toBe(false),
  )
})
