/** Runtime system-font scan (BSL 1.1). No static family catalog and no font-rendering changes. */
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { homedir } from 'node:os'
import { extname, join } from 'node:path'
import type { TypeStoryFontScanResult } from '@tylina/editor-host/typestory-fonts'

const FONT_EXTENSIONS = new Set(['.ttf', '.otf', '.ttc', '.otc'])
const NAME_TABLE = 0x6e616d65
const FAMILY_NAME_ID = 1
const TYPOGRAPHIC_FAMILY_NAME_ID = 16

export function resolveFontDirectories(
  platform: NodeJS.Platform = process.platform,
  env: NodeJS.ProcessEnv = process.env
): string[] {
  const fixture = env.TYPESTORY_FONT_DIRECTORIES
  if (fixture) return fixture.split(';').map((path) => path.trim()).filter(Boolean)
  const home = homedir()
  if (platform === 'win32') {
    const windows = env.WINDIR ?? 'C:\\Windows'
    return [join(windows, 'Fonts'), join(home, 'AppData', 'Local', 'Microsoft', 'Windows', 'Fonts')]
  }
  if (platform === 'darwin') {
    return ['/System/Library/Fonts', '/Library/Fonts', join(home, 'Library', 'Fonts')]
  }
  return ['/usr/share/fonts', '/usr/local/share/fonts', join(home, '.fonts'), join(home, '.local', 'share', 'fonts')]
}

function readUInt16(bytes: Uint8Array, offset: number): number {
  if (offset < 0 || offset + 2 > bytes.length) throw new Error('font table is truncated')
  return (bytes[offset] << 8) | bytes[offset + 1]
}

function readUInt32(bytes: Uint8Array, offset: number): number {
  if (offset < 0 || offset + 4 > bytes.length) throw new Error('font table is truncated')
  return ((bytes[offset] << 24) >>> 0) + (bytes[offset + 1] << 16) + (bytes[offset + 2] << 8) + bytes[offset + 3]
}

function decodeName(bytes: Uint8Array): string {
  if (bytes.length === 0) return ''
  const even = bytes.length % 2 === 0
  if (!even) return Buffer.from(bytes).toString('latin1')
  const output = new Uint8Array(bytes.length)
  for (let index = 0; index < bytes.length; index += 2) {
    output[index] = bytes[index + 1]
    output[index + 1] = bytes[index]
  }
  return Buffer.from(output).toString('utf16le')
}

function fontOffsets(bytes: Uint8Array): number[] {
  const tag = String.fromCharCode(bytes[0] ?? 0, bytes[1] ?? 0, bytes[2] ?? 0, bytes[3] ?? 0)
  if (tag === 'ttcf') {
    const count = readUInt32(bytes, 8)
    return Array.from({ length: count }, (_, index) => readUInt32(bytes, 12 + index * 4))
  }
  return [0]
}

function readFamilyAt(bytes: Uint8Array, fontOffset: number): string {
  const tableCount = readUInt16(bytes, fontOffset + 4)
  let nameOffset = -1
  let nameLength = 0
  for (let index = 0; index < tableCount; index += 1) {
    const record = fontOffset + 12 + index * 16
    if (readUInt32(bytes, record) !== NAME_TABLE) continue
    nameOffset = readUInt32(bytes, record + 8)
    nameLength = readUInt32(bytes, record + 12)
    break
  }
  if (nameOffset < 0 || nameLength <= 0) throw new Error('font has no name table')
  const count = readUInt16(bytes, nameOffset + 2)
  const storage = nameOffset + readUInt16(bytes, nameOffset + 4)
  const candidates: { nameId: number; rank: number; value: string }[] = []
  for (let index = 0; index < count; index += 1) {
    const record = nameOffset + 6 + index * 12
    const platform = readUInt16(bytes, record)
    const encoding = readUInt16(bytes, record + 2)
    const language = readUInt16(bytes, record + 4)
    const nameId = readUInt16(bytes, record + 6)
    if (nameId !== FAMILY_NAME_ID && nameId !== TYPOGRAPHIC_FAMILY_NAME_ID) continue
    const length = readUInt16(bytes, record + 8)
    const offset = storage + readUInt16(bytes, record + 10)
    if (offset + length > bytes.length) continue
    const value = decodeName(bytes.subarray(offset, offset + length)).trim()
    if (!value) continue
    const rank = (nameId === TYPOGRAPHIC_FAMILY_NAME_ID ? 0 : 100) +
      (platform === 3 ? 0 : platform === 1 ? 20 : 40) +
      (platform === 3 && (encoding === 1 || encoding === 10) ? 0 : 5) +
      (language === 0x409 ? 0 : 2)
    candidates.push({ nameId, rank, value })
  }
  candidates.sort((left, right) => left.rank - right.rank)
  if (candidates.length === 0) throw new Error('font has no family name')
  return candidates[0].value
}

/** Read family names from one SFNT/TTC font file without a third-party parser. */
export function readFontFamilies(bytes: Uint8Array): string[] {
  if (bytes.length < 12) throw new Error('font file is too short')
  return [...new Set(fontOffsets(bytes).map((offset) => readFamilyAt(bytes, offset)))]
}

export function scanFontDirectories(directories: readonly string[]): TypeStoryFontScanResult {
  const failures: string[] = []
  const families = new Set<string>()
  const readableDirectories: string[] = []
  let files = 0
  for (const directory of directories) {
    let entries: string[]
    try {
      if (!statSync(directory).isDirectory()) throw new Error('not a directory')
      entries = readdirSync(directory)
      readableDirectories.push(directory)
    } catch (error) {
      failures.push(`${directory}: ${(error as Error).message}`)
      continue
    }
    for (const entry of entries) {
      if (!FONT_EXTENSIONS.has(extname(entry).toLocaleLowerCase())) continue
      const path = join(directory, entry)
      try {
        for (const family of readFontFamilies(readFileSync(path))) families.add(family)
        files += 1
      } catch (error) {
        failures.push(`${path}: ${(error as Error).message}`)
      }
    }
  }
  const sorted = [...families].sort((left, right) => left.localeCompare(right))
  const ok = readableDirectories.length > 0 && files > 0 && sorted.length > 0
  return {
    ok,
    directories: readableDirectories,
    files,
    families: sorted,
    failures,
    error: ok ? null : '字体服务不可用'
  }
}
