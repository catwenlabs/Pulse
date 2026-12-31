import { useCallback, useEffect, useState } from 'react'

export type ThemePreference = 'system' | 'light' | 'dark'
export type ResolvedTheme = 'light' | 'dark'

export interface DaisyThemeOption {
  id: string
  label: string
  scheme: ResolvedTheme
}

export const DAISY_THEMES: readonly DaisyThemeOption[] = [
  { id: 'light', label: 'light', scheme: 'light' },
  { id: 'dark', label: 'dark', scheme: 'dark' },
  { id: 'cupcake', label: 'cupcake', scheme: 'light' },
  { id: 'bumblebee', label: 'bumblebee', scheme: 'light' },
  { id: 'emerald', label: 'emerald', scheme: 'light' },
  { id: 'corporate', label: 'corporate', scheme: 'light' },
  { id: 'synthwave', label: 'synthwave', scheme: 'dark' },
  { id: 'retro', label: 'retro', scheme: 'light' },
  { id: 'cyberpunk', label: 'cyberpunk', scheme: 'light' },
  { id: 'valentine', label: 'valentine', scheme: 'light' },
  { id: 'halloween', label: 'halloween', scheme: 'dark' },
  { id: 'garden', label: 'garden', scheme: 'light' },
  { id: 'forest', label: 'forest', scheme: 'dark' },
  { id: 'aqua', label: 'aqua', scheme: 'dark' },
  { id: 'lofi', label: 'lofi', scheme: 'light' },
  { id: 'pastel', label: 'pastel', scheme: 'light' },
  { id: 'fantasy', label: 'fantasy', scheme: 'light' },
  { id: 'wireframe', label: 'wireframe', scheme: 'light' },
  { id: 'black', label: 'black', scheme: 'dark' },
  { id: 'luxury', label: 'luxury', scheme: 'dark' },
  { id: 'dracula', label: 'dracula', scheme: 'dark' },
  { id: 'cmyk', label: 'cmyk', scheme: 'light' },
  { id: 'autumn', label: 'autumn', scheme: 'light' },
  { id: 'business', label: 'business', scheme: 'dark' },
  { id: 'acid', label: 'acid', scheme: 'light' },
  { id: 'lemonade', label: 'lemonade', scheme: 'light' },
  { id: 'night', label: 'night', scheme: 'dark' },
  { id: 'coffee', label: 'coffee', scheme: 'dark' },
  { id: 'winter', label: 'winter', scheme: 'light' },
  { id: 'dim', label: 'dim', scheme: 'dark' },
  { id: 'nord', label: 'nord', scheme: 'light' },
  { id: 'sunset', label: 'sunset', scheme: 'dark' },
  { id: 'caramellatte', label: 'caramellatte', scheme: 'light' },
  { id: 'abyss', label: 'abyss', scheme: 'dark' },
  { id: 'silk', label: 'silk', scheme: 'light' },
] as const

const STORAGE_KEY = 'pulse.theme'
const DAISY_THEME_STORAGE_KEY = 'pulse.daisyTheme'
const LIGHT_THEME_COLOR = '#ffffff'
const DARK_THEME_COLOR = '#1d232a'

function isThemePreference(value: string | null): value is ThemePreference {
  return value === 'system' || value === 'light' || value === 'dark'
}

function isDaisyThemeID(value: string | null): value is string {
  return Boolean(value && DAISY_THEMES.some((theme) => theme.id === value))
}

export function readStoredTheme(): ThemePreference {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    return isThemePreference(raw) ? raw : 'system'
  } catch {
    return 'system'
  }
}

export function readStoredDaisyTheme(): string | null {
  try {
    const raw = window.localStorage.getItem(DAISY_THEME_STORAGE_KEY)
    return isDaisyThemeID(raw) ? raw : null
  } catch {
    return null
  }
}

export function resolveTheme(preference: ThemePreference): ResolvedTheme {
  if (preference === 'light' || preference === 'dark') {
    return preference
  }
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
  }
  return 'light'
}

export function resolveDaisyTheme(preference: ThemePreference, daisyTheme?: string | null): {
  themeName: string
  scheme: ResolvedTheme
} {
  if (daisyTheme) {
    const matched = DAISY_THEMES.find((item) => item.id === daisyTheme)
    if (matched) {
      return { themeName: matched.id, scheme: matched.scheme }
    }
  }
  const resolved = resolveTheme(preference)
  return { themeName: resolved, scheme: resolved }
}

export function applyTheme(preference: ThemePreference, daisyTheme?: string | null): ResolvedTheme {
  const { themeName, scheme } = resolveDaisyTheme(preference, daisyTheme)
  if (typeof document !== 'undefined') {
    const root = document.documentElement
    root.classList.toggle('dark', scheme === 'dark')
    root.dataset.theme = themeName
    root.dataset.themePreference = preference
    root.style.colorScheme = scheme
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]')
    if (meta) {
      meta.content = scheme === 'dark' ? DARK_THEME_COLOR : LIGHT_THEME_COLOR
    }
  }
  return scheme
}

export function nextThemePreference(current: ThemePreference): ThemePreference {
  if (current === 'system') return 'light'
  if (current === 'light') return 'dark'
  return 'system'
}

export function themeLabel(preference: ThemePreference, daisyTheme?: string | null): string {
  if (daisyTheme) {
    const matched = DAISY_THEMES.find((item) => item.id === daisyTheme)
    if (matched) return matched.label
  }
  if (preference === 'light') return '浅色模式'
  if (preference === 'dark') return '深色模式'
  return '跟随系统'
}

export function useTheme() {
  const [preference, setPreferenceState] = useState<ThemePreference>(() => readStoredTheme())
  const [daisyTheme, setDaisyThemeState] = useState<string | null>(() => readStoredDaisyTheme())
  const [resolved, setResolved] = useState<ResolvedTheme>(() => applyTheme(readStoredTheme(), readStoredDaisyTheme()))

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next)
    setDaisyThemeState(null)
    try {
      window.localStorage.setItem(STORAGE_KEY, next)
      window.localStorage.removeItem(DAISY_THEME_STORAGE_KEY)
    } catch {
      // Ignore storage quota or private-mode errors.
    }
    setResolved(applyTheme(next, null))
  }, [])

  const setDaisyTheme = useCallback((themeID: string | null) => {
    const nextTheme = themeID && isDaisyThemeID(themeID) ? themeID : null
    setDaisyThemeState(nextTheme)
    try {
      if (nextTheme) {
        window.localStorage.setItem(DAISY_THEME_STORAGE_KEY, nextTheme)
      } else {
        window.localStorage.removeItem(DAISY_THEME_STORAGE_KEY)
      }
    } catch {
      // Ignore storage quota or private-mode errors.
    }
    setResolved(applyTheme(preference, nextTheme))
  }, [preference])

  const cycleTheme = useCallback(() => {
    setPreference(nextThemePreference(preference))
  }, [preference, setPreference])

  useEffect(() => {
    setResolved(applyTheme(preference, daisyTheme))
    if (daisyTheme || preference !== 'system' || typeof window.matchMedia !== 'function') {
      return
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    const onChange = () => setResolved(applyTheme('system', null))
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [preference, daisyTheme])

  const activeThemeName = resolveDaisyTheme(preference, daisyTheme).themeName

  return {
    preference,
    daisyTheme,
    activeThemeName,
    resolved,
    setPreference,
    setDaisyTheme,
    cycleTheme,
  }
}
