#!/usr/bin/env node
/**
 * TypeStory 设计系统契约（BSL 1.1）。
 * 挂靠在既有 component.shell-ssr 阶段执行，不新增 verify:all 阶段。
 */
import { createHash } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { readdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const themeDir = join(repoRoot, 'apps/desktop/src/renderer/src/theme')
const shellDir = join(repoRoot, 'apps/desktop/src/renderer/src/shell')
const tokensCss = readFileSync(join(themeDir, 'tokens.css'), 'utf8')
const shellCss = readFileSync(join(shellDir, 'shell.css'), 'utf8')
const shellTsx = readFileSync(join(shellDir, 'ShellSkeleton.tsx'), 'utf8')
const backstageTsx = readFileSync(join(shellDir, 'WordBackstage.tsx'), 'utf8')
const firstFrame = readFileSync(join(themeDir, 'first-frame.js'), 'utf8')
const html = readFileSync(join(repoRoot, 'apps/desktop/src/renderer/index.html'), 'utf8')
const failures = []

function check(ok, message) {
  if (!ok) failures.push(message)
}

// 1. Global 两层 token
for (let i = 0; i < 10; i += 1) check(tokensCss.includes(`--ts-gray-${i}:`), `missing gray step ${i}`)
for (let i = 0; i < 16; i += 1) check(tokensCss.includes(`--ts-brand-${i}:`), `missing brand step ${i}`)
for (let i = 1; i <= 12; i += 1) check(tokensCss.includes(`--ts-space-${i}: ${i * 4}px`), `missing 4px spacing step ${i}`)
for (const token of ['--ts-text-xs', '--ts-text-2xl', '--ts-radius-full', '--ts-shadow-3', '--ts-ease-standard']) {
  check(tokensCss.includes(`${token}:`), `missing global token ${token}`)
}

// 2. Semantic 角色与配对 + 4 组皮肤/外观 + WCAG 对比度
const roles = ['background', 'foreground', 'card', 'popover', 'primary', 'secondary', 'muted', 'accent', 'border', 'ring', 'destructive']
const blocks = new Map()
for (const m of tokensCss.matchAll(/html\[data-skin='(\w+)'\]\[data-theme='(\w+)'\] \{([\s\S]*?)\}/g)) {
  const [, skin, theme, body] = m
  blocks.set(`${skin}/${theme}`, Object.fromEntries([...body.matchAll(/(--ts-[\w-]+):\s*([^;]+);/g)].map(([, k, v]) => [k, v.trim()])))
}
const SKINS = ['paper', 'ink', 'classic']
const MODES = ['system', 'light', 'dark']
check(blocks.size === 6, `expected 6 skin x resolved-theme blocks (3 skins x light/dark), got ${blocks.size}`)
let minContrast = Infinity
for (const skin of SKINS) {
  for (const theme of ['light', 'dark']) {
    const key = `${skin}/${theme}`
    const block = blocks.get(key)
    check(Boolean(block), `missing semantic block ${key}`)
    if (!block) continue
    for (const role of roles) check(typeof block[`--ts-${role}`] === 'string', `${key} missing --ts-${role}`)
    for (const role of ['card', 'popover', 'primary', 'secondary', 'muted', 'accent', 'destructive']) {
      check(typeof block[`--ts-${role}-foreground`] === 'string', `${key} missing --ts-${role}-foreground`)
    }
    const luminance = (hex) => {
      const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
        .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
      return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
    }
    const contrast = (a, b) => {
      const x = luminance(a); const y = luminance(b)
      return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
    }
    const pairs = [
      ['foreground', 'background'],
      ...['card', 'popover', 'primary', 'secondary', 'muted', 'accent', 'destructive']
        .map((role) => [`${role}-foreground`, role]),
      ['muted-foreground', 'background']
    ]
    for (const [fg, bg] of pairs) {
      const ratio = contrast(block[`--ts-${fg}`], block[`--ts-${bg}`])
      minContrast = Math.min(minContrast, ratio)
      check(ratio >= 4.5, `${key} ${fg}/${bg} contrast ${ratio.toFixed(2)} < 4.5`)
    }
  }
}
// 3 skins x 3 modes = 9 combinations all resolvable by the single first-frame resolver
const validSkinsMatch = /VALID_SKINS\s*=\s*\[([^\]]+)\]/.exec(firstFrame)
const validModesMatch = /VALID_MODES\s*=\s*\[([^\]]+)\]/.exec(firstFrame)
const resolvedSkins = (validSkinsMatch?.[1] ?? '').split(',').map((item) => item.trim().replace(/['"]/g, '')).filter(Boolean)
const resolvedModes = (validModesMatch?.[1] ?? '').split(',').map((item) => item.trim().replace(/['"]/g, '')).filter(Boolean)
check(JSON.stringify(resolvedSkins) === JSON.stringify(SKINS), `first-frame VALID_SKINS must be ${SKINS.join(',')}, got ${resolvedSkins.join(',')}`)
check(JSON.stringify(resolvedModes) === JSON.stringify(MODES), `first-frame VALID_MODES must be ${MODES.join(',')}, got ${resolvedModes.join(',')}`)
const appearanceSource = readFileSync(join(themeDir, 'appearance.ts'), 'utf8')
for (const skin of SKINS) {
  check(appearanceSource.includes(`'${skin}'`), `appearance.ts does not accept skin ${skin}`)
  check(backstageTsx.includes(`id: '${skin}'`), `Backstage options skin switch missing ${skin}`)
  check(!shellTsx.includes(`data-testid="ts-skin-${skin}"`), `topbar still exposes skin shortcut ${skin}`)
}
// classic hard-edge Global overrides: radius 0-2px, flat (no blur) shadows, instant states
const classicGlobal = /html\[data-skin='classic'\]\s*\{([\s\S]*?)\}/.exec(tokensCss)
check(Boolean(classicGlobal), 'missing classic Global override block')
if (classicGlobal) {
  const body = classicGlobal[1]
  for (const token of ['--ts-radius-xs', '--ts-radius-sm', '--ts-radius-md', '--ts-radius-lg']) {
    const m = new RegExp(`${token}:\\s*(\\d+)px`).exec(body)
    check(m && Number(m[1]) <= 2, `classic ${token} must be <= 2px`)
  }
  for (const token of ['--ts-shadow-1', '--ts-shadow-2', '--ts-shadow-3']) {
    const m = new RegExp(`${token}:\\s*([^;]+);`).exec(body)
    check(Boolean(m), `classic missing ${token} override`)
    if (m) check(!/\d+px\s+\d+px|blur/.test(m[1]) || /^0 0 0 1px /.test(m[1].trim()),
      `classic ${token} must stay flat (no spread blur): ${m[1].trim()}`)
  }
  check(/--ts-duration-fast:\s*0ms/.test(body), 'classic state transitions must be instant')
}
for (const theme of ['light', 'dark']) {
  const block = blocks.get(`classic/${theme}`)
  if (block) check(block['--ts-shadow-raised'] === 'none', `classic/${theme} raised shadow must be none`)
}
const classicBlocks = [...tokensCss.matchAll(/html\[data-skin='classic'\]\[data-theme='(light|dark)'\]/g)].length
check(classicBlocks === 2, `classic must ship light + dark semantic blocks, got ${classicBlocks}`)

// 3. 组件只消费语义 token
check(!/#[0-9a-fA-F]{3,8}\b|\brgba?\(/.test(shellCss), 'shell.css contains hardcoded color literal')
for (const token of ['--ts-background', '--ts-foreground', '--ts-border-subtle', '--ts-primary', '--ts-ring']) {
  check(shellCss.includes(`var(${token})`), `shell.css does not consume ${token}`)
}
check(tokensCss.includes('--tylina-surface: var(--ts-background)'), 'tokens.css does not bridge --tylina-* variables')

// 4. 主题解析层单一真源 + 首帧脚本 CSP 哈希 + 双独立属性
check(shellTsx.includes('data-skin={appearance.skin}') && shellTsx.includes('data-mode={appearance.mode}'),
  'shell does not expose data-skin x data-mode')
check(!shellTsx.includes('data-testid={`ts-mode-'), 'topbar still exposes mode shortcuts')
check(backstageTsx.includes("id: 'system'") && backstageTsx.includes("id: 'light'") && backstageTsx.includes("id: 'dark'"),
  'Backstage options mode switches missing')
const appearanceTs = readFileSync(join(themeDir, 'appearance.ts'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '')
check(!appearanceTs.includes('matchMedia'), 'appearance.ts must not add a second matchMedia listener')
check((firstFrame.match(/matchMedia/g) ?? []).length === 1, 'first-frame.js must have exactly one matchMedia call')
check(firstFrame.includes('window.localStorage.getItem(key)'), 'first-frame.js missing single preference reader')
const viteConfig = readFileSync(join(repoRoot, 'apps/desktop/electron.vite.config.ts'), 'utf8')
const plugin = readFileSync(join(repoRoot, 'apps/desktop/build-config/type-story-first-frame.mjs'), 'utf8')
check(viteConfig.includes('createTypeStoryFirstFramePlugin()'), 'Vite renderer config missing first-frame plugin')
check(plugin.includes("createHash('sha256').update(source, 'utf8').digest('base64')"), 'first-frame plugin missing CSP sha256 hash')
const hash = createHash('sha256').update(firstFrame, 'utf8').digest('base64')
const builtHtml = join(repoRoot, 'apps/desktop/out/renderer/index.html')
if (existsSync(builtHtml)) {
  const built = readFileSync(builtHtml, 'utf8')
  check(built.includes(`'sha256-${hash}'`), 'built index.html CSP hash does not match first-frame.js')
  check(built.includes(firstFrame), 'built index.html missing first-frame inline script')
} else {
  check(html.includes('src="/src/theme-bootstrap.ts"'), 'source index.html missing theme bootstrap')
}

// 5. 原创品牌图标 + 单一功能图标库
const brandMaster = join(repoRoot, 'apps/desktop/src/renderer/src/assets/brand/type-story-mark.svg')
check(existsSync(brandMaster), 'original brand SVG master missing')
const ico = join(repoRoot, 'resources/brand/type-story.ico')
check(existsSync(ico), 'multi-size Windows icon missing')
if (existsSync(ico)) {
  const buf = readFileSync(ico)
  const count = buf.readUInt16LE(4)
  check(count === 6, `expected 6 ICO payloads, got ${count}`)
}
for (const size of [16, 32, 48, 64, 128, 256]) {
  check(existsSync(join(repoRoot, `resources/brand/type-story-${size}.png`)), `missing brand PNG ${size}`)
}
check(existsSync(join(repoRoot, 'docs/reports/icon-candidates-preview.html')), 'icon candidates preview missing')
check(existsSync(join(repoRoot, 'third_party/lucide/LICENSE')), 'Lucide ISC license missing')
const lucideDir = join(repoRoot, 'apps/desktop/src/renderer/src/assets/icons/lucide')
check(readdirSync(lucideDir).filter((f) => f.endsWith('.svg')).length >= 30, 'Lucide icon set missing')

if (failures.length) {
  console.error('[design-tokens] FAIL')
  for (const f of failures) console.error(`  - ${f}`)
  process.exit(1)
}
console.log(`[design-tokens] PASS blocks=${blocks.size} combos=${SKINS.length * MODES.length} minContrast=${minContrast.toFixed(2)}:1 single-resolver=true csp-hash=true ico=6 brand=original lucide=ISC classic=hard-edge`)
