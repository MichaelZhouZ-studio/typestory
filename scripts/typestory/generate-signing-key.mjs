#!/usr/bin/env node
/** Generate TypeStory's Ed25519 update-signing key pair outside the repository. */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { assertKeyPathOutsideRepo, generateSigningKeyPair } from './release-manifest.mjs'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const secureDir = process.env.TYPESTORY_KEY_DIR || join(homedir(), '.typestory')
const privateKeyPath = join(secureDir, 'signing-key.pem')
const publicKeyPath = join(secureDir, 'signing-key.pub.pem')

assertKeyPathOutsideRepo(privateKeyPath, repoRoot)

if (existsSync(privateKeyPath)) {
  console.error(`Refusing to overwrite existing signing key: ${privateKeyPath}`)
  console.error('Reuse it (set TYPESTORY_SIGNING_KEY_PATH) or move it away explicitly.')
  process.exit(1)
}

mkdirSync(secureDir, { recursive: true, mode: 0o700 })
const { privateKeyPem, publicKeyPem } = generateSigningKeyPair()
writeFileSync(privateKeyPath, privateKeyPem, { mode: 0o600, flag: 'wx' })
writeFileSync(publicKeyPath, publicKeyPem, { mode: 0o644, flag: 'wx' })

console.log(`Created Ed25519 signing key outside the repository:`)
console.log(`  private: ${privateKeyPath}`)
console.log(`  public:  ${publicKeyPath}`)
console.log('Set TYPESTORY_SIGNING_KEY_PATH to the private key path when running release:win.')
