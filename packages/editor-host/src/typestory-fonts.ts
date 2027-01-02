/** TypeStory runtime system-font bridge (BSL 1.1). */
export const TYPESTORY_FONT_CHANNELS = {
  scan: 'typestory:fonts:scan'
} as const

export interface TypeStoryFontScanResult {
  ok: boolean
  directories: string[]
  files: number
  families: string[]
  failures: string[]
  error: string | null
}

export interface TypeStoryFontApi {
  /** Scan the current machine once. Callers must not persist the result as a static catalog. */
  scan(): Promise<TypeStoryFontScanResult>
}

export function isTypeStoryFontScanResult(value: unknown): value is TypeStoryFontScanResult {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return (
    typeof record.ok === 'boolean' &&
    Array.isArray(record.directories) && record.directories.every((item) => typeof item === 'string') &&
    typeof record.files === 'number' &&
    Array.isArray(record.families) && record.families.every((item) => typeof item === 'string') &&
    Array.isArray(record.failures) && record.failures.every((item) => typeof item === 'string') &&
    (record.error === null || typeof record.error === 'string')
  )
}

/** Exact, case-insensitive alignment between the system scan and compiler FontBook. */
export function alignTypeStoryFontFamilies(system: readonly string[], compiler: readonly string[]): string[] {
  const compilerNames = new Map(compiler.map((name) => [name.trim().toLocaleLowerCase(), name.trim()]))
  return [...new Set(system.map((name) => name.trim()).filter(Boolean))]
    .filter((name) => compilerNames.has(name.toLocaleLowerCase()))
    .sort((left, right) => left.localeCompare(right))
}
