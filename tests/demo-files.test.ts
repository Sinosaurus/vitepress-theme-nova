import { describe, expect, it } from 'vitest'
import { decodeDemoFiles, prepareDemoFiles } from '../packages/theme/src/client/demo-files'

describe('demo sources for the live editor', () => {
  it('returns null for missing or malformed payloads', () => {
    expect(decodeDemoFiles(undefined)).toBeNull()
    expect(decodeDemoFiles('not-json')).toBeNull()
    expect(prepareDemoFiles(undefined)).toBeNull()
    expect(prepareDemoFiles({})).toBeNull()
  })

  it('prefixes files with src/ and picks the entry, falling back to the first .vue', () => {
    const prepared = prepareDemoFiles({
      'helper.ts': { filename: 'helper.ts', code: 'export const n = 1' },
      'Counter.vue': { filename: 'Counter.vue', code: '<template><div /></template>', entry: true },
    })
    expect(prepared?.entry).toBe('src/Counter.vue')
    expect(Object.keys(prepared!.files)).toEqual(['src/helper.ts', 'src/Counter.vue'])
    const fallback = prepareDemoFiles({
      'helper.ts': { filename: 'helper.ts', code: 'export const n = 1' },
      'App.vue': { filename: 'App.vue', code: '<template><div /></template>' },
    })
    expect(fallback?.entry).toBe('src/App.vue')
  })

  it('adds missing extensions to relative imports that resolve to another demo file', () => {
    const prepared = prepareDemoFiles({
      'App.vue': {
        filename: 'App.vue',
        entry: true,
        code: [
          "import Counter from './Counter'",
          "import { n } from './helpers'",
          "import './style'",
          "import Vue from 'vue'",
        ].join('\n'),
      },
      'Counter.vue': { filename: 'Counter.vue', code: '<template><div /></template>' },
      'helpers.ts': { filename: 'helpers.ts', code: 'export const n = 1' },
      'style.css': { filename: 'style.css', code: 'div {}' },
    })
    const app = prepared!.files['src/App.vue']!
    expect(app).toContain("from './Counter.vue'")
    expect(app).toContain("from './helpers.ts'")
    expect(app).toContain("import './style.css'")
    expect(app).toContain("from 'vue'")
  })

  it('resolves relative imports across nested directories', () => {
    const prepared = prepareDemoFiles({
      'App.vue': { filename: 'App.vue', entry: true, code: "import Child from './components/Child'" },
      'components/Child.vue': { filename: 'components/Child.vue', code: "import { util } from '../utils/util'" },
      'utils/util.ts': { filename: 'utils/util.ts', code: 'export const util = 1' },
    })
    expect(prepared!.files['src/App.vue']).toContain("from './components/Child.vue'")
    expect(prepared!.files['src/components/Child.vue']).toContain("from '../utils/util.ts'")
  })

  it('decodes the percent-encoded attribute emitted by vitepress-demo-plugin', () => {
    const payload = encodeURIComponent(JSON.stringify({
      vue: { 'Counter.vue': { filename: 'Counter.vue', code: '<template><div /></template>', entry: true } },
      react: {},
    }))
    const prepared = decodeDemoFiles(payload)
    expect(prepared?.entry).toBe('src/Counter.vue')
    expect(prepared?.files['src/Counter.vue']).toBe('<template><div /></template>')
  })

  it('injects only shared helper files referenced by the demo, including transitive imports', () => {
    const prepared = prepareDemoFiles({
      'App.vue': {
        filename: 'App.vue',
        entry: true,
        code: [
          "import { theme } from './_theme-helper'",
          "import { doc } from './_doc-helper'",
        ].join('\n'),
      },
    }, {
      '_theme-helper.ts': "import { shared } from './_shared'\nexport const theme = shared",
      '_shared.ts': 'export const shared = 1',
      '_doc-helper.ts': 'export const doc = 2',
      '_unused.ts': 'export const unused = 3',
    })
    expect(Object.keys(prepared!.files).sort()).toEqual([
      'src/App.vue',
      'src/_doc-helper.ts',
      'src/_shared.ts',
      'src/_theme-helper.ts',
    ])
    expect(prepared!.files['src/App.vue']).toContain("from './_theme-helper.ts'")
    expect(prepared!.files['src/_theme-helper.ts']).toContain("from './_shared.ts'")
  })

  it('lets demo-owned files win over a shared file with the same path', () => {
    const prepared = prepareDemoFiles({
      'App.vue': { filename: 'App.vue', entry: true, code: "import './h'" },
      'h.ts': { filename: 'h.ts', code: 'export const fromDemo = 1' },
    }, { 'h.ts': 'export const fromExtras = 1' })
    expect(prepared!.files['src/h.ts']).toBe('export const fromDemo = 1')
    expect(prepared!.files['src/App.vue']).toContain("import './h.ts'")
  })

  it('resolves shared helpers referenced from nested demo files', () => {
    const prepared = prepareDemoFiles({
      'App.vue': { filename: 'App.vue', entry: true, code: "import Child from './components/Child'" },
      'components/Child.vue': { filename: 'components/Child.vue', code: "import { helper } from '../_helper'" },
    }, { '_helper.ts': 'export const helper = 1' })
    expect(prepared!.files['src/components/Child.vue']).toContain("from '../_helper.ts'")
    expect(prepared!.files['src/_helper.ts']).toBe('export const helper = 1')
  })

  it('accepts shared files when decoding the encoded demo payload', () => {
    const payload = encodeURIComponent(JSON.stringify({
      vue: { 'Counter.vue': { filename: 'Counter.vue', code: "import './_helper'", entry: true } },
    }))
    const prepared = decodeDemoFiles(payload, { '_helper.ts': 'export const value = 1' })
    expect(prepared!.files['src/Counter.vue']).toContain("import './_helper.ts'")
    expect(prepared!.files['src/_helper.ts']).toBe('export const value = 1')
  })
})
