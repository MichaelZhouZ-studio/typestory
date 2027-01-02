/**
 * TypeStory release manifest + Ed25519 signing helpers (BSL 1.1).
 * These helpers are shared by release scripts, tests, and endpoint verification.
 * No private key material lives in the repository; callers pass PEM text or a
 * key path that is explicitly outside the repository.
 */
import {
  createPrivateKey,
  createPublicKey,
  generateKeyPairSync,
  sign,
  verify
} from 'node:crypto'
import { readFileSync } from 'node:fs'
import { isAbsolute, relative, resolve } from 'node:path'

export const PRODUCT = 'TypeStory'
export const REPO_SLUG = 'MichaelZhouZ-studio/typestory'
export const CHANNEL = 'stable'
export const RELEASE_TAG_PREFIX = 'v'

export const UPDATE_ENDPOINT = `https://github.com/${REPO_SLUG}/releases/latest/download/latest.json`
export const UPDATE_MIRROR_PREFIX = 'https://ghproxy.net/'
export const UPDATE_MIRROR_ENDPOINT = `${UPDATE_MIRROR_PREFIX}${UPDATE_ENDPOINT}`

export function releaseTag(version) {
  return `${RELEASE_TAG_PREFIX}${version}`
}

export function installerFileName(version, os = 'win', arch = 'x64') {
  return `${PRODUCT}-${version}-${os}-${arch}.exe`
}

export function releaseDownloadUrl(version, fileName) {
  return `https://github.com/${REPO_SLUG}/releases/download/${releaseTag(version)}/${fileName}`
}

export function releaseNotesUrl(version) {
  return `https://github.com/${REPO_SLUG}/releases/tag/${releaseTag(version)}`
}

export function installerSignatureFileName(version, os = 'win', arch = 'x64') {
  return `${installerFileName(version, os, arch)}.sig`
}

/**
 * Per-version release notes summary (highlights) shown in latest.json and the
 * updater UI. Every released version carries its own one-line summary; the
 * fallback only covers versions that have not been assigned one yet.
 * The zh-CN line is the single Chinese release-notes summary referenced by
 * docs/naming.md (one of the five living Chinese documents).
 */
const RELEASE_HIGHLIGHTS = {
  '0.1.0': {
    en: 'TypeStory v0.1.0: base assessment, document-first editing skeleton, Ribbon/Backstage shell, and the verify:all gate.',
    'zh-CN': 'TypeStory v0.1.0：A0 四问报告、文档优先编辑骨架、Ribbon/Backstage 外壳与 verify:all 门禁。'
  },
  '0.1.1': {
    en: 'TypeStory v0.1.1: two skins x three modes, original icons, and text/paragraph ribbon syntax commands.',
    'zh-CN': 'TypeStory v0.1.1：双皮肤三模式、原创图标、文本段落按钮与纯函数语法补丁闭环。'
  },
  '0.1.2': {
    en: 'TypeStory v0.1.2: classic skin (9 skin x mode combos), native menu and workspace sidebar removed, 29-control audit, and 12 structured-element commands.',
    'zh-CN': 'TypeStory v0.1.2：三皮肤三模式、移除原生菜单栏与工作区侧栏、29 控件向前核查、12 项结构化元素闭环。'
  },
  '0.1.3': {
    en: 'TypeStory v0.1.3: .typk single-file lifecycle (double-click open, atomic write-back, Chinese diagnostics), 5 page-level controls and closed capability map.',
    'zh-CN': 'TypeStory v0.1.3：.typk 单文件全生命周期（双击打开、原子写回、坏文件中文诊断）、页面级 5 控件与能力面闭合。'
  },
  '0.1.4': {
    en: 'TypeStory v0.1.4: feature-atom whitelist ledger (21 atoms), Word exclusion screenshots audited, 351-font search filter and Word intersection coverage list.',
    'zh-CN': 'TypeStory v0.1.4：功能原子白名单台账（21 原子）、Word 打叉截图逐图收口、351 字体搜索过滤与 Word 必需交集清单。'
  },
  '0.1.5': {
    en: 'TypeStory v0.1.5: five living Chinese docs and terminology aligned, isolated atoms approved by whitelist, and copy/paste, find/replace, undo and export polish.',
    'zh-CN': 'TypeStory v0.1.5：五个中文活文件集中维护与术语对齐、隔离原子白名单批准启用、复制粘贴 / 查找替换 / 撤销栈 / 导出体验收口。'
  },
  '0.1.6': {
    en: 'TypeStory v0.1.6: Word panel rebuilt from one spec source, runtime system-font scan with a single combobox, and 57 of 105 basic controls lit through the single syntax patch path.',
    'zh-CN': 'TypeStory v0.1.6：Word 面板按单一规格源重建、运行时本机字体扫描与单一 Combobox、105 项基础功能中 57 项经唯一语法补丁通路点亮（54.3%）。'
  }
}

export function releaseHighlights(version) {
  const entry = RELEASE_HIGHLIGHTS[version]
  if (entry) return { en: [entry.en], 'zh-CN': [entry['zh-CN']] }
  return {
    en: [`TypeStory v${version}: maintenance release.`],
    'zh-CN': [`TypeStory v${version}：维护版本。`]
  }
}

/**
 * latest.json is a single file that serves both TypeStory's release-asset
 * manifest contract and the updater schema inherited from Tylina's fork base.
 */
export function buildLatestManifest({
  version,
  pubDate,
  installerUrl,
  installerSignature,
  releaseNotes,
  releaseNotesUrl: notesUrl = releaseNotesUrl(version)
}) {
  if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error(`Invalid release version: ${String(version)}`)
  }
  if (!pubDate || Number.isNaN(Date.parse(pubDate))) {
    throw new Error('pubDate must be an ISO-8601 timestamp')
  }
  if (!installerUrl?.startsWith(`https://github.com/${REPO_SLUG}/releases/download/`)) {
    throw new Error('installerUrl must use the GitHub Release asset channel')
  }
  if (!installerSignature) throw new Error('installerSignature is required')

  return {
    version,
    pub_date: new Date(pubDate).toISOString(),
    platforms: {
      'windows-x86_64': {
        signature: installerSignature,
        url: installerUrl
      }
    },
    // Updater fields consumed by apps/desktop/src/main/application-update/service.ts
    schemaVersion: 1,
    channel: CHANNEL,
    downloadUrl: installerUrl,
    releaseNotesUrl: notesUrl,
    highlights: releaseHighlights(version),
    ...(releaseNotes ? { releaseNotes } : {})
  }
}

export function serializeManifest(manifest) {
  return `${JSON.stringify(manifest, null, 2)}\n`
}

export function signBytes(privateKeyPem, bytes) {
  const key = createPrivateKey(privateKeyPem)
  if (key.asymmetricKeyType !== 'ed25519') {
    throw new Error(`Expected an Ed25519 private key, got ${key.asymmetricKeyType}`)
  }
  return sign(null, bytes, key).toString('base64')
}

export function verifyBytes(publicKeyPem, bytes, signatureBase64) {
  const key = createPublicKey(publicKeyPem)
  return verify(null, bytes, key, Buffer.from(signatureBase64.trim(), 'base64'))
}

export function signFile(privateKeyPem, filePath) {
  return signBytes(privateKeyPem, readFileSync(filePath))
}

export function generateSigningKeyPair() {
  const { publicKey, privateKey } = generateKeyPairSync('ed25519')
  return {
    privateKeyPem: privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(),
    publicKeyPem: publicKey.export({ type: 'spki', format: 'pem' }).toString()
  }
}

/**
 * Guard: the private key path must be absolute and outside the repository.
 * The file content itself only enters the process through an env variable.
 */
export function assertKeyPathOutsideRepo(keyPath, repoRoot) {
  if (!keyPath || !isAbsolute(keyPath)) {
    throw new Error('Signing key path must be absolute and supplied via TYPESTORY_SIGNING_KEY_PATH')
  }
  const rel = relative(resolve(repoRoot), resolve(keyPath))
  if (rel === '' || (!rel.startsWith('..') && !isAbsolute(rel))) {
    throw new Error('Signing key must be stored outside the repository')
  }
}

/** Extract the installer signature from a manifest for the detached verifier. */
export function readInstallerSignature(manifest) {
  return manifest?.platforms?.['windows-x86_64']?.signature ?? null
}

export function readInstallerUrl(manifest) {
  return manifest?.platforms?.['windows-x86_64']?.url ?? null
}
