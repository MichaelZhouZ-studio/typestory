#!/usr/bin/env node
/** Verify an Ed25519 detached signature (.sig, Base64) against a file (BSL 1.1). */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { verifyBytes } from './release-manifest.mjs'

function arg(name) {
  const index = process.argv.indexOf(name)
  return index >= 0 ? process.argv[index + 1] : undefined
}

const publicKeyPath = arg('--public-key')
const filePath = arg('--file')
const signaturePath = arg('--signature')
if (!publicKeyPath || !filePath || !signaturePath) {
  console.error('Usage: node verify-signature.mjs --public-key <pem> --file <file> --signature <sig>')
  process.exit(2)
}

const publicKeyPem = readFileSync(resolve(publicKeyPath), 'utf8')
const fileBytes = readFileSync(resolve(filePath))
const signature = readFileSync(resolve(signaturePath), 'utf8').trim()
let ok = false
try {
  ok = verifyBytes(publicKeyPem, fileBytes, signature)
} catch (error) {
  console.error(`[verify-signature] error: ${error instanceof Error ? error.message : String(error)}`)
  process.exit(1)
}
console.log(`[verify-signature] ${ok ? 'VALID' : 'INVALID'} file=${filePath} signature=${signaturePath}`)
process.exit(ok ? 0 : 1)
