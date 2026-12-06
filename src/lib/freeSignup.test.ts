import { describe, it, expect } from 'vitest'
import { FREE_SIGNUP_FORM_URL, isSignupFormReady } from './freeSignup'

describe('isSignupFormReady', () => {
  it('現在の設定は MailerLite のホスト型フォームの https の URL で、押せる', () => {
    expect(FREE_SIGNUP_FORM_URL).toMatch(/^https:\/\/preview\.mailerlite\.io\/forms\//)
    expect(isSignupFormReady()).toBe(true)
  })
  it('空・空白・仮の値・URLでない文字列は押せない', () => {
    expect(isSignupFormReady('')).toBe(false)
    expect(isSignupFormReady('   ')).toBe(false)
    expect(isSignupFormReady('PLACEHOLDER')).toBe(false)
    expect(isSignupFormReady('not a url')).toBe(false)
  })
  it('https 以外は押せない', () => {
    expect(isSignupFormReady('http://example.com/form')).toBe(false)
    expect(isSignupFormReady('javascript:alert(1)')).toBe(false)
  })
  it('https の URL なら押せる', () => {
    expect(isSignupFormReady('https://assets.mailerlite.com/forms/abc')).toBe(true)
  })
})
