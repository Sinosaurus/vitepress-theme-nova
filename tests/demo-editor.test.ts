import { describe, expect, it, vi } from 'vitest'
import { mergeDemoImportMap } from '../packages/theme/src/client/demo-editor'

describe('demo editor import map', () => {
  const base = {
    imports: { vue: '/assets/vue.js', 'vue/server-renderer': '/assets/ssr.js' },
    scopes: { 'http://localhost/': { foo: '/foo.js' } },
  }

  it('returns the built-in map when no extra entries are configured', () => {
    expect(mergeDemoImportMap(base, undefined)).toBe(base)
    expect(mergeDemoImportMap(base, {})).toBe(base)
  })

  it('merges extra entries and lets them override built-ins', () => {
    const merged = mergeDemoImportMap(base, {
      '@nova/topo': '/repl-libs/topo.js',
      vue: '/custom/vue.js',
    })
    expect(merged.imports).toEqual({
      'vue': '/custom/vue.js',
      'vue/server-renderer': '/assets/ssr.js',
      '@nova/topo': '/repl-libs/topo.js',
    })
    expect(merged.scopes).toEqual(base.scopes)
    expect(base.imports.vue).toBe('/assets/vue.js')
  })

  it('calls a function resolver on demand', () => {
    const resolver = vi.fn(() => ({ lib: '/lib.js' }))
    const merged = mergeDemoImportMap(base, resolver)
    expect(resolver).toHaveBeenCalledTimes(1)
    expect(merged.imports!.lib).toBe('/lib.js')
  })

  it('falls back to the built-in map when a resolver throws', () => {
    const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    try {
      const merged = mergeDemoImportMap(base, () => { throw new Error('boom') })
      expect(merged).toBe(base)
      expect(spy).toHaveBeenCalled()
    } finally {
      spy.mockRestore()
    }
  })
})
