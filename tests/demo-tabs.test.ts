import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import MarkdownIt from 'markdown-it'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { themeMarkdown } from '../packages/theme/src/node/index'

let temp: string
let root: string

beforeEach(() => {
  temp = mkdtempSync(path.join(os.tmpdir(), 'theme-demo-tabs-'))
  root = path.join(temp, 'examples')
  mkdirSync(root)
  writeFileSync(path.join(root, 'Native.vue'), '<template><button>Native</button></template>')
  writeFileSync(path.join(root, 'Vue3.vue'), '<template><button>Vue 3</button></template>')
})

afterEach(() => rmSync(temp, { recursive: true, force: true }))

function setup() {
  const md = new MarkdownIt({ html: true })
  themeMarkdown(md, { demoRoot: root })
  return md
}

function env() {
  return { path: path.join(temp, 'page.md'), includes: [] as string[], sfcBlocks: { scripts: [] as unknown[] } }
}

describe('demo-tabs markdown container', () => {
  it('renders NovaDemoTabs with slots and preserves inner NovaDemoBox + HMR includes', () => {
    const context = env()
    const md = [
      '::: demo-tabs',
      '@tab 原生 JS (@kaiyangjs/canvas)',
      '<demo vue="Native.vue" title="Native" />',
      '',
      '@tab Vue 3 (@kaiyangjs/vue)',
      '<demo vue="Vue3.vue" title="Vue 3" />',
      ':::',
    ].join('\n')
    const html = setup().render(md, context)
    expect(html).toContain(`<NovaDemoTabs :tabs='["原生 JS (@kaiyangjs/canvas)","Vue 3 (@kaiyangjs/vue)"]'>`)
    expect(html).toContain('<template #tab-0>')
    expect(html).toContain('<template #tab-1>')
    expect(html).toContain('<NovaDemoBox nova-entry="Native.vue"')
    expect(html).toContain('<NovaDemoBox nova-entry="Vue3.vue"')
    expect(html).toContain('</NovaDemoTabs>')
    expect(context.includes.some(file => file.endsWith('Native.vue'))).toBe(true)
    expect(context.includes.some(file => file.endsWith('Vue3.vue'))).toBe(true)
  })

  it('supports sync group attribute in both key="value" and shorthand form', () => {
    const html1 = setup().render('::: demo-tabs sync="framework"\n@tab Vue 3\n<demo vue="Vue3.vue" />\n:::', env())
    expect(html1).toContain('sync="framework"')
    const html2 = setup().render('::: demo-tabs framework\n@tab Vue 3\n<demo vue="Vue3.vue" />\n:::', env())
    expect(html2).toContain('sync="framework"')
  })

  it('escapes quotes in tab titles and ignores fences containing @tab or :::', () => {
    const md = [
      '::: demo-tabs',
      "@tab User's View",
      '```md',
      '@tab fake',
      ':::',
      '```',
      ':::',
    ].join('\n')
    const html = setup().render(md, env())
    expect(html).toContain(`:tabs='["User&#39;s View"]'`)
    expect(html).toContain('@tab fake')
  })

  it('rejects invalid sync options, missing @tab, or unsafe inner demo paths', () => {
    expect(() => setup().render('::: demo-tabs sync="bad value"\n@tab A\n:::', env())).toThrow('[nova demo]')
    expect(() => setup().render('::: demo-tabs\n:::', env())).toThrow('[nova demo]')
    expect(() => setup().render('::: demo-tabs\nhello\n@tab A\n:::', env())).toThrow('[nova demo]')
    expect(() => setup().render('::: demo-tabs\n@tab A\n<demo vue="../private.vue" />\n:::', env())).toThrow('[nova demo]')
  })
})
