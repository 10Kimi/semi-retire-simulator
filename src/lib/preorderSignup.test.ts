import { describe, it, expect } from 'vitest'
import { PREORDER_FORM_URL, isPreorderFormReady } from './preorderSignup'

describe('isPreorderFormReady', () => {
  it('現在の設定は MailerLite の予約フォームで、押せる', () => {
    expect(PREORDER_FORM_URL).toBe('https://preview.mailerlite.io/forms/2132906/205903759374550776/share')
    expect(isPreorderFormReady()).toBe(true)
  })
  it('https の URL なら押せる・それ以外は押せない', () => {
    expect(isPreorderFormReady('https://preview.mailerlite.io/forms/1/2/share')).toBe(true)
    expect(isPreorderFormReady('http://example.com')).toBe(false)
    expect(isPreorderFormReady('')).toBe(false)
  })
})
