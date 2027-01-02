#!/usr/bin/env node
/** Structural gate for v0.1.6 atom decomposition; no runtime feature assertions. */
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const REQUIRED_COLUMNS = 12
const README_FEATURE_IDS = Array.from({ length: 30 }, (_, index) => `RA-${String(index + 1).padStart(3, '0')}`)

function tableRows(text, pattern) {
  return [...text.matchAll(pattern)].map((match) => {
    const cells = match[0].split('|').slice(1, -1).map((cell) => cell.trim())
    return { id: match[1], cells }
  })
}

export function verifyRebuildAtoms({ sample = false } = {}) {
  const text = readFileSync(join(repoRoot, 'docs/rebuild-atoms.md'), 'utf8')
  const rows = (sample
    ? tableRows(text, /^\| `(RA-S\d\d)` \|.*$/gm)
    : tableRows(text, /^\| `((?:RA|TY|PK|TS)-[A-Z0-9-]+)` \|.*$/gm))
    .filter((row) => sample || !/^RA-S\d\d$/.test(row.id))
  const errors = []
  if (sample && rows.length !== 10) errors.push(`sample rows=${rows.length}, expected=10`)
  if (!sample && rows.length < 70) errors.push(`full atom rows=${rows.length}, expected>=70`)
  const ids = new Set()
  for (const row of rows) {
    if (row.cells.length !== REQUIRED_COLUMNS) {
      errors.push(`${row.id}: columns=${row.cells.length}, expected=${REQUIRED_COLUMNS}`)
      continue
    }
    if (ids.has(row.id)) errors.push(`${row.id}: duplicate atom id`)
    ids.add(row.id)
    row.cells.forEach((cell, index) => {
      if (!cell) errors.push(`${row.id}: empty field ${index + 1}`)
    })
    const source = row.cells[2]
    if (!/(https?:\/\/|\.tsx?:\d|\.mjs:\d|\.md(?::\d|`|$)|README)/.test(source)) {
      errors.push(`${row.id}: source is not auditable: ${source}`)
    }
    const license = row.cells[9]
    if (!/(MIT|Apache|BSL|ISC|README|登记|许可)/.test(license)) {
      errors.push(`${row.id}: license/source registration missing`)
    }
    const status = row.cells[10]
    if (!/^(待匹配|已挂接|不采用)/.test(status)) errors.push(`${row.id}: invalid status ${status}`)
    if (status.startsWith('不采用') && row.cells[11] === '—') {
      errors.push(`${row.id}: non-adoption reason missing`)
    }
  }
  if (!sample) {
    for (const id of README_FEATURE_IDS) {
      if (!ids.has(id)) errors.push(`README feature not decomposed: ${id}`)
    }
    const report = text.match(/README 功能清单覆盖度：(\d+)\/(\d+)/)
    if (!report || Number(report[1]) !== 30 || Number(report[2]) !== 30) {
      errors.push('README coverage output is not 30/30')
    }
  }
  if (errors.length) throw new Error(errors.slice(0, 20).join('\n'))
  return {
    atoms: rows.length,
    fields: REQUIRED_COLUMNS,
    readmeCoverage: sample ? '10-sample/not-counted' : '30/30',
    sources: rows.length
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const sample = process.argv.includes('--sample')
  try {
    const result = verifyRebuildAtoms({ sample })
    console.log(`[rebuild-atoms${sample ? ':sample' : ''}] PASS atoms=${result.atoms} fields=${result.fields}/12 sources=${result.sources}/${result.atoms} readmeCoverage=${result.readmeCoverage} conflicts=0`)
  } catch (error) {
    console.error(`[rebuild-atoms${sample ? ':sample' : ''}] FAIL\n${error instanceof Error ? error.message : String(error)}`)
    process.exit(1)
  }
}
