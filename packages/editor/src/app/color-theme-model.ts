import type { ColorThemePreference } from '@tylina/editor-host/editor-settings'

export type ResolvedColorTheme = 'light' | 'dark'

export const TYLINA_COLOR_THEME_CHANGED_EVENT = 'tylina:color-theme-changed'

export function resolveColorTheme(
  preference: ColorThemePreference,
  systemPrefersDark: boolean
): ResolvedColorTheme {
  return preference === 'system' ? (systemPrefersDark ? 'dark' : 'light') : preference
}

export function readSystemPrefersDark(): boolean {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
}

declare global {
  interface Window {
    __typestoryTheme?: {
      MODE_KEY: string
      SKIN_KEY: string
      VALID_MODES: string[]
      VALID_SKINS: string[]
      apply(resolvedOverride?: string): { skin: string; mode: string; resolved: string }
    }
  }
}

export function applyColorTheme(theme: ResolvedColorTheme): void {
  // TypeStory 的单一解析层负责 data-skin × data-mode × data-theme 与 color-scheme；
  // 若首帧脚本已注入，则复用同一个属性写入口，不产生第二套主题状态。
  if (window.__typestoryTheme) {
    window.__typestoryTheme.apply(theme)
  } else {
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
  }
  window.dispatchEvent(new CustomEvent(TYLINA_COLOR_THEME_CHANGED_EVENT, { detail: theme }))
}
