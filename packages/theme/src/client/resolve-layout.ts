import type { Theme } from 'vitepress'

/** Read the nearest inherited Layout without flattening or mutating theme hooks. */
export function resolveThemeLayout(base: Theme): NonNullable<Theme['Layout']> {
  const visited = new Set<Theme>()
  let layout: Theme['Layout']
  let current: Theme | undefined = base
  while (current) {
    if (visited.has(current)) throw new Error('The base theme has a circular extends chain.')
    visited.add(current)
    layout ??= current.Layout
    current = current.extends
  }
  if (!layout) throw new Error('The base theme or its extends chain must provide a Layout component.')
  return layout
}
