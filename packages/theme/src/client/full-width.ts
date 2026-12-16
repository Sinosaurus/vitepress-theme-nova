/** Page frontmatter wins over the site-wide default; anything but a boolean is ignored. */
export function resolveFullWidth(page: unknown, global: unknown): boolean {
  if (typeof page === 'boolean') return page
  return global === true
}
