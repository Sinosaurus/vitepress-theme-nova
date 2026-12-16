import { mkdtempSync, mkdirSync, writeFileSync, symlinkSync, rmSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import MarkdownIt from 'markdown-it'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { mergeConfig } from 'vite'
import { themeMarkdown, themeViteConfig } from '../packages/theme/src/node/index'

let temp: string
let root: string
beforeEach(() => {
  temp = mkdtempSync(path.join(os.tmpdir(), 'theme-demo-'))
  root = path.join(temp, 'examples')
  mkdirSync(root)
  writeFileSync(path.join(root, 'Counter.vue'), '<template><button>Counter</button></template>')
  writeFileSync(path.join(root, 'helper.ts'), 'export const count = 1')
  writeFileSync(path.join(temp, 'private.vue'), 'SECRET')
})
afterEach(() => rmSync(temp, { recursive: true, force: true }))
function setup() {
  const md = new MarkdownIt({ html: true })
  themeMarkdown(md, { demoRoot: root })
  return md
}
function env() { return { path: path.join(temp, 'page.md'), includes: [] as string[], sfcBlocks: { scripts: [] as unknown[] } } }

describe('theme markdown', () => {
  it('preserves the existing fence renderer and wraps mermaid only', () => {
    const md = new MarkdownIt()
    md.renderer.rules.fence = (_tokens, index) => `existing-fence-${index}`
    themeMarkdown(md, { demoRoot: root })
    expect(md.render('```ts\nconst x = 1\n```')).toBe('existing-fence-0')
    expect(md.render('```mermaid\ngraph TD; A-->B\n```')).toContain('<IrisMermaid graph="')
  })
  it('preserves ordinary HTML without handing it to upstream extraction', () => {
    expect(setup().render('<div title="vue=anything">hello</div>')).toContain('hello</div>')
  })
  it('uses upstream demo UI and registers all sources for native VitePress HMR', () => {
    const context = env()
    const html = setup().render(`<demo vue="Counter.vue" vueFiles="['Counter.vue', 'helper.ts']" title="Counter" />`, context)
    // Nova wraps upstream's box to add fullscreen and live-editing controls.
    expect(html).toContain('<NovaDemoBox')
    expect(html).not.toContain('<vitepress-demo-box')
    expect(decodeURIComponent(html)).toContain('export const count = 1')
    expect(context.includes).toEqual([path.join(root, 'Counter.vue'), path.join(root, 'helper.ts')])
    writeFileSync(path.join(root, 'helper.ts'), 'export const count = 2')
    expect(decodeURIComponent(setup().render(`<demo vue="Counter.vue" vueFiles="['helper.ts']" />`, env()))).toContain('export const count = 2')
  })
  it.each([
    '<demo vue="../private.vue" />',
    '<demo vue="/private.vue" />',
    '<demo vue="Counter.vue" vueFiles="[\'../private.vue\']" />',
    '<demo html="../private.vue" />',
    '<demo svelte="../private.vue" />',
    '<demo solid="../private.vue" />',
    '<demo preact="../private.vue" />',
    '<demo vue="Counter.vue" :vueFiles="[\'../private.vue\']" />',
    '<demo vue="Counter.vue" reactFiles="[\'../private.vue\']" />',
    '<demo react = \'../private.vue\' />',
    '<demo vue="Counter.vue" react="../private.vue" />',
    '<demo vue="Counter.vue" data-html="../private.vue" />',
    '<demo vue="Counter.vue" title="html=\'../private.vue\'" />',
    '<demo vue="Counter.vue" vue="../private.vue" />',
    '<demo :vue="expr" />',
    '<demo vue="Counter.vue" vueFiles="[process.exit()]" />',
    '<demo vue="Counter.vue" vueFiles="{\'safe\':\'../private.vue\'}" />',
    '<div html="../private.vue"><demo vue="Counter.vue" /></div>',
    '<demo vue="Counter.vue" /><demo vue="../private.vue" />',
  ])('rejects unsafe or unsupported input: %s', source => {
    expect(() => setup().render(source, env())).toThrow('[nova demo]')
  })
  it('rejects symlink escapes for both entries and source panels', () => {
    symlinkSync(path.join(temp, 'private.vue'), path.join(root, 'link.vue'))
    expect(() => setup().render('<demo vue="link.vue" />', env())).toThrow('escapes demoRoot')
    expect(() => setup().render(`<demo vue="Counter.vue" vueFiles="['link.vue']" />`, env())).toThrow('escapes demoRoot')
  })
  it('preserves include dependencies already supplied by other Markdown plugins', () => {
    const context = env()
    context.includes.push('/existing/include.md')
    setup().render('<demo vue="Counter.vue" />', context)
    expect(context.includes).toContain('/existing/include.md')
    expect(context.includes).toContain(path.join(root, 'Counter.vue'))
  })
  it('does not interpret demo examples inside code fences', () => {
    expect(setup().render('```html\n<demo vue="../private.vue" />\n```')).toContain('&lt;demo')
  })
  it('requires an absolute allowlisted root', () => {
    expect(() => themeMarkdown(new MarkdownIt(), { demoRoot: 'examples' })).toThrow('must be absolute')
  })
  it('merges SSR settings without replacing consumer configuration', () => {
    const config = mergeConfig({ ssr: { noExternal: ['other'], external: ['native'] } }, themeViteConfig())
    expect(config.ssr.noExternal).toContain('other')
    expect(config.ssr.noExternal).toContain('vitepress-theme-nova')
    expect(config.ssr.noExternal).toContain('vitepress-demo-plugin')
    expect(config.ssr.external).toEqual(['native'])
    expect(config.optimizeDeps.include).toContain('mermaid')
  })
})
