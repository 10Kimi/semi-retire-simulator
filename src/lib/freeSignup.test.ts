import { describe, it, expect } from 'vitest'
import { FREE_SIGNUP_FORM_URL, isSignupFormReady } from './freeSignup'

describe('isSignupFormReady', () => {
  it('現在の設定は仮の値で、押せない', () => {
    expect(FREE_SIGNUP_FORM_URL).toBe('PLACEHOLDER')
    expect(isSignupFormReady()).toBe(false)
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
