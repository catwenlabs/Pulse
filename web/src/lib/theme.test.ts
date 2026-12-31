import { describe, expect, it, beforeEach } from 'vitest'
import { applyTheme, nextThemePreference, readStoredDaisyTheme, readStoredTheme, resolveTheme, themeLabel } from './theme'

describe('theme utilities', () => {
  beforeEach(() => {
    window.localStorage.clear()
    document.documentElement.classList.remove('dark')
    delete document.documentElement.dataset.theme
    delete document.documentElement.dataset.themePreference
  })

  it('defaults to system preference and cycles system -> light -> dark -> system', () => {
    expect(readStoredTheme()).toBe('system')
    expect(readStoredDaisyTheme()).toBe(null)
    expect(nextThemePreference('system')).toBe('light')
    expect(nextThemePreference('light')).toBe('dark')
    expect(nextThemePreference('dark')).toBe('system')
    expect(themeLabel('system')).toBe('跟随系统')
    expect(themeLabel('light')).toBe('浅色模式')
    expect(themeLabel('dark')).toBe('深色模式')
  })

  it('applies dark and light classes and daisyUI data-theme to documentElement', () => {
    expect(applyTheme('dark')).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.dataset.theme).toBe('dark')

    expect(applyTheme('light')).toBe('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(resolveTheme('light')).toBe('light')
    expect(resolveTheme('dark')).toBe('dark')

    expect(applyTheme('system', 'dracula')).toBe('dark')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(document.documentElement.dataset.theme).toBe('dracula')

    expect(applyTheme('dark', 'nord')).toBe('light')
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(document.documentElement.dataset.theme).toBe('nord')
  })
})
