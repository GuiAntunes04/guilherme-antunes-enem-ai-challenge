export const THEME_STORAGE_KEY = 'enem-prep-theme'

export type ThemePreference = 'light' | 'dark' | 'system'

export type ResolvedTheme = 'light' | 'dark'

export const THEME_META_COLORS: Record<ResolvedTheme, string> = {
  dark: '#171717',
  light: '#f8f8f8',
}

export function isThemePreference(value: string | null): value is ThemePreference {
  return value === 'light' || value === 'dark' || value === 'system'
}

export function readStoredThemePreference(): ThemePreference {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    if (isThemePreference(stored)) return stored
  } catch {
    /* private mode */
  }
  return 'system'
}

export function resolveTheme(preference: ThemePreference): ResolvedTheme {
  if (preference === 'light') return 'light'
  if (preference === 'dark') return 'dark'
  if (typeof window === 'undefined') return 'dark'
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function applyResolvedTheme(resolved: ResolvedTheme): void {
  document.documentElement.setAttribute('data-theme', resolved)
  document.documentElement.style.colorScheme = resolved

  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) {
    meta.setAttribute('content', THEME_META_COLORS[resolved])
  }
}

export type ChartPalette = {
  grid: string
  tick: string
  tickMuted: string
  line: string
  tooltipBg: string
  tooltipBorder: string
  tooltipText: string
  fill: string
}

export const CHART_PALETTES: Record<ResolvedTheme, ChartPalette> = {
  dark: {
    grid: '#2e2e2e',
    tick: '#a3a3a3',
    tickMuted: '#737373',
    line: '#3ecf8e',
    tooltipBg: '#1c1c1c',
    tooltipBorder: '#2e2e2e',
    tooltipText: '#ededed',
    fill: '#3ecf8e',
  },
  light: {
    grid: '#e5e5e5',
    tick: '#737373',
    tickMuted: '#a3a3a3',
    line: '#2bb673',
    tooltipBg: '#ffffff',
    tooltipBorder: '#e5e5e5',
    tooltipText: '#171717',
    fill: '#2bb673',
  },
}
