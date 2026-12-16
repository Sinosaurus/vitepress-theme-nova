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

const IMPORT_PATTERNS = [
  /\bfrom\s*(['"])(\.\.?\/[^'"]+)\1/g,
  /\bimport\s*\(\s*(['"])(\.\.?\/[^'"]+)\1/g,
  /\bimport\s+(['"])(\.\.?\/[^'"]+)\1/g,
]

function relativeSpecifiers(code: string): string[] {
  const specifiers: string[] = []
  for (const pattern of IMPORT_PATTERNS) {
    for (const match of code.matchAll(pattern)) {
      const specifier = match[2]
      if (specifier) specifiers.push(specifier)
    }
  }
  return specifiers
}

/**
 * Pick only the shared files reachable from the demo through relative imports.
 * Demo-owned files always win over a shared file with the same path.
 */
function referencedExtras(raw: Record<string, string>, extras: Record<string, string>): Record<string, string> {
  const pool = new Set([...Object.keys(raw), ...Object.keys(extras)])
  const referenced: Record<string, string> = {}
  const queue: Array<[string, string]> = Object.entries(raw)
  const scanned = new Set<string>()
  while (queue.length) {
    const [name, code] = queue.shift()!
    if (scanned.has(name)) continue
    scanned.add(name)
    for (const specifier of relativeSpecifiers(code)) {
      const resolved = resolveRelative(name, specifier, pool)
      if (!resolved || resolved in raw || resolved in referenced) continue
      const extra = extras[resolved]
      if (extra === undefined) continue
      referenced[resolved] = extra
      queue.push([resolved, extra])
    }
  }
  return referenced
}

/** Returns null when the demo carries no Vue sources (nothing to edit). */
export function prepareDemoFiles(
  records: Record<string, DemoSourceRecord> | undefined,
  extraFiles?: Record<string, string>,
): PreparedDemoFiles | null {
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
  const demoNames = Object.keys(raw)
  if (!demoNames.length) return null
  if (!entry || !raw[entry]) entry = demoNames.find(name => name.endsWith('.vue')) ?? demoNames[0]!

  const extras: Record<string, string> = {}
  if (extraFiles && typeof extraFiles === 'object') {
    for (const [key, code] of Object.entries(extraFiles)) {
      if (typeof code !== 'string') continue
      const name = normalizeSegments(key)
      if (name && !(name in raw)) extras[name] = code
    }
  }
  Object.assign(raw, referencedExtras(raw, extras))

  const names = Object.keys(raw)
  const files: Record<string, string> = {}
  for (const name of names) files[`src/${name}`] = rewriteImports(name, raw[name]!, new Set(names))
  return { files, entry: `src/${entry}` }
}

/** Decode the percent-encoded JSON that vitepress-demo-plugin writes into `files`. */
export function decodeDemoFiles(encoded: unknown, extraFiles?: Record<string, string>): PreparedDemoFiles | null {
  if (typeof encoded !== 'string' || !encoded) return null
  try {
    const parsed = JSON.parse(decodeURIComponent(encoded)) as { vue?: Record<string, DemoSourceRecord> }
    return prepareDemoFiles(parsed.vue, extraFiles)
  } catch {
    return null
  }
}
