#!/usr/bin/env node
/**
 * TypeStory release assets (BSL 1.1):
 *   - signs the Windows installer with Ed25519 → <installer>.sig
 *   - builds latest.json (Release asset channel URL + Tylina updater fields)
 *   - signs latest.json → latest.json.sig
 *   - mirrors the bytes to updates/latest.json locally (gitignored; release asset only)
 * Private key path must be absolute, outside the repository, and come only from
 * TYPESTORY_SIGNING_KEY_PATH. No key material is written into the repository.
 */
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  assertKeyPathOutsideRepo,
  buildLatestManifest,
  installerFileName,
  installerSignatureFileName,
  releaseDownloadUrl,
  serializeManifest,
  signBytes,
  signFile
} from './release-manifest.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..', '..')
const rootPkg = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8'))
const desktopPkg = JSON.parse(readFileSync(join(repoRoot, 'apps', 'desktop', 'package.json'), 'utf8'))
const version = rootPkg.version

if (desktopPkg.version !== version) {
  console.error(`Version mismatch: root=${version} desktop=${desktopPkg.version}`)
  process.exit(1)
}

const installerPath = process.env.TYPESTORY_INSTALLER_PATH?.trim()
  || join(repoRoot, 'release', installerFileName(version))
if (!existsSync(installerPath)) {
  console.error(`Installer not found: ${installerPath}`)
  console.error('Build it first with: pnpm exec electron-builder --win --publish never (cwd apps/desktop)')
  process.exit(1)
}

const keyPath = process.env.TYPESTORY_SIGNING_KEY_PATH?.trim()
if (!keyPath) {
  console.error('TYPESTORY_SIGNING_KEY_PATH is required (absolute path outside the repository).')
  process.exit(1)
}
assertKeyPathOutsideRepo(keyPath, repoRoot)
if (!existsSync(keyPath)) {
  console.error(`Signing key not found: ${keyPath}`)
  process.exit(1)
}
const privateKeyPem = readFileSync(keyPath, 'utf8')

const pubDate = process.env.TYPESTORY_PUB_DATE?.trim() || new Date().toISOString()
const installerFile = installerFileName(version)
const installerUrl = releaseDownloadUrl(version, installerFile)
const installerBytes = readFileSync(installerPath)
const installerSignature = signBytes(privateKeyPem, installerBytes)
const installerSigPath = join(dirname(installerPath), installerSignatureFileName(version))
writeFileSync(installerSigPath, `${installerSignature}\n`, 'utf8')

const manifest = buildLatestManifest({
  version,
  pubDate,
  installerUrl,
  installerSignature,
  releaseNotes: `TypeStory ${version} Release`
})
const manifestText = serializeManifest(manifest)
const manifestSignature = signBytes(privateKeyPem, Buffer.from(manifestText, 'utf8'))

const releaseManifestPath = join(repoRoot, 'release', 'latest.json')
const releaseManifestSigPath = join(repoRoot, 'release', 'latest.json.sig')
const updatesManifestPath = join(repoRoot, 'updates', 'latest.json')
mkdirSync(dirname(updatesManifestPath), { recursive: true })
writeFileSync(releaseManifestPath, manifestText, 'utf8')
writeFileSync(releaseManifestSigPath, `${manifestSignature}\n`, 'utf8')
writeFileSync(updatesManifestPath, manifestText, 'utf8')

const sha256 = (data) => createHash('sha256').update(data).digest('hex')
const summary = {
  version,
  pubDate: manifest.pub_date,
  installer: {
    file: installerFile,
    path: installerPath,
    bytes: installerBytes.length,
    sha256: sha256(installerBytes),
    signatureFile: installerSignatureFileName(version),
    signaturePath: installerSigPath,
    signature: installerSignature
  },
  manifest: {
    path: releaseManifestPath,
    localMirror: updatesManifestPath,
    gitTracked: false,
    signaturePath: releaseManifestSigPath,
    signature: manifestSignature,
    sha256: sha256(Buffer.from(manifestText, 'utf8')),
    bytes: Buffer.byteLength(manifestText)
  }
}
writeFileSync(join(repoRoot, 'release', 'release-assets.json'), `${JSON.stringify(summary, null, 2)}\n`, 'utf8')
console.log(JSON.stringify(summary, null, 2))
