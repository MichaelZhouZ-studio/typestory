#!/usr/bin/env node
/**
 * TypeStory 原创品牌图标构建脚本（BSL 1.1）。
 * 从原创 SVG 母版生成多尺寸 PNG 套装、Windows .ico 与 GitHub social preview。
 * 不基于、不临摹任何现成产品图标。
 */
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..', '..')
const require = createRequire(import.meta.url)
const { createCanvas, loadImage } = require(
  require.resolve('@napi-rs/canvas', { paths: [join(repoRoot, 'apps', 'desktop')] })
)

const svgPath = join(repoRoot, 'apps/desktop/src/renderer/src/assets/brand/type-story-mark.svg')
const outDir = join(repoRoot, 'resources/brand')
mkdirSync(outDir, { recursive: true })
const svg = readFileSync(svgPath)
const master = await loadImage(svg)
const sizes = [16, 32, 48, 64, 128, 256]

function render(size) {
  const canvas = createCanvas(size, size)
  const ctx = canvas.getContext('2d')
  ctx.drawImage(master, 0, 0, size, size)
  return canvas.toBuffer('image/png')
}

const pngs = sizes.map((size) => ({ size, data: render(size) }))
for (const { size, data } of pngs) {
  writeFileSync(join(outDir, `type-story-${size}.png`), data)
}

// ICO: 6 个 PNG 负载条目（Windows Vista+ 原生支持 PNG 编码 ICO 项）
const header = Buffer.alloc(6)
header.writeUInt16LE(0, 0) // reserved
header.writeUInt16LE(1, 2) // type = icon
header.writeUInt16LE(pngs.length, 4)
const directory = Buffer.alloc(16 * pngs.length)
let offset = 6 + directory.length
pngs.forEach(({ size, data }, index) => {
  const entry = directory.subarray(index * 16, (index + 1) * 16)
  entry.writeUInt8(size === 256 ? 0 : size, 0)
  entry.writeUInt8(size === 256 ? 0 : size, 1)
  entry.writeUInt8(0, 2) // palette
  entry.writeUInt8(0, 3) // reserved
  entry.writeUInt16LE(1, 4) // color planes
  entry.writeUInt16LE(32, 6) // bits per pixel
  entry.writeUInt32LE(data.length, 8)
  entry.writeUInt32LE(offset, 12)
  offset += data.length
})
writeFileSync(join(outDir, 'type-story.ico'), Buffer.concat([header, directory, ...pngs.map((p) => p.data)]))

// GitHub social preview（1280 x 640，原创图形 + 纯文字排版）
const social = createCanvas(1280, 640)
const sctx = social.getContext('2d')
sctx.fillStyle = '#f7f5f0'
sctx.fillRect(0, 0, 1280, 640)
sctx.fillStyle = '#e7e5e0'
sctx.fillRect(0, 560, 1280, 80)
sctx.drawImage(master, 96, 168, 256, 256)
sctx.fillStyle = '#24221e'
sctx.font = '600 82px "Segoe UI", "Microsoft YaHei", sans-serif'
sctx.fillText('TypeStory', 400, 290)
sctx.fillStyle = '#284986'
sctx.font = '400 44px "Segoe UI", "Microsoft YaHei", sans-serif'
sctx.fillText('叙页 · 像写故事一样专注写作', 404, 366)
sctx.fillStyle = '#67635a'
sctx.font = '400 22px "Segoe UI", "Microsoft YaHei", sans-serif'
sctx.fillText('Typst-first source-backed document editor', 404, 420)
writeFileSync(join(outDir, 'type-story-social-preview.png'), social.toBuffer('image/png'))

console.log(`[brand-icons] PASS sizes=${sizes.join(',')} ico=${join(outDir, 'type-story.ico')} preview=${join(outDir, 'type-story-social-preview.png')}`)
