/**
 * TypeStory release manifest & signing unit tests (BSL 1.1).
 * Run with: node --test scripts/typestory/release-manifest.test.mjs
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { mkdirSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import {
  UPDATE_ENDPOINT,
  UPDATE_MIRROR_ENDPOINT,
  assertKeyPathOutsideRepo,
  buildLatestManifest,
  generateSigningKeyPair,
  installerFileName,
  installerSignatureFileName,
  readInstallerSignature,
  readInstallerUrl,
  releaseDownloadUrl,
  releaseNotesUrl,
  serializeManifest,
  signBytes,
  verifyBytes
} from './release-manifest.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..', '..')
const desktopDir = join(repoRoot, 'apps', 'desktop')

test('endpoint is the GitHub Release asset channel, not a branch file', () => {
  assert.equal(UPDATE_ENDPOINT, 'https://github.com/MichaelZhouZ-studio/typestory/releases/latest/download/latest.json')
  assert.equal(UPDATE_MIRROR_ENDPOINT, `https://ghproxy.net/${UPDATE_ENDPOINT}`)
  assert.ok(!UPDATE_ENDPOINT.includes('raw.githubusercontent.com'))
  assert.ok(!UPDATE_ENDPOINT.includes('/blob/'))
})

test('release artifact names follow the naming freeze', () => {
  assert.equal(installerFileName('0.1.0'), 'TypeStory-0.1.0-win-x64.exe')
  assert.equal(installerSignatureFileName('0.1.0'), 'TypeStory-0.1.0-win-x64.exe.sig')
  assert.equal(
    releaseDownloadUrl('0.1.0', 'TypeStory-0.1.0-win-x64.exe'),
    'https://github.com/MichaelZhouZ-studio/typestory/releases/download/v0.1.0/TypeStory-0.1.0-win-x64.exe'
  )
  assert.equal(releaseNotesUrl('0.1.0'), 'https://github.com/MichaelZhouZ-studio/typestory/releases/tag/v0.1.0')
})

test('manifest carries both release fields and Tylina updater fields', () => {
  const manifest = buildLatestManifest({
    version: '0.1.0',
    pubDate: '2027-01-01T00:00:00Z',
    installerUrl: releaseDownloadUrl('0.1.0', installerFileName('0.1.0')),
    installerSignature: 'A'.repeat(88),
    releaseNotes: 'fixture'
  })
  assert.equal(manifest.version, '0.1.0')
  assert.equal(manifest.pub_date, '2027-01-01T00:00:00.000Z')
  assert.equal(manifest.schemaVersion, 1)
  assert.equal(manifest.channel, 'stable')
  assert.equal(manifest.downloadUrl, manifest.platforms['windows-x86_64'].url)
  assert.equal(manifest.highlights['zh-CN'].length, 1)
  assert.ok(manifest.highlights['zh-CN'][0].length <= 180)
  assert.equal(readInstallerSignature(manifest), 'A'.repeat(88))
  assert.equal(readInstallerUrl(manifest), manifest.downloadUrl)
  assert.equal(JSON.parse(serializeManifest(manifest)).version, '0.1.0')
})

test('manifest builder rejects bad version, date, URL and missing signature', () => {
  const base = {
    version: '0.1.0',
    pubDate: '2027-01-01T00:00:00Z',
    installerUrl: releaseDownloadUrl('0.1.0', installerFileName('0.1.0')),
    installerSignature: 'sig'
  }
  assert.throws(() => buildLatestManifest({ ...base, version: 'v0.1.0' }), /Invalid release version/)
  assert.throws(() => buildLatestManifest({ ...base, pubDate: 'not-a-date' }), /ISO-8601/)
  assert.throws(
    () => buildLatestManifest({ ...base, installerUrl: 'https://raw.githubusercontent.com/x/y/main/latest.json' }),
    /GitHub Release asset channel/
  )
  assert.throws(() => buildLatestManifest({ ...base, installerSignature: '' }), /required/)
})

test('Ed25519 signatures verify and tampering is rejected', () => {
  const { privateKeyPem, publicKeyPem } = generateSigningKeyPair()
  const bytes = Buffer.from('{"version":"0.1.0"}\n', 'utf8')
  const signature = signBytes(privateKeyPem, bytes)
  assert.equal(verifyBytes(publicKeyPem, bytes, signature), true)
  assert.equal(verifyBytes(publicKeyPem, Buffer.from('{"version":"0.1.1"}\n'), signature), false)
  assert.equal(verifyBytes(generateSigningKeyPair().publicKeyPem, bytes, signature), false)
})

test('signing key path must stay outside the repository', () => {
  assert.throws(() => assertKeyPathOutsideRepo('relative.pem', repoRoot), /absolute/)
  assert.throws(() => assertKeyPathOutsideRepo(join(repoRoot, 'signing-key.pem'), repoRoot), /outside the repository/)
  assert.doesNotThrow(() => assertKeyPathOutsideRepo(join(repoRoot, '..', 'outside-key.pem'), repoRoot))
})

test('Tylina updater schema normalizer accepts the generated manifest and rejects foreign URLs', async () => {
  const outDir = join(repoRoot, 'e2e-artifacts', 'unit')
  mkdirSync(outDir, { recursive: true })
  const outfile = join(outDir, 'application-update-service.mjs')
  await build({
    absWorkingDir: desktopDir,
    entryPoints: [join(desktopDir, 'src', 'main', 'application-update', 'service.ts')],
    outfile,
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node22',
    logLevel: 'silent'
  })
  const { normalizeApplicationUpdateManifest } = await import(`${pathToFileURL(outfile).href}?t=${Date.now()}`)
  const manifest = buildLatestManifest({
    version: '0.1.0',
    pubDate: '2027-01-01T00:00:00Z',
    installerUrl: releaseDownloadUrl('0.1.0', installerFileName('0.1.0')),
    installerSignature: 'A'.repeat(88)
  })
  const normalized = normalizeApplicationUpdateManifest(manifest)
  assert.ok(normalized, 'generated manifest must be accepted by the runtime updater')
  assert.equal(normalized.version, '0.1.0')
  assert.equal(normalized.downloadUrl, manifest.platforms['windows-x86_64'].url)
  assert.equal(normalized.releaseNotesUrl, releaseNotesUrl('0.1.0'))

  const foreign = {
    ...manifest,
    downloadUrl: 'https://github.com/tylina/tylina-issues/releases/download/v1/x.exe',
    releaseNotesUrl: 'https://github.com/tylina/tylina-issues/releases/tag/v1'
  }
  assert.equal(normalizeApplicationUpdateManifest(foreign), null)
  assert.equal(normalizeApplicationUpdateManifest({ ...manifest, channel: 'beta' }), null)
  assert.equal(normalizeApplicationUpdateManifest({ ...manifest, schemaVersion: 2 }), null)
})
