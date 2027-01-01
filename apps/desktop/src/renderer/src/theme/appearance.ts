/**
 * TypeStory 外观状态读取与切换（BSL 1.1）。
 * 不新增 matchMedia 监听、不新增主题解析器：只复用首帧注入的单一解析层
 * （globalThis.__typestoryTheme）与底座既有的颜色主题事件/设置 IPC。
 */
import { useEffect, useState } from 'react'

export type TypeStorySkin = 'paper' | 'ink' | 'classic'
export type TypeStoryMode = 'system' | 'light' | 'dark'
export type TypeStoryResolved = 'light' | 'dark'
const SKINS: readonly TypeStorySkin[] = ['paper', 'ink', 'classic']

type ThemeResolver = NonNullable<Window['__typestoryTheme']>

export const TYLINA_COLOR_THEME_CHANGED_EVENT = 'tylina:color-theme-changed'
export const TYPESTORY_SKIN_CHANGED_EVENT = 'typestory:skin-changed'

function readAppearance(): { skin: TypeStorySkin; mode: TypeStoryMode; resolved: TypeStoryResolved } {
  if (typeof window === 'undefined') return { skin: 'paper', mode: 'system', resolved: 'light' }
  const state = window.__typestoryTheme?.apply()
  const skin: TypeStorySkin =
    state?.skin && (SKINS as readonly string[]).includes(state.skin)
      ? state.skin as TypeStorySkin
      : 'paper'
  const mode = state?.mode === 'light' || state?.mode === 'dark' ? state.mode : 'system'
  const resolved = state?.resolved === 'dark' ? 'dark' : 'light'
  return { skin, mode, resolved }
}

export function useTypeStoryAppearance(): {
  skin: TypeStorySkin
  mode: TypeStoryMode
  resolved: TypeStoryResolved
  setSkin(skin: TypeStorySkin): void
  setMode(mode: TypeStoryMode): void
} {
  const [appearance, setAppearance] = useState(readAppearance)

  useEffect(() => {
    const sync = () => setAppearance(readAppearance())
    window.addEventListener(TYLINA_COLOR_THEME_CHANGED_EVENT, sync)
    window.addEventListener(TYPESTORY_SKIN_CHANGED_EVENT, sync)
    return () => {
      window.removeEventListener(TYLINA_COLOR_THEME_CHANGED_EVENT, sync)
      window.removeEventListener(TYPESTORY_SKIN_CHANGED_EVENT, sync)
    }
  }, [])

  const setSkin = (skin: TypeStorySkin) => {
    const resolver = window.__typestoryTheme
    if (!resolver) return
    try {
      window.localStorage.setItem(resolver.SKIN_KEY, skin)
    } catch {
      // constrained renderer
    }
    resolver.apply()
    window.dispatchEvent(new Event(TYPESTORY_SKIN_CHANGED_EVENT))
  }

  const setMode = (mode: TypeStoryMode) => {
    const resolver = window.__typestoryTheme
    if (!resolver) return
    try {
      window.localStorage.setItem(resolver.MODE_KEY, mode)
    } catch {
      // constrained renderer
    }
    resolver.apply()
    void window.tylina?.editorSettings?.updateColorTheme(mode)
    window.dispatchEvent(new Event(TYPESTORY_SKIN_CHANGED_EVENT))
  }

  return { ...appearance, setSkin, setMode }
}
