import { describe, it, expect } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import LazyYouTube from './LazyYouTube'

const props = { videoId: 'nR6I8oV0Eow', title: '題名', durationLabel: '2分', posterText: '文' }

describe('LazyYouTube（FI_project #224）', () => {
  it('押す前は youtube への通信（iframe・画像・スクリプト）が無く、button がある', () => {
    const html = renderToStaticMarkup(<LazyYouTube {...props} />)
    expect(html).not.toMatch(/youtube|ytimg|<iframe|<script|<img/i)
    expect(html).toContain('<button')
    expect(html).toContain('aria-label="題名（2分）を再生する"')
    expect(html).toContain('aspect-ratio')
  })

  it('再生中は youtube-nocookie の iframe になる', () => {
    const html = renderToStaticMarkup(<LazyYouTube {...props} startPlaying />)
    expect(html).toContain(
      'src="https://www.youtube-nocookie.com/embed/nR6I8oV0Eow?autoplay=1&amp;playsinline=1&amp;rel=0"',
    )
    expect(html).not.toContain('<button')
  })
})
