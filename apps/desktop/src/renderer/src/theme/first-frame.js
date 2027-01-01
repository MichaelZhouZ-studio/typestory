/**
 * TypeStory 主题解析层单一真源（BSL 1.1）。
 *
 * 同一份源码以两种方式运行：
 *   1. 由 electron.vite.config.ts 原样内联到 index.html <head>，首帧前打属性，避免白闪；
 *   2. 暴露到 globalThis.__typestoryTheme，供 React 外壳与主进程主题事件复用。
 * 因此系统偏好读取、偏好持久化键与 DOM 属性写入都只有这一处，不产生第二套主题状态。
 */
;(function () {
  const MODE_KEY = 'tylina.colorTheme'
  const SKIN_KEY = 'typestory.skin'
  const VALID_MODES = ['system', 'light', 'dark']
  const VALID_SKINS = ['paper', 'ink', 'classic']

  function readPreference(key, valid, fallback) {
    try {
      const value = window.localStorage.getItem(key)
      return valid.includes(value) ? value : fallback
    } catch {
      return fallback
    }
  }

  function resolve(mode, systemPrefersDark) {
    return mode === 'system' ? (systemPrefersDark ? 'dark' : 'light') : mode
  }

  function apply(resolvedOverride) {
    const mode = readPreference(MODE_KEY, VALID_MODES, 'system')
    const skin = readPreference(SKIN_KEY, VALID_SKINS, 'paper')
    const systemPrefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
    const resolved = VALID_MODES.includes(resolvedOverride)
      ? resolvedOverride
      : resolve(mode, systemPrefersDark)
    const root = document.documentElement
    root.dataset.skin = skin
    root.dataset.mode = mode
    root.dataset.theme = resolved
    root.style.colorScheme = resolved
    return { skin, mode, resolved }
  }

  globalThis.__typestoryTheme = {
    MODE_KEY,
    SKIN_KEY,
    VALID_MODES,
    VALID_SKINS,
    readPreference,
    resolve,
    apply
  }

  apply()
})()
