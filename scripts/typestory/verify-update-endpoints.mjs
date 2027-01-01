#!/usr/bin/env node
/**
 * Post-Release endpoint verification (BSL 1.1).
 * Checks the update manifest through the GitHub Release asset channel (direct)
 * and through the ghproxy.net release-asset mirror. Verifies:
 *   - reachability + JSON shape
 *   - version matches package.json
 *   - installer signature in manifest matches local .sig
 *   - latest.json signature verifies with the release public key
 * Cache-busting query parameters are appended to each request.
 *
 * Usage:
 *   node scripts/typestory/verify-update-endpoints.mjs [--public-key <pem>]
 * If the mirror is unreachable, this script records the failure honestly and
 * exits non-zero; it never pretends success and never changes the source list.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import {
  UPDATE_ENDPOINT,
  UPDATE_MIRROR_ENDPOINT,
  installerFileName,
  installerSignatureFileName,
  readInstallerSignature,
  readInstallerUrl,
  verifyBytes
} from './release-manifest.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(here, '..', '..')
const pkg = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8'))
const publicKeyArgIndex = process.argv.indexOf('--public-key')
const publicKeyPath = publicKeyArgIndex >= 0
  ? process.argv[publicKeyArgIndex + 1]
  : process.env.TYPESTORY_PUBLIC_KEY_PATH?.trim() || join(homedir(), '.typestory', 'signing-key.pub.pem')

const result = {
  schemaVersion: 1,
  checkedAt: new Date().toISOString(),
  expectedVersion: pkg.version,
  publicKeyPath,
  endpoints: {},
  ok: false
}

function cacheBusted(url) {
  const separator = url.includes('?') ? '&' : '?'
  return `${url}${separator}t=${Date.now()}`
}

async function fetchText(url) {
  const response = await fetch(url, {
    redirect: 'follow',
    headers: { accept: 'application/json, text/plain, */*', 'cache-control': 'no-cache' }
  })
  const text = await response.text()
  return { status: response.status, ok: response.ok, url: response.url, text }
}

function localSignature() {
  const releaseSummaryPath = join(repoRoot, 'release', 'release-assets.json')
  if (!existsSync(releaseSummaryPath)) return null
  try {
    return JSON.parse(readFileSync(releaseSummaryPath, 'utf8')).installer?.signature ?? null
  } catch {
    return null
  }
}

async function checkEndpoint(label, manifestUrl) {
  const record = { manifestUrl, ok: false }
  try {
    const busted = cacheBusted(manifestUrl)
    const response = await fetchText(busted)
    record.httpStatus = response.status
    record.finalUrl = response.url
    record.requestUrl = busted
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    const manifest = JSON.parse(response.text)
    record.version = manifest.version
    record.signature = readInstallerSignature(manifest)
    record.installerUrl = readInstallerUrl(manifest)
    record.pubDate = manifest.pub_date
    record.hasLegacyFields = Boolean(manifest.platforms?.['windows-x86_64'])
    record.updaterFieldsPresent = Boolean(
      manifest.schemaVersion === 1 &&
      manifest.channel === 'stable' &&
      typeof manifest.downloadUrl === 'string' &&
      typeof manifest.releaseNotesUrl === 'string' &&
      Array.isArray(manifest.highlights?.['en']) &&
      Array.isArray(manifest.highlights?.['zh-CN'])
    )

    const failures = []
    if (manifest.version !== pkg.version) failures.push(`version ${manifest.version} != ${pkg.version}`)
    if (!record.signature) failures.push('installer signature missing')
    if (manifest.downloadUrl !== manifest.platforms?.['windows-x86_64']?.url) failures.push('downloadUrl/platform url mismatch')
    if (manifest.downloadUrl !== `https://github.com/MichaelZhouZ-studio/typestory/releases/download/v${pkg.version}/${installerFileName(pkg.version)}`) {
      failures.push(`unexpected installer url: ${manifest.downloadUrl}`)
    }
    const expectedSig = localSignature()
    if (expectedSig) {
      record.matchesLocalInstallerSignature = record.signature === expectedSig
      if (!record.matchesLocalInstallerSignature) failures.push('installer signature differs from local release-assets.json')
    }

    // Verify latest.json.sig over the exact manifest bytes served by this endpoint.
    const sigUrl = manifestUrl.replace(/latest\.json$/, 'latest.json.sig')
    const sigResponse = await fetchText(cacheBusted(sigUrl))
    record.sigHttpStatus = sigResponse.status
    if (!sigResponse.ok) {
      failures.push(`sig endpoint HTTP ${sigResponse.status}`)
    } else if (!existsSync(publicKeyPath)) {
      failures.push(`public key not found: ${publicKeyPath}`)
    } else {
      const publicKeyPem = readFileSync(publicKeyPath, 'utf8')
      const verified = verifyBytes(publicKeyPem, Buffer.from(response.text, 'utf8'), sigResponse.text.trim())
      record.manifestSignatureValid = verified
      if (!verified) failures.push('latest.json signature verification failed')
    }

    record.failures = failures
    record.ok = failures.length === 0
    return record
  } catch (error) {
    record.error = error instanceof Error ? error.message : String(error)
    return record
  }
}

const directUrl = UPDATE_ENDPOINT
const mirrorUrl = `${UPDATE_MIRROR_ENDPOINT}`
result.endpoints.direct = await checkEndpoint('direct', directUrl)
result.endpoints.mirror = await checkEndpoint('ghproxy.net mirror', mirrorUrl)
result.ok = result.endpoints.direct.ok && result.endpoints.mirror.ok

mkdirSync(join(repoRoot, 'e2e-artifacts'), { recursive: true })
writeFileSync(join(repoRoot, 'e2e-artifacts', 'release-endpoints.json'), `${JSON.stringify(result, null, 2)}\n`, 'utf8')
console.log(JSON.stringify(result, null, 2))
process.exit(result.ok ? 0 : 1)
