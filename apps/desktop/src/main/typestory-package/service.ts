/**
 * TypeStory `.typk` lifecycle service (BSL 1.1, v0.1.3).
 * Implements A0 §2.2/§2.3: single file → internal C-drive temporary
 * workspace → atomic write-back to the same `.typk`, with sidecar carried as
 * a standard declared `[[files]]` project file.
 */
import { createHash, randomBytes } from 'node:crypto'
import {
  existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync
} from 'node:fs'
import { basename, dirname, join, resolve, sep } from 'node:path'
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate'

import {
  TYPESTORY_MANIFEST_NAME,
  TYPESTORY_SIDECAR_PATH,
  isTypkPath,
  normalizeTypkRelativePath,
  parseTypkManifest,
  serializeTypkManifest,
  type TypkActivePackage,
  type TypkManifest,
  type TypkOpenResult,
  type TypkSaveResult
} from '@tylina/editor-host/typestory-package'

const GENERATOR = 'TypeStory 0.1.3'

interface ActiveSession {
  packagePath: string
  workspaceRoot: string
  manifest: TypkManifest
  embeddedAssets: Record<string, Uint8Array>
  savedDigests: Record<string, string>
}

function sha256(data: Uint8Array | string): string {
  return createHash('sha256').update(data).digest('hex')
}

function normalizeDigest(raw: string): string {
  return raw.startsWith('sha256:') ? raw.slice('sha256:'.length).toLowerCase() : raw.toLowerCase()
}

function ensureOnCDrive(path: string): void {
  const normalized = resolve(path)
  if (process.platform === 'win32' && !/^C:\\/i.test(normalized)) {
    throw new Error(`TypeStory 内部临时工作区必须落 C 盘：${normalized}`)
  }
}

function safeJoin(root: string, relative: string): string {
  const normalized = normalizeTypkRelativePath(relative)
  const full = resolve(root, ...normalized.split('/'))
  if (!full.startsWith(`${resolve(root)}${sep}`)) {
    throw new Error(`路径越界：${relative}`)
  }
  return full
}

function listFilesRecursive(root: string, prefix = ''): string[] {
  if (!existsSync(root)) return []
  const result: string[] = []
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name
    if (entry.isDirectory()) result.push(...listFilesRecursive(join(root, entry.name), rel))
    else if (entry.isFile()) result.push(rel)
  }
  return result.sort()
}

export class TypestoryPackageService {
  readonly #sessionRoot: string
  #active: ActiveSession | null = null

  constructor(tempRoot: string) {
    this.#sessionRoot = join(resolve(tempRoot), 'typestory-typk')
    ensureOnCDrive(this.#sessionRoot)
    mkdirSync(this.#sessionRoot, { recursive: true })
  }

  getActive(): TypkActivePackage | null {
    if (!this.#active) return null
    const current = this.#collectProjectFiles(this.#active.workspaceRoot)
    const dirty = current.some((file) => {
      const bytes = readFileSync(safeJoin(this.#active!.workspaceRoot, file))
      return sha256(bytes) !== this.#active!.savedDigests[file]
    })
    return {
      packagePath: this.#active.packagePath,
      workspaceRoot: this.#active.workspaceRoot,
      entrypointPath: safeJoin(this.#active.workspaceRoot, this.#active.manifest.entrypoint),
      manifest: this.#active.manifest,
      dirty
    }
  }

  listFiles(): string[] {
    if (!this.#active) return []
    return this.#collectProjectFiles(this.#active.workspaceRoot)
  }

  open(packagePath: string): TypkOpenResult {
    const target = resolve(packagePath)
    if (!isTypkPath(target)) throw new Error(`不是 .typk 单文件文档：${basename(target)}`)
    if (!existsSync(target) || !statSync(target).isFile()) {
      throw new Error(`找不到 .typk 文件：${target}`)
    }

    let entries: Record<string, Uint8Array>
    try {
      entries = unzipSync(new Uint8Array(readFileSync(target)))
    } catch {
      throw new Error(`无法解析 .typk 压缩包（文件可能损坏）：${basename(target)}`)
    }
    const manifestBytes = entries[TYPESTORY_MANIFEST_NAME]
    if (!manifestBytes) throw new Error(`.typk 缺少 ${TYPESTORY_MANIFEST_NAME} 清单`)
    let manifest: TypkManifest
    try {
      manifest = parseTypkManifest(strFromU8(manifestBytes))
    } catch (error) {
      throw new Error(`无法解析 .typk 清单：${(error as Error).message}`)
    }

    const declaredProjectMembers = new Set<string>()
    for (const file of manifest.files) {
      const member = `project/${file.path}`
      declaredProjectMembers.add(member)
      const bytes = entries[member]
      if (!bytes) throw new Error(`.typk 缺少已声明的项目文件：${file.path}`)
      const actual = sha256(bytes)
      if (!file.digest || normalizeDigest(file.digest) !== actual) {
        throw new Error(`.typk 项目文件校验失败（摘要不匹配）：${file.path}`)
      }
    }

    const embeddedAssets: Record<string, Uint8Array> = {}
    for (const member of Object.keys(entries)) {
      if (member === TYPESTORY_MANIFEST_NAME || declaredProjectMembers.has(member)) continue
      if (member.startsWith('project/')) {
        throw new Error(`.typk 包含未在 [[files]] 声明的项目成员：${member}`)
      }
      if (member.startsWith('packages/')) {
        if (manifest.packages.length === 0) throw new Error(`.typk 包含未声明的包成员：${member}`)
        embeddedAssets[member] = entries[member]
        continue
      }
      if (member.startsWith('fonts/')) {
        if (manifest.fonts.length === 0) throw new Error(`.typk 包含未声明的字体成员：${member}`)
        embeddedAssets[member] = entries[member]
        continue
      }
      throw new Error(`.typk 包含未声明的 ZIP 成员：${member}`)
    }

    // 旧会话目录可逆移出，不批量删除（TS-D19）。
    const sessionDir = join(this.#sessionRoot, sha256(target).slice(0, 16))
    if (existsSync(sessionDir)) {
      const staleDir = join(this.#sessionRoot, 'stale', `${basename(sessionDir)}-${Date.now()}`)
      mkdirSync(dirname(staleDir), { recursive: true })
      renameSync(sessionDir, staleDir)
    }
    mkdirSync(sessionDir, { recursive: true })

    for (const file of manifest.files) {
      const bytes = entries[`project/${file.path}`]
      const output = safeJoin(sessionDir, file.path)
      mkdirSync(dirname(output), { recursive: true })
      writeFileSync(output, bytes)
    }
    for (const [member, bytes] of Object.entries(embeddedAssets)) {
      const output = safeJoin(sessionDir, member)
      mkdirSync(dirname(output), { recursive: true })
      writeFileSync(output, bytes)
    }
    const sidecarPath = safeJoin(sessionDir, TYPESTORY_SIDECAR_PATH)
    if (!existsSync(sidecarPath)) {
      mkdirSync(dirname(sidecarPath), { recursive: true })
      writeFileSync(sidecarPath, '{"schemaVersion":1}\n', 'utf8')
    }

    const savedDigests: Record<string, string> = {}
    for (const file of manifest.files) {
      savedDigests[file.path] = normalizeDigest(file.digest)
    }
    savedDigests[TYPESTORY_SIDECAR_PATH] = sha256(readFileSync(sidecarPath))

    this.#active = {
      packagePath: target,
      workspaceRoot: sessionDir,
      manifest,
      embeddedAssets,
      savedDigests
    }
    return {
      packagePath: target,
      workspaceRoot: sessionDir,
      entrypointPath: safeJoin(sessionDir, manifest.entrypoint),
      manifest,
      sidecarPath,
      projectFiles: this.#collectProjectFiles(sessionDir)
    }
  }

  saveAs(targetPath: string): TypkSaveResult {
    return this.save(targetPath)
  }

  save(targetPath?: string): TypkSaveResult {
    const active = this.#active
    if (!active) throw new Error('当前没有打开的 .typk 文档')
    const target = resolve(targetPath ?? active.packagePath)
    if (!isTypkPath(target)) throw new Error(`保存目标必须是 .typk 文件：${basename(target)}`)
    if (existsSync(target) && statSync(target).isDirectory()) {
      throw new Error(`保存目标不能是文件夹：${target}`)
    }

    const files = this.#collectProjectFiles(active.workspaceRoot)
    const archiveEntries: Record<string, Uint8Array> = { ...active.embeddedAssets }
    const declaredFiles = files.map((file) => ({
      path: file,
      digest: sha256(readFileSync(safeJoin(active.workspaceRoot, file)))
    }))
    for (const file of declaredFiles) {
      archiveEntries[`project/${file.path}`] = new Uint8Array(readFileSync(safeJoin(active.workspaceRoot, file.path)))
    }
    const manifest: TypkManifest = {
      ...active.manifest,
      generator: GENERATOR,
      files: declaredFiles
    }
    archiveEntries[TYPESTORY_MANIFEST_NAME] = strToU8(serializeTypkManifest(manifest))

    const zipped = zipSync(archiveEntries, { level: 6 })
    const bytes = Buffer.from(zipped)
    mkdirSync(dirname(target), { recursive: true })
    const tempFile = `${target}.tmp-${randomBytes(4).toString('hex')}`
    writeFileSync(tempFile, bytes)
    try {
      renameSync(tempFile, target)
    } catch (error) {
      throw new Error(`原子写回 .typk 失败（已保留原文件）：${(error as Error).message}`)
    }

    // 写后读回比对：清单、每个项目文件摘要与整包 SHA-256。
    let readBackValid = false
    try {
      const readBack = unzipSync(new Uint8Array(readFileSync(target)))
      const readBackManifest = parseTypkManifest(strFromU8(readBack[TYPESTORY_MANIFEST_NAME]))
      readBackValid = readBackManifest.files.length === declaredFiles.length &&
        readBackManifest.files.every((file) =>
          Boolean(readBack[`project/${file.path}`]) &&
          normalizeDigest(file.digest) === sha256(readBack[`project/${file.path}`])
        )
    } catch {
      readBackValid = false
    }
    if (!readBackValid) {
      throw new Error('写后读回校验失败：.typk 内容与清单摘要不一致')
    }

    const savedDigests: Record<string, string> = {}
    for (const file of declaredFiles) savedDigests[file.path] = file.digest
    active.packagePath = target
    active.manifest = manifest
    active.savedDigests = savedDigests
    return {
      packagePath: target,
      bytes: bytes.length,
      sha256: sha256(bytes),
      readBackValid,
      fileCount: declaredFiles.length
    }
  }

  #collectProjectFiles(root: string): string[] {
    return listFilesRecursive(root).filter((file) =>
      !file.startsWith('packages/') && !file.startsWith('fonts/')
    )
  }
}

export function createTypestoryPackageService(tempRoot = process.env.TEMP || process.env.TMP || 'C:\\Users\\Public\\AppData\\Local\\Temp'): TypestoryPackageService {
  return new TypestoryPackageService(tempRoot)
}
