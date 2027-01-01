/**
 * TypeStory `.typk` single-file package contract (BSL 1.1, v0.1.3).
 *
 * Container layout follows typst-pack format version 2 (see
 * `docs/reports/base-assessment.md` §2.1):
 *   typst-pack.toml                manifest
 *   project/<path>                 every declared project file
 *   packages/<ns>/<name>/<version>/<path>  embedded packages
 *   fonts/<hex digest>.<ext>       embedded fonts
 *
 * Private state is carried as a standard project file
 * `project/.typestory/state.json` declared in `[[files]]` with a SHA-256
 * digest; undeclared ZIP members are rejected (typkit archive rule).
 */
export const TYPESTORY_PACKAGE_FORMAT_VERSION = 2
export const TYPESTORY_SIDECAR_PATH = '.typestory/state.json'
export const TYPESTORY_MANIFEST_NAME = 'typst-pack.toml'

export const TYPESTORY_PACKAGE_CHANNELS = {
  open: 'typestory:package:open',
  save: 'typestory:package:save',
  saveAs: 'typestory:package:save-as',
  pickOpen: 'typestory:package:pick-open',
  pickSaveAs: 'typestory:package:pick-save-as',
  getActive: 'typestory:package:get-active',
  listFiles: 'typestory:package:list-files'
} as const

export interface TypkManifestFile {
  path: string
  digest: string
}

export interface TypkManifestPackage {
  spec: string
  digest: string
  embedded: boolean
}

export interface TypkManifestFont {
  digest: string
  embedded: boolean
  faces: string[]
}

export interface TypkManifest {
  formatVersion: number
  typstVersion: string
  generator: string
  entrypoint: string
  metadata: {
    name?: string
    description?: string
    authors: string[]
  }
  files: TypkManifestFile[]
  packages: TypkManifestPackage[]
  fonts: TypkManifestFont[]
}

export interface TypkOpenResult {
  packagePath: string
  workspaceRoot: string
  entrypointPath: string
  manifest: TypkManifest
  sidecarPath: string
  projectFiles: string[]
}

export interface TypkSaveResult {
  packagePath: string
  bytes: number
  sha256: string
  readBackValid: boolean
  fileCount: number
}

export interface TypkActivePackage {
  packagePath: string
  workspaceRoot: string
  entrypointPath: string
  manifest: TypkManifest
  dirty: boolean
}

export interface TypeStoryPackageApi {
  open(packagePath: string): Promise<TypkOpenResult>
  save(): Promise<TypkSaveResult>
  saveAs(targetPath: string): Promise<TypkSaveResult>
  pickOpen(): Promise<string | null>
  pickSaveAs(): Promise<string | null>
  getActive(): Promise<TypkActivePackage | null>
  listFiles(): Promise<string[]>
}

export function isTypkPath(path: string): boolean {
  return path.toLowerCase().endsWith('.typk')
}

/** Reject traversal, absolute paths, backslashes, drive prefixes and control chars. */
export function normalizeTypkRelativePath(raw: string, label = 'Package path'): string {
  if (typeof raw !== 'string' || raw.length === 0 || raw.length > 512) {
    throw new Error(`${label} must be a non-empty relative path`)
  }
  if (raw.startsWith('/') || raw.includes('\\') || /^[A-Za-z]:/.test(raw)) {
    throw new Error(`${label} must be a POSIX-style relative path: ${raw}`)
  }
  if (/[\x00-\x1f\x7f]/.test(raw)) {
    throw new Error(`${label} contains control characters`)
  }
  const segments = raw.split('/')
  if (segments.some((segment) => segment === '' || segment === '.' || segment === '..')) {
    throw new Error(`${label} contains invalid path segments: ${raw}`)
  }
  return raw
}

function escapeTomlString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\n/g, '\\n')
}

function parseTomlString(value: string): string {
  const trimmed = value.trim()
  if (!trimmed.startsWith('"') || !trimmed.endsWith('"')) {
    throw new Error(`Invalid TOML string: ${value}`)
  }
  return trimmed.slice(1, -1)
    .replace(/\\n/g, '\n')
    .replace(/\\"/g, '"')
    .replace(/\\\\/g, '\\')
}

function parseScalar(raw: string): string | number | boolean {
  const value = raw.trim()
  if (value === 'true') return true
  if (value === 'false') return false
  if (value.startsWith('"')) return parseTomlString(value)
  if (/^-?\d+$/.test(value)) return Number(value)
  return value
}

function arrayItems(raw: string): string[] {
  const inner = raw.trim().replace(/^\[/, '').replace(/\]$/, '').trim()
  if (!inner) return []
  const items: string[] = []
  let current = ''
  let inQuotes = false
  let escaped = false
  for (const char of inner) {
    if (escaped) { current += char; escaped = false; continue }
    if (char === '\\' && inQuotes) { current += char; escaped = true; continue }
    if (char === '"') { inQuotes = !inQuotes; current += char; continue }
    if (char === ',' && !inQuotes) { items.push(current.trim()); current = ''; continue }
    current += char
  }
  if (current.trim()) items.push(current.trim())
  return items
}

/** Parse the strict TOML subset used by typst-pack.toml; unknown keys are ignored. */
export function parseTypkManifest(source: string): TypkManifest {
  let formatVersion = 0
  let typstVersion = ''
  let generator = ''
  let entrypoint = ''
  const metadata: TypkManifest['metadata'] = { authors: [] }
  const files: TypkManifestFile[] = []
  const packages: TypkManifestPackage[] = []
  const fonts: TypkManifestFont[] = []
  let section = ''
  let currentFile: TypkManifestFile | null = null
  let currentPackage: TypkManifestPackage | null = null
  let currentFont: TypkManifestFont | null = null

  const flush = () => {
    if (currentFile) files.push(currentFile)
    if (currentPackage) packages.push(currentPackage)
    if (currentFont) fonts.push(currentFont)
    currentFile = currentPackage = currentFont = null
  }

  for (const rawLine of source.replace(/\r\n/g, '\n').split('\n')) {
    const line = rawLine.trim()
    if (!line || line.startsWith('#')) continue
    const table = line.match(/^\[\[([^\]]+)\]\]$/)
    if (table) { flush(); section = table[1].trim(); continue }
    const header = line.match(/^\[([^\]]+)\]$/)
    if (header) { flush(); section = header[1].trim(); continue }
    const assignment = line.match(/^([A-Za-z0-9_.-]+)\s*=\s*(.+)$/)
    if (!assignment) throw new Error(`Invalid typst-pack.toml line: ${line}`)
    const [, key, rawValue] = assignment
    if (section === '') {
      const value = parseScalar(rawValue)
      if (key === 'format-version') formatVersion = Number(value)
      else if (key === 'typst-version') typstVersion = String(value)
      else if (key === 'generator') generator = String(value)
      else if (key === 'entrypoint') entrypoint = String(value)
    } else if (section === 'metadata') {
      if (key === 'name') metadata.name = String(parseScalar(rawValue))
      else if (key === 'description') metadata.description = String(parseScalar(rawValue))
      else if (key === 'authors') metadata.authors = arrayItems(rawValue).map((item) => String(parseScalar(item)))
    } else if (section === 'files') {
      if (key === 'path') { currentFile = { path: String(parseScalar(rawValue)), digest: '' } }
      else if (key === 'digest' && currentFile) currentFile.digest = String(parseScalar(rawValue))
    } else if (section === 'packages') {
      if (key === 'spec') { currentPackage = { spec: String(parseScalar(rawValue)), digest: '', embedded: true } }
      else if (key === 'digest' && currentPackage) currentPackage.digest = String(parseScalar(rawValue))
      else if (key === 'embedded' && currentPackage) currentPackage.embedded = Boolean(parseScalar(rawValue))
    } else if (section === 'fonts') {
      if (key === 'digest') { currentFont = { digest: String(parseScalar(rawValue)), embedded: true, faces: [] } }
      else if (key === 'embedded' && currentFont) currentFont.embedded = Boolean(parseScalar(rawValue))
      else if (key === 'faces' && currentFont) currentFont.faces = arrayItems(rawValue).map((item) => String(parseScalar(item)))
    }
  }
  flush()

  if (formatVersion !== TYPESTORY_PACKAGE_FORMAT_VERSION) {
    throw new Error(`Unsupported typst-pack format-version: ${formatVersion}`)
  }
  if (!entrypoint) throw new Error('typst-pack.toml is missing entrypoint')
  normalizeTypkRelativePath(entrypoint, 'Entrypoint')
  for (const file of files) normalizeTypkRelativePath(file.path, 'Manifest file path')
  if (!files.some((file) => file.path === entrypoint)) {
    throw new Error(`Entrypoint ${entrypoint} is not declared in [[files]]`)
  }
  return {
    formatVersion,
    typstVersion,
    generator,
    entrypoint,
    metadata,
    files,
    packages,
    fonts
  }
}

export function serializeTypkManifest(manifest: TypkManifest): string {
  const lines: string[] = [
    `format-version = ${manifest.formatVersion}`,
    `typst-version = "${escapeTomlString(manifest.typstVersion)}"`,
    `generator = "${escapeTomlString(manifest.generator)}"`,
    `entrypoint = "${escapeTomlString(manifest.entrypoint)}"`,
    '',
    '[metadata]'
  ]
  if (manifest.metadata.name) lines.push(`name = "${escapeTomlString(manifest.metadata.name)}"`)
  if (manifest.metadata.description) lines.push(`description = "${escapeTomlString(manifest.metadata.description)}"`)
  if (manifest.metadata.authors.length > 0) {
    lines.push(`authors = [${manifest.metadata.authors.map((a) => `"${escapeTomlString(a)}"`).join(', ')}]`)
  }
  for (const file of manifest.files) {
    lines.push('', '[[files]]', `path = "${escapeTomlString(file.path)}"`, `digest = "${file.digest}"`)
  }
  for (const pkg of manifest.packages) {
    lines.push('', '[[packages]]', `spec = "${escapeTomlString(pkg.spec)}"`,
      `digest = "${pkg.digest}"`, `embedded = ${pkg.embedded ? 'true' : 'false'}`)
  }
  for (const font of manifest.fonts) {
    lines.push('', '[[fonts]]', `digest = "${font.digest}"`,
      `embedded = ${font.embedded ? 'true' : 'false'}`,
      `faces = [${font.faces.map((f) => `"${escapeTomlString(f)}"`).join(', ')}]`)
  }
  return `${lines.join('\n')}\n`
}
