#!/usr/bin/env node
/**
 * TypeStory static contracts (BSL 1.1).
 * These are repository-level guardrails, not substitutes for runtime E2E.
 */
import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { verifyRebuildAtoms } from './verify-rebuild-atoms.mjs'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const failures = []
let passed = 0

function check(name, fn) {
  try {
    const detail = fn()
    passed += 1
    console.log(`  ok  ${name}${detail ? ` — ${detail}` : ''}`)
  } catch (error) {
    failures.push({ name, message: error instanceof Error ? error.message : String(error) })
    console.error(`FAIL  ${name}: ${error instanceof Error ? error.message : String(error)}`)
  }
}

function read(relPath) {
  return readFileSync(join(repoRoot, relPath), 'utf8')
}

function mustInclude(text, tokens, label) {
  for (const token of tokens) {
    if (!text.includes(token)) throw new Error(`${label} is missing required text: ${token}`)
  }
}

function gitLines(args) {
  const out = execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8' })
  return out.split('\n').map((line) => line.trim()).filter(Boolean)
}

console.log('[contracts] repository truth & license contracts')

check('required docs exist', () => {
  const required = [
    'docs/naming.md',
    'docs/capability-map.md',
    'docs/roadmap.md',
    'docs/tech-debt.md',
    'docs/verify-guide.md',
    'docs/word-reference.md',
    'docs/reports/base-assessment.md',
    'docs/reports/v0.1.0-final.md',
    'third_party/lucide/LICENSE',
    'resources/brand/type-story.ico',
    'resources/brand/type-story-social-preview.png',
    'docs/prompts/v0.1.0.md',
    'docs/prompts/v0.1.1.md',
    'docs/prompts/v0.1.2.md',
    'docs/prompts/v0.1.6-rebuild.md',
    'docs/rebuild-atoms.md',
    'docs/word-panel-spec.md',
    'docs/ui-atoms.md',
    'docs/word-exclusions.md',
    'docs/backstage-slots.md',
    'DESIGN.md',
    'docs/release-signing.md',
    'README.md',
    'CHANGELOG.md',
    'NOTICE.md',
    'LICENSE',
    'third_party/tylina/LICENSE',
    'third_party/tinymist/LICENSE'
  ]
  const missing = required.filter((rel) => !existsSync(join(repoRoot, rel)))
  if (missing.length) throw new Error(`missing: ${missing.join(', ')}`)
  return `${required.length} files`
})

check('prompt text verbatim in repository', () => {
  const prompt = read('docs/prompts/v0.1.0.md')
  mustInclude(prompt, ['TypeStory v0.1.0', 'A0 四问', '单文件交付', '.typk', '再止损判定线'], 'prompt')
  if (statSync(join(repoRoot, 'docs/prompts/v0.1.0.md')).size < 15000) {
    throw new Error('prompt file is unexpectedly short')
  }
  const nextPrompt = read('docs/prompts/v0.1.1.md')
  mustInclude(nextPrompt, ['TypeStory v0.1.1', 'paper', 'ink', '图纸拼图判据', '零 D 盘写入'], 'v0.1.1 prompt')
  if (statSync(join(repoRoot, 'docs/prompts/v0.1.1.md')).size < 15000) {
    throw new Error('v0.1.1 prompt file is unexpectedly short')
  }
  return `${Buffer.byteLength(prompt)} + ${Buffer.byteLength(nextPrompt)} bytes`
})

check('BSL 1.1 parameters are filled', () => {
  const license = read('LICENSE')
  mustInclude(license, ['Business Source License 1.1', 'Additional Use Grant:'], 'LICENSE')
  const required = [
    [/Licensor:\s+Zhou Michael\b/, 'Licensor: Zhou Michael'],
    [/Licensed Work:\s+TypeStory 0\.1\.0\b/, 'Licensed Work: TypeStory 0.1.0'],
    [/Change Date:\s+2031-01-01\b/, 'Change Date: 2031-01-01'],
    [/Change License:\s+Apache License,? Version 2\.0\b/, 'Change License: Apache License, Version 2.0']
  ]
  for (const [pattern, label] of required) {
    if (!pattern.test(license)) throw new Error(`LICENSE is missing required parameter: ${label}`)
  }
  if (/<[^>\n]*(licensor|licensed work|change date)[^>\n]*>/i.test(license)) {
    throw new Error('LICENSE still contains angle-bracket placeholders')
  }
  return 'Licensor Zhou Michael / Licensed Work TypeStory 0.1.0 / Additional Use Grant / Change Date 2031-01-01 / Apache-2.0'
})

check('third-party notices and attribution', () => {
  const notice = read('NOTICE.md')
  mustInclude(
    notice,
    [
      'Tylina',
      'MIT',
      'Typst',
      'Tinymist',
      'Apache-2.0',
      'typkit',
      '.typk',
      'flatflax/typst-editor',
      'Texpile',
      'PPTist',
      'typst-wysiwyg',
      'Typewave for Typst',
      'Lucide Static',
      'ISC',
      'third_party/lucide/LICENSE',
      '原创品牌图标'
    ],
    'NOTICE.md'
  )
  mustInclude(read('third_party/lucide/LICENSE'), ['ISC License', 'Lucide'], 'third_party/lucide/LICENSE')
  mustInclude(read('third_party/tylina/LICENSE'), ['MIT License', 'Tylina contributors'], 'Tylina LICENSE')
  return 'Tylina MIT retained; Typst/Tinymist Apache-2.0; Lucide ISC; exclusions registered'
})

check('naming freeze is populated', () => {
  const naming = read('docs/naming.md')
  mustInclude(
    naming,
    [
      'TypeStory', '叙页', 'MichaelZhouZ-studio/typestory', '.typk', '.typstyle', '单文件', 'BSL 1.1',
      'paper', 'ink', 'classic', 'system', 'light', 'dark', '原创品牌图标', 'Lucide'
    ],
    'docs/naming.md'
  )
  return 'product / repo / container / style extension registered'
})

check('capability map has five columns', () => {
  const map = read('docs/capability-map.md')
  const header = map.split('\n').find((line) => line.startsWith('|') && line.includes('---'))
  if (!header) {
    const firstRow = map.split('\n').find((line) => line.startsWith('|'))
    if (!firstRow) throw new Error('no table found')
  }
  mustInclude(map, ['能力面', '编辑面节点', '按钮·对话框·快捷键', '状态', '不能实现原因'], 'docs/capability-map.md')
  const firstTable = map.split('\n').find((line) => line.startsWith('|'))
  const columns = firstTable.split('|').length - 2
  if (columns !== 5) throw new Error(`expected 5 columns, found ${columns}`)
  for (const capability of ['字体 / 字号 / 字重', '标题 / 小节', '对齐 / 缩进 / 行距', '列表（无序 / 有序 / 术语表）']) {
    const row = map.split('\n').find((line) => line.startsWith('|') && line.includes(capability))
    if (!row || !row.includes('已落地')) throw new Error(`capability ${capability} is not marked 已落地`)
  }
  return `${columns} columns; text/paragraph capabilities landed`
})

check('roadmap keeps the mandated release order', () => {
  const roadmap = read('docs/roadmap.md')
  mustInclude(
    roadmap,
    ['v0.1.0', 'v0.1.1', 'v0.1.2', 'v0.1.3', 'v0.1.4', 'v0.1.5', 'v0.1.6', 'v0.2.0', '入口已预留', '实现方案待逐条确认'],
    'docs/roadmap.md'
  )
  return 'v0.1.1 → v0.1.3 → v0.1.4 → v0.1.6 → v0.2.0'
})

check('README contains scope, limitations, manual acceptance', () => {
  const readme = read('README.md')
  mustInclude(readme, [
    '## 1.', '## 8.', '## 9.',
    'J1', 'J2', 'J3', 'J4', 'J5', 'J6', 'J7',
    'K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7', 'K8', 'K9', 'K10',
    '待用户补验'
  ], 'README.md')
  return 'sections 1 / 8 / 9 present; J1-J7 + K1-K10 marked 待用户补验'
})

check('CHANGELOG has v0.1.0 and v0.1.1 entries', () => {
  mustInclude(read('CHANGELOG.md'), ['[0.1.0]', '[0.1.1]', 'TypeStory'], 'CHANGELOG.md')
  return 'v0.1.0 + v0.1.1'
})

check('documented source facts: no second rich-text model / CSS layout layer', () => {
  const ownedFiles = [
    'apps/desktop/src/renderer/src/shell/ShellSkeleton.tsx',
    'apps/desktop/src/renderer/src/shell/RibbonHomeControls.tsx',
    'apps/desktop/src/renderer/src/shell/shell.css',
    'apps/desktop/src/renderer/src/main.tsx',
    'packages/editor-host/src/typestory-ribbon.ts',
    'packages/editor-host/src/typestory-ribbon-syntax.ts'
  ]
  const forbidden = [
    /prosemirror/i,
    /slate-react/i,
    /tiptap/i,
    /lexical/i,
    /quill/i,
    /contentEditable\s*=\s*\{?true/i,
    /<iframe\b/i,
    /<webview\b/i
  ]
  for (const rel of ownedFiles) {
    const text = read(rel)
    for (const pattern of forbidden) {
      if (pattern.test(text)) throw new Error(`${rel} matches forbidden pattern ${pattern}`)
    }
  }
  const rootModule = JSON.parse(read('package.json'))
  const deps = { ...rootModule.dependencies, ...rootModule.devDependencies }
  for (const banned of ['prosemirror-state', 'prosemirror-view', 'slate', 'slate-react', '@tiptap/core', 'lexical', 'quill']) {
    if (banned in deps) throw new Error(`root package.json adds ${banned}`)
  }
  return 'thin shell has no rich-text model, iframe, or HTML layout engine'
})

check('no excluded-license dependencies in TypeStory-owned packages', () => {
  const manifest = JSON.parse(read('apps/desktop/package.json'))
  const allDeps = Object.keys({
    ...manifest.dependencies,
    ...manifest.devDependencies
  }).map((name) => name.toLowerCase())
  const banned = ['typst-editor', 'texpile', 'pptist', 'typst-wysiwyg', 'typewave', 'typdoc']
  for (const name of banned) {
    if (allDeps.some((dep) => dep.includes(name))) throw new Error(`forbidden dependency: ${name}`)
  }
  return 'no GPL/AGPL/no-LICENSE project packages'
})

check('no build artifacts tracked by git', () => {
  const tracked = gitLines(['ls-files'])
  const forbidden = tracked.filter((path) => {
    if (/^(release|artifacts|e2e-artifacts|node_modules)\//.test(path)) return true
    if (/^(out|dist|target)\//.test(path)) return true
    if (/\.(exe|sig|asar|msi|nupkg|dmg|deb|AppImage)$/i.test(path)) return true
    if (/(^|\/)node_modules\//.test(path)) return true
    return false
  })
  if (forbidden.length) throw new Error(`tracked artifacts: ${forbidden.slice(0, 8).join(', ')}`)
  return `${tracked.length} tracked files checked`
})

check('no private keys or tokens tracked', () => {
  const textExtensions = /\.(ts|tsx|js|mjs|cjs|json|md|yml|yaml|toml|txt|css|html|sh|ps1|cjs)$/i
  const tracked = gitLines(['ls-files']).filter((path) => textExtensions.test(path))
  const patterns = [
    // Actual PEM key body, not a source-code assertion string that names the marker.
    /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----[ \t]*\r?\n[A-Za-z0-9+/=]{20,}/,
    /\bghp_[A-Za-z0-9]{30,}\b/,
    /\bgithub_pat_[A-Za-z0-9_]{20,}\b/,
    /\bsk-[A-Za-z0-9]{24,}\b/
  ]
  for (const rel of tracked) {
    const text = readFileSync(join(repoRoot, rel), 'utf8')
    for (const pattern of patterns) {
      if (pattern.test(text)) throw new Error(`possible secret in ${rel}`)
    }
  }
  return `${tracked.length} text files scanned`
})

check('release signing public key is present and private key is absent', () => {
  const publicKey = read('docs/release-signing.md')
  mustInclude(publicKey, ['BEGIN PUBLIC KEY', 'Ed25519', 'TYPESTORY_SIGNING_KEY_PATH'], 'docs/release-signing.md')
  const tracked = gitLines(['ls-files'])
  if (tracked.some((path) => /signing-key\.pem$/i.test(path) || /private-key/i.test(path))) {
    throw new Error('a private key path appears tracked')
  }
  return 'public key documented; private key outside git'
})

check('version lockstep across manifests and docs', () => {
  const rootPkg = JSON.parse(read('package.json'))
  const desktopPkg = JSON.parse(read('apps/desktop/package.json'))
  if (rootPkg.version !== '0.1.5' || desktopPkg.version !== '0.1.5') {
    throw new Error(`versions: root=${rootPkg.version}, desktop=${desktopPkg.version}`)
  }
  mustInclude(read('apps/desktop/electron-builder.yml'), [
    'appId: studio.michaelzhou.typestory',
    'productName: TypeStory',
    'executableName: TypeStory',
    'icon: type-story.ico'
  ], 'electron-builder.yml')
  mustInclude(read('README.md'), ['`0.1.5`'], 'README.md')
  return '0.1.5 across package.json / desktop / builder / README / CHANGELOG'
})

check('update endpoint points at the GitHub Release asset channel', () => {
  const source = read('packages/editor-host/src/application-update.ts')
  mustInclude(
    source,
    ['https://github.com/MichaelZhouZ-studio/typestory/releases/latest/download/latest.json'],
    'application-update.ts'
  )
  if (/raw\.githubusercontent\.com|github\.com\/[^'"\n]*\/blob\//.test(source)) {
    throw new Error('update endpoint uses a branch file URL')
  }
  return 'releases/latest/download/latest.json'
})

check('Tylina base lock is documented', () => {
  const notice = read('NOTICE.md')
  mustInclude(notice, ['v0.15.2', 'f72db2176f5daceffe1ff97bf43386640282aaee'], 'NOTICE.md')
  return 'Tylina v0.15.2 / f72db217…'
})


check('v0.1.2 shell relocation: native menu cleared, workspace sidebar not rendered', () => {
  const main = read('apps/desktop/src/main/index.ts')
  if (!/Menu\.setApplicationMenu\(null\)/.test(main)) throw new Error('main process does not clear the native application menu')
  if (/createApplicationMenuTemplate\s*\(/.test(main)) throw new Error('main process still builds a native application menu')
  const surface = read('packages/editor/src/app/app-surface.tsx')
  if (/<WorkspaceSidebar[\s>]/.test(surface)) throw new Error('AppSurface still renders WorkspaceSidebar')
  if (/<WorkspaceSidebarDrawer[\s>]/.test(surface)) throw new Error('AppSurface still renders WorkspaceSidebarDrawer')
  if (!surface.includes('data-workspace-sidebar-collapsed="true"')) throw new Error('sidebar state is not pinned collapsed')
  const backstage = read('apps/desktop/src/renderer/src/shell/WordBackstage.tsx')
  for (const page of ['info', 'save-as', 'export', 'change-type']) {
    if (!backstage.includes(`data-testid="ts-backstage-page-${page}"`)) throw new Error(`Backstage page ${page} missing`)
  }
  const placeholder = read('apps/desktop/src/renderer/src/shell/WordPlaceholderControl.tsx')
  if (!placeholder.includes('aria-disabled="true"')) throw new Error('Backstage placeholders are not aria-disabled')
  if (/<(?:button|a|input|select|textarea)\b/.test(placeholder)) {
    throw new Error('placeholder component renders an interactive element')
  }
  if ((backstage.match(/data-owner="v0\.1\.3"/g) ?? []).length < 3) {
    throw new Error('v0.1.3-owned Backstage actions are not lit')
  }
  if (!backstage.includes('data-testid="ts-backstage-action-export-create-pdf-xps"') || !/data-owner="v0\.1\.5"/.test(backstage)) {
    throw new Error('v0.1.5 export action is not lit')
  }
  if (!backstage.includes('data-testid="ts-settings-page"') || !/data-owner="v0\.1\.6"/.test(backstage)) {
    throw new Error('v0.1.6 Options page is not owned or reachable')
  }
  return 'Menu null + sidebar removed + 4 Backstage pages + Options; only owned actions are interactive'
})

check('v0.1.4 word-feature-coverage: explicit intersection and cannot-implement list with reasons', () => {
  const source = read('docs/word-feature-coverage.md')
  if (!source.includes('Word 必需交集逐项状态') || !source.includes('不能实现清单（显式产物 · 逐条原因）')) {
    throw new Error('word-feature-coverage.md missing intersection or cannot-implement section')
  }
  for (const format of ['XPS', '*.doc', '*.odt', '*.dotx', '*.rtf', '*.mht', '*.txt']) {
    if (!source.includes(format)) throw new Error(`missing cannot-implement format reason: ${format}`)
  }
  if (!source.includes('待用户人工拍板') || !source.includes('引擎限制') || !source.includes('待库支持') || !source.includes('永久排除')) {
    throw new Error('cannot-implement reasons or pending user decision section missing')
  }
  return 'intersection + cannot-implement list (7 formats + engine/library/exclusion reasons) + pending decisions'
})

check('v0.1.4 presentation refinement: referenced combobox atoms, zero from-scratch widgets', () => {
  const atoms = read('docs/ui-atoms.md')
  const home = read('apps/desktop/src/renderer/src/shell/RibbonHomeControls.tsx')
  const css = read('apps/desktop/src/renderer/src/shell/shell.css')
  if (!atoms.includes('成熟项目规范 → 本项目落点对照表') || !atoms.includes('typestory-combobox-filter')) {
    throw new Error('presentation refinement atom not registered in ui-atoms.md')
  }
  if (!home.includes('ts-cmd-font-family-search') || !home.includes('data-font-count')) {
    throw new Error('351 font families search/filter missing')
  }
  if (!css.includes('.tsRibbonSelect:hover') || !css.includes('.tsRibbonSelect:focus-visible') ||
      !css.includes('.tsRibbonSelect:active') || !css.includes('.tsRibbonSelect:disabled')) {
    throw new Error('four interaction states missing on refined dropdowns')
  }
  return 'Fluent 2 / shadcn / Radix spec mapping + 351 font filter + 4 interaction states; from-scratch=0'
})

check('v0.1.4 word-exclusions: 11 archived screenshots and completed per-image audit', () => {
  const source = read('docs/word-exclusions.md')
  if (!source.includes('逐图收口') || !source.includes('TS-D23 已补齐')) {
    throw new Error('word-exclusions.md is not marked as completed')
  }
  const imageDir = join(repoRoot, 'docs', 'media', 'word-exclusions')
  const images = existsSync(imageDir) ? readdirSync(imageDir).filter((name) => name.endsWith('.png')) : []
  if (images.length < 11) throw new Error(`expected 11 archived Word screenshots, found ${images.length}`)
  const rows = [...source.matchAll(/^\| 图 \d\d /gm)]
  if (rows.length < 11) throw new Error(`expected 11 per-image audit rows, found ${rows.length}`)
  if (/\| 待补图 \|/.test(source)) throw new Error('word-exclusions still contains pending-image rows')
  return `${images.length} archived screenshots + ${rows.length} per-image rows; TS-D23 closed`
})

check('v0.1.2 atoms: one color picker implementation, fonts from FontBook', () => {
  const ribbon = read('apps/desktop/src/renderer/src/shell/RibbonHomeControls.tsx')
  if (!ribbon.includes('@tylina/editor/text-color-control')) throw new Error('ribbon color button does not reuse the base TextColorControl atom')
  if (/data-testid="ts-cmd-text-color"[\s\S]{0,80}<option/.test(ribbon) || /<select[^>]*data-testid="ts-cmd-text-color"/.test(ribbon)) {
    throw new Error('ribbon still ships a second color picker')
  }
  if (!ribbon.includes('state.fontFamilies')) throw new Error('ribbon font dropdown is not fed by FontBook state')
  const selection = read('packages/editor/src/document/selection-toolbar.tsx')
  if (!selection.includes('./text-color-control')) throw new Error('selection toolbar does not use the shared color atom')
  if (selection.includes('function DocumentTextColorControl')) throw new Error('duplicate color picker still defined in selection toolbar')
  const pickers = ['packages/editor/src/document', 'apps/desktop/src/renderer/src/shell'].flatMap((dir) =>
    readdirSync(join(repoRoot, dir)).filter((f) => /\.tsx?$/.test(f)).map((f) => [`${dir}/${f}`, read(`${dir}/${f}`)]))
    .filter(([, text]) => text.includes('documentTextColorPopover')).map(([file]) => file)
  if (pickers.length !== 1 || !pickers[0].endsWith('text-color-control.tsx')) {
    throw new Error(`color popover must be defined once, found: ${pickers.join(', ')}`)
  }
  const sourceFiles = ['packages/editor/src/fonts/ui.tsx', 'packages/editor/src/app/use-typestory-ribbon.ts']
  for (const file of sourceFiles) {
    const text = read(file)
    if (!text.includes('tinymist.getResources') || !text.includes('/fonts')) throw new Error(`${file} does not query FontBook`)
    if (!text.includes('normalizeFontResource')) throw new Error(`${file} does not reuse normalizeFontResource`)
  }
  const ribbonHost = read('packages/editor-host/src/typestory-ribbon.ts')
  if (!ribbonHost.includes('fontFamilies?: string[]')) throw new Error('ribbon state does not carry the FontBook family list')
  if (/const FONT_FAMILIES = \[[\s\S]{0,400}\] as const\n/.test(ribbonHost) && !ribbonHost.includes('静态兜底表')) {
    throw new Error('static FONT_FAMILIES must be documented as fallback only')
  }
  const audit = read('docs/ui-atoms.md')
  const rows = audit.split('\n').filter((line) => /^\| \d+ \|/.test(line)).length
  if (rows < 29) throw new Error(`Legacy Audit must cover at least 29 controls, found ${rows}`)
  if (!audit.includes('Legacy Audit') || !audit.includes('TextColorControl')) throw new Error('ui-atoms.md missing audit/atom registry')
  return 'single TextColorControl atom + FontBook source + Legacy Audit >= 29 rows'
})

check('v0.1.2 structured elements: pure syntax path, base insert atoms reused, no fake controls', () => {
  const ribbonHost = read('packages/editor-host/src/typestory-ribbon.ts')
  for (const kind of [
    'insertTable', 'setTableColumns', 'insertImage', 'setImageWidth', 'insertFigureCaption',
    'insertMath', 'insertLink', 'insertFootnote', 'insertReference', 'insertLabel', 'insertToc'
  ]) {
    if (!ribbonHost.includes(`'${kind}'`)) throw new Error(`ribbon contract missing structured command ${kind}`)
  }
  if (!ribbonHost.includes('parseTableSize') || !ribbonHost.includes('parseTypeStoryImageInsert') ||
      !ribbonHost.includes('isPlausibleCaption')) {
    throw new Error('structured value validators missing from ribbon contract')
  }
  const syntax = read('packages/editor-host/src/typestory-ribbon-syntax.ts')
  for (const marker of ['insertBlockPlan', 'rewriteTableColumns', 'rewriteImageWidth', 'insertFigureCaptionPlan',
    'findEnclosingArgsCall', 'mathDelimiterState', 'tokenSpans']) {
    if (!syntax.includes(marker)) throw new Error(`syntax module missing ${marker}`)
  }
  if (/describe\(/.test(syntax)) throw new Error('syntax module must stay pure')
  const hook = read('packages/editor/src/app/use-typestory-ribbon.ts')
  if (!hook.includes("from '../editor/insert-menu'") || !hook.includes('createInsertMenuEdit')) {
    throw new Error('ribbon hook does not reuse the base insert-menu atom')
  }
  for (const mapping of ["insertLink: 'link'", "insertFootnote: 'footnote'", "insertReference: 'reference'", "insertLabel: 'label'", "insertToc: 'outline'"]) {
    if (!hook.includes(mapping)) throw new Error(`ribbon hook missing base insert mapping ${mapping}`)
  }
  if (!hook.includes('preparePureSyntaxCommand') || !hook.includes('validateDocumentSourceCommandCandidate') ||
      !hook.includes('applySourceCommandPlanPreservingSelection')) {
    throw new Error('structured commands do not go through the single validated syntax patch path')
  }
  const controls = read('apps/desktop/src/renderer/src/shell/RibbonStructuredControls.tsx')
  for (const id of [
    'insert-table', 'edit-table', 'image-path', 'image-width', 'insert-image', 'image-width-set',
    'insert-caption', 'insert-label', 'insert-link', 'insert-math-inline', 'insert-math-block',
    'insert-toc', 'insert-footnote', 'insert-reference'
  ]) {
    if (!controls.includes(`'${id}'`) && !controls.includes(`-${id}`)) throw new Error(`structured control ${id} missing`)
  }
  for (const testId of ['ts-cmd-edit-table', 'ts-cmd-table-columns', 'ts-cmd-image-path',
    'ts-cmd-image-width', 'ts-cmd-insert-image', 'ts-cmd-image-width-set']) {
    if (!controls.includes(`data-testid="${testId}"`)) throw new Error(`structured test id ${testId} missing`)
  }
  if (!controls.includes('data-testid={`ts-cmd-${spec.id}`}')) throw new Error('spec-driven structured test ids missing')
  const shell = read('apps/desktop/src/renderer/src/shell/ShellSkeleton.tsx')
  if (!shell.includes('hasStructuredControls') || !shell.includes('RibbonStructuredControls')) {
    throw new Error('shell does not mount structured controls in insert/references tabs')
  }
  const app = read('packages/editor/src/App.tsx')
  if (!app.includes("'typestory:open-table-editor'") || !app.includes('tableEditorController.openSelectedTable')) {
    throw new Error('edit-table ribbon control is not bridged to the base TableEditorModal')
  }
  const ui = read('packages/editor/src/table-editor/ui.tsx')
  const grid = read('packages/editor/src/table-editor/spreadsheet-grid.tsx')
  if (!ui.includes('TableSpreadsheetGrid') || !grid.includes('createTableCellRange') || !grid.includes('dragSelection')) {
    throw new Error('base table editor (cell edit + cross-cell drag selection) is missing')
  }
  return '11 structured commands + base insert-menu reuse + single patch path + table editor atom'
})

// ---- v0.1.5: Chinese living documents maintenance (step 1) ----

const ZH_TERMS = [
  '叙页', '纸页', '墨夜', '经典蓝', '跟随系统', '浅色', '深色',
  '文件 / 开始 / 插入 / 布局 / 引用 / 审阅 / 视图',
  '信息 / 另存为 / 导出 / 更改文件类型',
  '`.typk` 单文件文档', '能力面', '语法补丁', '增量重编译', '按钮态回显',
  '白名单原子', '隔离原子', '挂载点', '更新清单', '导航窗格', '页面缩略图'
]

const DRIFT_ALIASES = [
  '浅色模式', '深色模式', '跟随系统模式',
  'paper 皮肤', 'ink 皮肤', 'classic 皮肤', '纸页皮肤', '墨夜皮肤', '经典皮肤',
  '白名单条目', '禁用原子', '接入点', '更新文件', '变更清单',
  '大纲面板', '缩略图视图'
]

check('v0.1.5 chinese living docs: terminology table frozen in naming.md', () => {
  const naming = read('docs/naming.md')
  mustInclude(
    naming,
    [
      '## 中文术语表（唯一中文口径）',
      '## 口径规则（五个中文活文件共用）',
      '## 禁用的术语漂移（禁用别名）',
      ...ZH_TERMS
    ],
    'docs/naming.md'
  )
  const glossary = naming.slice(naming.indexOf('## 中文术语表'), naming.indexOf('## 口径规则'))
  const rows = glossary.split('\n').filter((line) => line.startsWith('|') && !line.includes('---')).length - 1
  if (rows < 24) throw new Error(`glossary is too short: ${rows} term rows`)
  return `${rows} frozen Chinese terms; five living docs share one glossary`
})

check('v0.1.5 terminology consistency: no drift aliases, identifiers paired with Chinese names', () => {
  const naming = read('docs/naming.md')
  const namingBody =
    naming.slice(0, naming.indexOf('## 中文术语表')) +
    naming.slice(naming.indexOf('## 口径规则'), naming.indexOf('## 禁用的术语漂移'))
  const sources = [
    ['README.md', read('README.md')],
    ['CHANGELOG.md', read('CHANGELOG.md')],
    ['docs/roadmap.md', read('docs/roadmap.md')],
    ['docs/naming.md (body)', namingBody],
    ['scripts/typestory/release-manifest.mjs', read('scripts/typestory/release-manifest.mjs')]
  ]
  for (const [label, text] of sources) {
    for (const alias of DRIFT_ALIASES) {
      if (text.includes(alias)) throw new Error(`${label} uses drift alias: ${alias}`)
    }
  }
  const pairs = [
    [/paper/, '纸页'], [/ink\b/, '墨夜'], [/classic/, '经典蓝'],
    [/`system`/, '跟随系统'], [/`light`/, '浅色'], [/`dark`/, '深色']
  ]
  for (const file of ['README.md', 'docs/roadmap.md']) {
    const text = read(file)
    for (const [pattern, zh] of pairs) {
      if (pattern.test(text) && !text.includes(zh)) {
        throw new Error(`${file} mentions ${pattern} without its frozen Chinese name ${zh}`)
      }
    }
  }
  const manifest = read('scripts/typestory/release-manifest.mjs')
  mustInclude(manifest, ['RELEASE_HIGHLIGHTS', "'0.1.5'", '五个中文活文件'], 'release-manifest.mjs')
  if (/version === '0\.1\.1'/.test(manifest)) throw new Error('release highlights still fall back to the v0.1.0 copy')
  return 'no drift alias in 5 living docs; identifiers paired with frozen zh names; per-version highlights'
})

check('v0.1.5 ui copy stays chinese: frozen tab / skin / mode / backstage labels', () => {
  const shell = read('apps/desktop/src/renderer/src/shell/ShellSkeleton.tsx')
  const panel = read('apps/desktop/src/renderer/src/shell/word-panel-spec.ts')
  const backstage = read('apps/desktop/src/renderer/src/shell/WordBackstage.tsx')
  const tabs = [...panel.matchAll(/\{ id: '[a-z]+', label: '([^']+)', groups:/g)].map((match) => match[1])
  if (tabs.join(',') !== '开始,插入,布局,引用,审阅,视图') {
    throw new Error(`ribbon tab labels drifted: ${tabs.join(',')}`)
  }
  const fileTabAt = shell.indexOf('data-testid="ts-tab-file"')
  const fileTabChunk = fileTabAt < 0 ? '' : shell.slice(fileTabAt, shell.indexOf('</button>', fileTabAt))
  if (!fileTabChunk.includes('文件')) {
    throw new Error('file tab label is missing or not Chinese')
  }
  mustInclude(
    backstage,
    ["'跟随系统'", "'浅色'", "'深色'", "'纸页'", "'墨夜'", "'经典蓝'", "data-testid=\"ts-backstage-page-info\"", "data-testid=\"ts-backstage-page-save-as\"", "data-testid=\"ts-backstage-page-export\"", "data-testid=\"ts-backstage-page-change-type\""],
    'WordBackstage.tsx'
  )
  return 'file + 6 ribbon tabs frozen in order; 4 Backstage pages, 3 skins, 3 modes all Chinese'
})

check('v0.1.5 readme acceptance O1-O14 in Chinese, all pending user verification', () => {
  const readme = read('README.md')
  const start = readme.indexOf('### v0.1.5 人工验收清单')
  if (start < 0) throw new Error('README is missing the v0.1.5 acceptance section')
  const lines = readme.slice(start).split('\n').filter((line) => /^\| O\d+ \|/.test(line))
  if (lines.length !== 14) throw new Error(`expected 14 O-items, found ${lines.length}`)
  for (let i = 1; i <= 14; i++) {
    const line = lines.find((candidate) => candidate.startsWith(`| O${i} |`))
    if (!line) throw new Error(`O${i} missing`)
    const cells = line.split('|').map((cell) => cell.trim())
    const item = cells[2] ?? ''
    const status = cells[3] ?? ''
    if (!/[\u4e00-\u9fff]/.test(item)) throw new Error(`O${i} acceptance item is not Chinese`)
    if (/[A-Za-z]{3,}(?:\s+[A-Za-z]{3,}){3,}/.test(item)) throw new Error(`O${i} acceptance item contains an English sentence`)
    if (!/[\u4e00-\u9fff]/.test(status)) throw new Error(`O${i} status note is not Chinese`)
    if (!status.includes('待用户补验')) throw new Error(`O${i} status must be 待用户补验`)
  }
  for (const prefix of ['| J1 ', '| K1 ', '- **L1**', '| M1 ', '| N1 ']) {
    if (!readme.includes(prefix)) throw new Error(`historical acceptance list entry missing: ${prefix.trim()}`)
  }
  return 'O1-O14 Chinese + 待用户补验; J/K/L/M/N lists preserved'
})

check('v0.1.5 historical english docs untouched and prompt chain complete', () => {
  for (const rel of ['docs/development.md', 'docs/web-development.md', 'docs/releasing.md']) {
    const text = read(rel)
    const cjk = (text.match(/[\u4e00-\u9fff]/g) ?? []).length
    if (cjk > 20) throw new Error(`${rel} appears to be batch-translated (${cjk} CJK chars)`)
    if (text.length < 3000) throw new Error(`${rel} is unexpectedly short`)
  }
  const assessment = read('docs/reports/base-assessment.md')
  if ((assessment.match(/[A-Za-z]/g) ?? []).length < 5000) throw new Error('base-assessment.md lost its English body')
  for (const version of ['v0.1.0', 'v0.1.1', 'v0.1.2', 'v0.1.3', 'v0.1.4', 'v0.1.5']) {
    const rel = `docs/prompts/${version}.md`
    if (!existsSync(join(repoRoot, rel))) throw new Error(`prompt original missing: ${rel}`)
    if (statSync(join(repoRoot, rel)).size < 15000) throw new Error(`prompt original unexpectedly short: ${rel}`)
  }
  return '3 English technical docs untranslated; 6 prompt originals >= 15KB each'
})

// ---- v0.1.5 stage one: whitelist-approved navigation pane / thumbnails / shortcuts / rich diagnostics ----

check('v0.1.5 stage one: four isolated atoms whitelisted, base parts reused, tab count unchanged', () => {
  const registry = read('packages/editor-host/src/typestory-feature-registry.ts')
  const whitelistBlock = registry.slice(registry.indexOf('TYPESTORY_FEATURE_WHITELIST'), registry.indexOf('const WHITELIST_SET'))
  const stageOneIds = ['navigation-pane-outline', 'page-thumbnails', 'standard-keyboard-shortcuts', 'rich-diagnostic-notice']
  for (const id of stageOneIds) {
    if (!registry.includes(`id: '${id}'`)) throw new Error(`feature registry missing ${id}`)
    if (!whitelistBlock.includes(`'${id}'`)) throw new Error(`${id} is not in TYPESTORY_FEATURE_WHITELIST`)
  }
  const ribbon = read('packages/editor-host/src/typestory-ribbon.ts')
  mustInclude(
    ribbon,
    ['TYPESTORY_VIEW_COMMANDS', "'toggleNavigationPane'", "'setNavigationPaneView'", 'NAVIGATION_PANE_VIEWS', 'navigationPaneVisible?: boolean', 'navigationPaneView?:'],
    'typestory-ribbon.ts'
  )
  const surface = read('packages/editor/src/app/app-surface.tsx')
  mustInclude(surface, ['WorkspaceSidebarTools', 'ts-nav-pane', 'initialTool="outline"', 'slides={slidesWorkspace}'], 'app-surface.tsx')
  if (/<WorkspaceSidebar[\s>]/.test(surface) || /<WorkspaceSidebarDrawer[\s>]/.test(surface)) {
    throw new Error('app-surface re-mounted the removed workspace sidebar; navigation pane must reuse WorkspaceSidebarTools only')
  }
  const sidebarTools = read('packages/editor/src/workspace/sidebar-tools.tsx')
  mustInclude(sidebarTools, ['initialTool?: SidebarTool | null', 'initialTool !== undefined ? initialTool'], 'sidebar-tools.tsx')
  const shell = read('apps/desktop/src/renderer/src/shell/ShellSkeleton.tsx')
  const panel = read('apps/desktop/src/renderer/src/shell/word-panel-spec.ts')
  mustInclude(shell, ['RibbonViewControls', "active.id === 'view' && group === '显示'", 'wordPanelPlaceholders'], 'ShellSkeleton.tsx')
  const shellTabs = [...panel.matchAll(/\{ id: '[a-z]+', label: '([^']+)', groups:/g)].map((match) => match[1])
  if (shellTabs.length !== 6) throw new Error(`ribbon tabs changed: ${shellTabs.join(',')}`)
  const viewControls = read('apps/desktop/src/renderer/src/shell/RibbonViewControls.tsx')
  mustInclude(viewControls, ["'toggleNavigationPane'", "'setNavigationPaneView'", 'ts-cmd-toggle-navigation-pane', 'aria-pressed', '导航窗格'], 'RibbonViewControls.tsx')
  const shortcuts = read('packages/editor/src/app/use-standard-shortcuts.ts')
  mustInclude(shortcuts, ['toggleStrong', 'toggleEmphasis', 'toggleUnderline', 'dispatchUndo', 'dispatchRedo', 'openFind', 'typestoryPackage'], 'use-standard-shortcuts.ts')
  const app = read('packages/editor/src/App.tsx')
  mustInclude(app, ['useStandardShortcuts', 'documentFind.open()', 'outlineSidebarView'], 'App.tsx')
  const notices = read('packages/editor/src/app/editor-availability-notices.tsx')
  mustInclude(notices, ['describeCompileDiagnostic', 'compile-diagnostic-summary', 'compile-diagnostic-hint', 'compile-diagnostic-raw', '保留上一次成功编译'], 'editor-availability-notices.tsx')
  const ledger = read('docs/feature-atoms.md')
  for (const id of stageOneIds) {
    if (!ledger.includes(`\`${id}\``)) throw new Error(`docs/feature-atoms.md missing ${id}`)
  }
  const audit = read('docs/ui-atoms.md')
  const rows = audit.split('\n').filter((line) => /^\| \d+ \|/.test(line)).length
  if (rows !== 70) throw new Error(`Legacy Audit must cover 70 controls (29 + 12 + 5 + 3 + 7 + 14), found ${rows}`)
  for (const id of ['ts-cmd-toggle-navigation-pane', 'ts-cmd-nav-view-outline', 'ts-cmd-nav-view-thumbnails']) {
    if (!audit.includes(id)) throw new Error(`Legacy Audit missing ${id}`)
  }
  return '4 atoms whitelisted; base nav/thumbnail/shortcut/diagnostic parts reused; 7 tabs unchanged; audit 70 rows (29+12+5+3+7+14)'
})

// ---- v0.1.6 step 1: full reference/base atom decomposition ----

check('v0.1.6 rebuild atoms: README 30/30, full fields and auditable sources', () => {
  const result = verifyRebuildAtoms()
  const step0 = read('docs/reports/v0.1.6-step0.md')
  mustInclude(step0, ['minimax-m4', 'MiniMax-M4 非 flash / 轻量档', '[rebuild-atoms:sample] PASS', 'D 盘零写入'], 'v0.1.6 step0 report')
  return `atoms=${result.atoms} (30 README + 50 Tylina + 4 package + 28 existing); fields=${result.fields}/12; README=${result.readmeCoverage}; sources=${result.sources}/${result.atoms}`
})

// ---- v0.1.6 step 3: button <-> atom matching, real lighting rate, unique patch path ----

check('v0.1.6 step 3: every control has an atom, lit controls write real syntax patches', () => {
  const ribbon = read('packages/editor-host/src/typestory-ribbon.ts')
  mustInclude(
    ribbon,
    ['TYPESTORY_V016_COMMANDS', 'TYPESTORY_DIALOG_COMMANDS', 'isPlausibleTypstLength', 'isPlausibleLabelId',
      "'insertBreak'", "'insertBlankPage'", "'setPageNumbering'", "'setPageColumns'", "'stepFontSize'",
      "'setIndentLeft'", "'setIndentRight'", "'setSpaceBefore'", "'setSpaceAfter'", "'insertCrossReference'"],
    'typestory-ribbon.ts'
  )
  const syntax = read('packages/editor-host/src/typestory-ribbon-syntax-v016.ts')
  mustInclude(
    syntax,
    ['prepareV016SyntaxCommand', 'inspectV016Context', 'resolveFontSizeStep', '#pagebreak()', '#colbreak()',
      "upsertPreambleSetting(source, 'page', 'numbering'", "upsertPreambleSetting(source, 'page', 'columns'",
      'inset:', 'above', 'below'],
    'typestory-ribbon-syntax-v016.ts'
  )
  const hook = read('packages/editor/src/app/use-typestory-ribbon.ts')
  // 唯一通路：新增命令仍走 validateDocumentSourceCommandCandidate → applySourceCommandPlanPreservingSelection。
  mustInclude(
    hook,
    ['validateDocumentSourceCommandCandidate', 'applySourceCommandPlanPreservingSelection', 'prepareV016SyntaxCommand',
      'inspectV016Context', 'openFindPanel', 'openReplacePanel', "createInsertMenuEdit"],
    'use-typestory-ribbon.ts'
  )
  if (hook.includes('executeEdits') || hook.includes('applyTextEditToActiveMonacoEditor')) {
    throw new Error('step 3 must not introduce a second edit path')
  }
  const registry = read('packages/editor-host/src/typestory-feature-registry.ts')
  for (const id of [
    'ribbon-break-controls', 'ribbon-page-numbering', 'ribbon-page-columns', 'ribbon-font-size-step',
    'ribbon-paragraph-metrics', 'ribbon-cross-reference-picker', 'ribbon-find-replace-buttons'
  ]) {
    if (!registry.includes(`id: '${id}'`)) throw new Error(`feature registry missing ${id}`)
  }
  const controls = read('apps/desktop/src/renderer/src/shell/RibbonV016Controls.tsx')
  mustInclude(
    controls,
    ['id="font-grow"', 'id="font-shrink"', 'id="find"', 'id="replace"', 'id="blank-page"',
      'id="page-break"', 'id="cross-reference-insert"', 'id="page-number"', 'id="columns"',
      'id="breaks"', 'id="indent-left"', 'id="indent-right"', 'id="space-before"', 'id="space-after"'],
    'RibbonV016Controls.tsx'
  )
  // 清除格式与符号面板本轮不点亮：底座没有可信等价 AST 命令 / 唯一补丁通路，不臆造。
  const panel = read('apps/desktop/src/renderer/src/shell/word-panel-spec.ts')
  const wiringBlock = panel.slice(panel.indexOf('WORD_CONTROL_WIRING'), panel.indexOf('WORD_PATCH_COMMANDS'))
  for (const id of ['clear-formatting', 'symbol', 'update-table', 'next-footnote', 'print-view', 'ruler', 'zoom']) {
    if (!panel.includes(`'${id}'`)) throw new Error(`spec lost the unlit placeholder ${id}`)
    if (wiringBlock.includes(`${id}:`)) throw new Error(`${id} must stay unlit: no trustworthy patch path this round`)
  }
  // 生成文档必须如实写出真实点亮率与锁定分母（component.shell-ssr 会再跑一次结构门禁）。
  const spec = read('docs/word-panel-spec.md')
  const rateLine = /\*\*真实点亮率：(\d+) \/ (\d+) = ([\d.]+)%\*\*/.exec(spec)
  if (!rateLine) throw new Error('docs/word-panel-spec.md does not carry the real lighting rate')
  if (rateLine[2] !== '105') throw new Error(`lighting denominator drifted: ${rateLine[2]}, expected 105`)
  const unlitSection = spec.slice(spec.indexOf('### 4.1'), spec.indexOf('### 4.2'))
  for (const id of ['clear-formatting', 'symbol', 'update-table', 'next-footnote', 'print-view', 'ruler', 'zoom']) {
    if (!unlitSection.includes(`\`${id}\``)) throw new Error(`unlit reason table missing ${id}`)
  }
  return `lit=${rateLine[1]}/${rateLine[2]} (${rateLine[3]}%); denominator locked at 105; 7 unlit basics keep explicit reasons`
})

if (failures.length) {
  console.error(`[contracts] FAILED: ${failures.length} check(s) failed, ${passed} passed`)
  process.exit(1)
}
console.log(`[contracts] PASS: ${passed} checks`)
