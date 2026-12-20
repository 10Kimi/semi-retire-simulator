import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  RISK_POPUP_DELAY_MS,
  canAutoShowPopup,
  hasSignedUp,
  markPopupClosed,
  markSignedUp,
  wasPopupClosed,
} from './riskPopup';

function memoryStorage() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
    removeItem: (k: string) => void m.delete(k),
  };
}

describe('riskPopup（FI_project #215）', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage());
    vi.stubGlobal('sessionStorage', memoryStorage());
  });

  it('5秒後に出す', () => {
    expect(RISK_POPUP_DELAY_MS).toBe(5000);
  });

  it('はじめは自動で出してよい', () => {
    expect(canAutoShowPopup(true)).toBe(true);
  });

  it('フォームが使えないときは出さない', () => {
    expect(canAutoShowPopup(false)).toBe(false);
  });

  it('閉じたら、そのタブではもう出さない', () => {
    markPopupClosed();
    expect(wasPopupClosed()).toBe(true);
    expect(canAutoShowPopup(true)).toBe(false);
  });

  it('閉じた記録はタブ（sessionStorage）だけ。新しいタブでは出る', () => {
    markPopupClosed();
    vi.stubGlobal('sessionStorage', memoryStorage());
    expect(canAutoShowPopup(true)).toBe(true);
  });

  it('登録した端末には次から出さない', () => {
    markSignedUp();
    expect(hasSignedUp()).toBe(true);
    expect(canAutoShowPopup(true)).toBe(false);
  });

  it('storage が使えなくても落ちない', () => {
    const broken = {
      getItem: () => { throw new Error('denied'); },
      setItem: () => { throw new Error('denied'); },
    };
    vi.stubGlobal('localStorage', broken);
    vi.stubGlobal('sessionStorage', broken);
    expect(() => markSignedUp()).not.toThrow();
    expect(() => markPopupClosed()).not.toThrow();
    expect(hasSignedUp()).toBe(false);
    expect(canAutoShowPopup(true)).toBe(true);
  });
});
