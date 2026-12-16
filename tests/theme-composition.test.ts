import type { Theme } from 'vitepress'
import { describe, expect, it, vi } from 'vitest'
import { resolveFullWidth } from '../packages/theme/src/client/full-width'
import { resolveThemeLayout } from '../packages/theme/src/client/resolve-layout'

describe('theme layout inheritance', () => {
  const Layout = { render: () => null }

  it('accepts a direct layout', () => {
    expect(resolveThemeLayout({ Layout })).toBe(Layout)
  })

  it('finds an inherited layout without changing the base or its hooks', () => {
    const enhanceApp = vi.fn()
    const ancestor = Object.freeze({ Layout, enhanceApp: vi.fn() })
    const middle = Object.freeze({ extends: ancestor })
    const base = Object.freeze({ extends: middle, enhanceApp })
    expect(resolveThemeLayout(base)).toBe(Layout)
    expect(base.extends).toBe(middle)
    expect(middle.extends).toBe(ancestor)
    expect(base.enhanceApp).toBe(enhanceApp)
    expect(enhanceApp).not.toHaveBeenCalled()
    expect(ancestor.enhanceApp).not.toHaveBeenCalled()
  })

  it('prefers the nearest layout in a multi-level inheritance chain', () => {
    const childLayout = { render: () => null }
    expect(resolveThemeLayout({ Layout: childLayout, extends: { Layout } })).toBe(childLayout)
    expect(resolveThemeLayout({ extends: { Layout: childLayout, extends: { Layout } } })).toBe(childLayout)
  })

  it('reports missing layout explicitly', () => {
    expect(() => resolveThemeLayout({ extends: {} })).toThrow('must provide a Layout')
  })

  it('rejects a cycle even if a layout was already found', () => {
    const first: Theme = { Layout }
    const second: Theme = { extends: first }
    first.extends = second
    expect(() => resolveThemeLayout(first)).toThrow('circular extends chain')
  })

  it('rejects a self cycle without a layout', () => {
    const base: Theme = {}
    base.extends = base
    expect(() => resolveThemeLayout(base)).toThrow('circular extends chain')
  })
})

describe('full-width opt-in', () => {
  it('falls back to the site-wide setting when the page does not set one', () => {
    expect(resolveFullWidth(undefined, true)).toBe(true)
    expect(resolveFullWidth(undefined, false)).toBe(false)
    expect(resolveFullWidth(undefined, undefined)).toBe(false)
  })

  it('lets the page override the site-wide setting in both directions', () => {
    expect(resolveFullWidth(true, false)).toBe(true)
    expect(resolveFullWidth(false, true)).toBe(false)
  })

  it('ignores non-boolean values instead of coercing them', () => {
    expect(resolveFullWidth('yes', false)).toBe(false)
    expect(resolveFullWidth(1, false)).toBe(false)
    expect(resolveFullWidth(undefined, 'yes')).toBe(false)
  })
})
