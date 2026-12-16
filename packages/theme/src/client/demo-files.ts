/**
 * Demo sources travel to the browser inside the encoded `files` attribute that
 * vitepress-demo-plugin emits. These helpers turn that payload into what
 * @vue/repl expects, without touching the build-time sources.
 */
export interface DemoSourceRecord {
  filename?: string
  code?: string
  entry?: boolean
  path?: string
}

export interface PreparedDemoFiles {
  /** Keys are prefixed with `src/`, which is where @vue/repl mounts the app. */
  files: Record<string, string>
  entry: string
}

const EXTENSIONS = ['.vue', '.ts', '.js', '.json', '.css']

function normalizeSegments(value: string): string {
  const out: string[] = []
  for (const segment of value.split('/')) {
    if (!segment || segment === '.') continue
    if (segment === '..') out.pop()
    else out.push(segment)
  }
  return out.join('/')
}

function dirname(value: string): string {
  const index = value.lastIndexOf('/')
  return index === -1 ? '' : value.slice(0, index)
}

function relativeSpecifier(fromDir: string, target: string): string {
  const from = fromDir ? fromDir.split('/') : []
  const to = target.split('/')
  let common = 0
  while (common < from.length && common < to.length && from[common] === to[common]) common++
  const up = from.length - common
  const rest = to.slice(common)
  const parts = [...Array(up).fill('..'), ...rest]
  const joined = parts.join('/')
  return joined.startsWith('.') ? joined : `./${joined}`
}

function resolveRelative(current: string, specifier: string, names: Set<string>): string | null {
  const base = normalizeSegments(`${dirname(current)}/${specifier}`)
  const candidates = [base]
  for (const extension of EXTENSIONS) candidates.push(base + extension, `${base}/index${extension}`)
  return candidates.find(candidate => names.has(candidate)) ?? null
}

function rewriteSpecifier(file: string, specifier: string, names: Set<string>): string {
  if (!specifier.startsWith('.') || /\.(vue|ts|js|json|css)$/.test(specifier)) return specifier
  const resolved = resolveRelative(file, specifier, names)
  return resolved ? relativeSpecifier(dirname(file), resolved) : specifier
}

function rewriteImports(file: string, code: string, names: Set<string>): string {
  const patterns = [
    /(\bfrom\s*)(['"])(\.\.?\/[^'"]+)\2/g,
    /(\bimport\s*\(\s*)(['"])(\.\.?\/[^'"]+)\2/g,
    /(\bimport\s+)(['"])(\.\.?\/[^'"]+)\2/g,
  ]
  return patterns.reduce((source, pattern) => source.replace(pattern, (match, prefix: string, quote: string, specifier: string) => {
    const next = rewriteSpecifier(file, specifier, names)
    return next === specifier ? match : `${prefix}${quote}${next}${quote}`
  }), code)
}

/** Returns null when the demo carries no Vue sources (nothing to edit). */
export function prepareDemoFiles(records: Record<string, DemoSourceRecord> | undefined): PreparedDemoFiles | null {
  if (!records || typeof records !== 'object') return null
  const raw: Record<string, string> = {}
  let entry = ''
  for (const [key, record] of Object.entries(records)) {
    if (!record || typeof record.code !== 'string') continue
    const name = normalizeSegments(record.path || record.filename || key)
    if (!name) continue
    raw[name] = record.code
    if (record.entry === true) entry = name
  }
  const names = Object.keys(raw)
  if (!names.length) return null
  if (!entry || !raw[entry]) entry = names.find(name => name.endsWith('.vue')) ?? names[0]!
  const files: Record<string, string> = {}
  for (const name of names) files[`src/${name}`] = rewriteImports(name, raw[name]!, new Set(names))
  return { files, entry: `src/${entry}` }
}

/** Decode the percent-encoded JSON that vitepress-demo-plugin writes into `files`. */
export function decodeDemoFiles(encoded: unknown): PreparedDemoFiles | null {
  if (typeof encoded !== 'string' || !encoded) return null
  try {
    const parsed = JSON.parse(decodeURIComponent(encoded)) as { vue?: Record<string, DemoSourceRecord> }
    return prepareDemoFiles(parsed.vue)
  } catch {
    return null
  }
}
