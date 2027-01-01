/**
 * TypeStory 首帧无闪注入插件（BSL 1.1）。
 * 把主题解析层单一真源 first-frame.js 原样内联到 <head> 最前，
 * 并把其 SHA-256 哈希加入 CSP script-src，不放松 CSP 到 unsafe-inline。
 */
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

export function createTypeStoryFirstFramePlugin() {
  const sourcePath = resolve('src/renderer/src/theme/first-frame.js')
  return {
    name: 'typestory-first-frame-theme',
    transformIndexHtml(html) {
      const source = readFileSync(sourcePath, 'utf8')
      const hash = createHash('sha256').update(source, 'utf8').digest('base64')
      const inline = `<script>${source}</script>`
      let result = html.replace('<head>', `<head>\n    ${inline}`)
      result = result.replace(
        /script-src 'self' 'wasm-unsafe-eval'/,
        `script-src 'self' 'wasm-unsafe-eval' 'sha256-${hash}'`
      )
      return result
    }
  }
}
