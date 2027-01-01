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
    highlights: {
      en: [
        version === '0.1.1'
          ? 'TypeStory v0.1.1: two skins x three modes, original icons, and text/paragraph ribbon syntax commands.'
          : `TypeStory v${version}: base assessment, document-first editing skeleton, Ribbon/Backstage shell, and verify:all gate.`
      ],
      'zh-CN': [
        version === '0.1.1'
          ? 'TypeStory v0.1.1：双皮肤三模式、原创图标、文本段落按钮与纯函数语法补丁闭环。'
          : `TypeStory v${version}：A0 四问报告、文档优先编辑骨架、Ribbon/Backstage 外壳与 verify:all 门禁。`
      ]
    },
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
